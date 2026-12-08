// ==========================================
// BOOKING PAGE - TRUE FIASCO
// A free call or a lesson, in one-hour slots.
//
// A slot is an hour of the day in the UK. Each one is worked out as a single
// moment in time, so a visitor in Sydney or San Diego books the hour they
// think they are booking, and sees it in their own time as well.
// ==========================================

// Configuration
const CONFIG = {
    timezone: 'Europe/London',
    availableHours: {
        start: 9, // the first slot starts at 09:00, UK time
        end: 19   // the last slot ends at 19:00, UK time
    },
    sessionDuration: 60, // minutes
    daysAvailable: [0, 1, 2, 3, 4, 5, 6], // All days (0=Sunday, 6=Saturday)
    maxAdvanceBooking: 90, // days
    minNoticeHours: 2, // how many hours ahead a slot has to start to be offered
    notifyUrl: 'https://formspree.io/f/xeopoqag', // where the notice of a new booking is sent
    visitorTimeZone: null // null = the visitor's own. Set it to test another zone.
};

const SERVICES = {
    discovery: {
        label: 'Free call',
        sentence: 'A free call',
        notesHint: 'Dates, the place, what you have in mind, and a rough budget if there is one.'
    },
    lesson: {
        label: 'One-to-one lesson',
        sentence: 'A one-to-one lesson',
        notesHint: 'What you want to learn, and what you have made so far.'
    }
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

// What the visitor has picked. No customer's details are kept here: of the
// existing bookings the page keeps only their start times.
const bookingState = {
    selectedService: null,
    selectedDate: null,   // { year, month, day }, a calendar day in the UK
    selectedTime: null,   // { hour, start, end }
    viewYear: null,
    viewMonth: null,      // 1 to 12
    blockedDates: [],     // 'YYYY-MM-DD', set on the admin page
    bookedStarts: [],     // start times of confirmed bookings, in milliseconds
    usesSlots: false      // true once the times-only list has answered: see fetchBookedStarts
};

document.addEventListener('DOMContentLoaded', () => {
    initializeBookingSystem();
});

async function initializeBookingSystem() {
    if (!window.db) {
        // Firebase did not load: an ad blocker, or no connection
        show('calendarDown');
        hide('booking');
        return;
    }

    const today = ukToday();
    bookingState.viewYear = today.year;
    bookingState.viewMonth = today.month;

    setupServiceSelection();
    setupCalendarNavigation();
    setupFormSubmission();
    document.getElementById('bookAnother').addEventListener('click', () => location.reload());
    document.getElementById('tryAgain').addEventListener('click', () => location.reload());

    await loadBookingData();
    applyLinkChoices();
}

// ==========================================
// TIME
// ==========================================
function pad(number) {
    return number.toString().padStart(2, '0');
}

function dateKey(date) {
    return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

// The calendar date and clock time of a moment, in a time zone
const zoneFormatters = {};

function zoneParts(instant, timeZone) {
    if (!zoneFormatters[timeZone]) {
        zoneFormatters[timeZone] = new Intl.DateTimeFormat('en-GB', {
            timeZone: timeZone,
            hourCycle: 'h23',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    const parts = zoneFormatters[timeZone].formatToParts(instant);
    const value = type => Number(parts.find(part => part.type === type).value);
    return { year: value('year'), month: value('month'), day: value('day'), hour: value('hour'), minute: value('minute') };
}

// The moment at which it is hour:00 on that day in the UK
function ukInstant(date, hour) {
    const guess = Date.UTC(date.year, date.month - 1, date.day, hour);
    const shown = zoneParts(new Date(guess), CONFIG.timezone);
    const shownAsUtc = Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute);
    return new Date(guess - (shownAsUtc - guess));
}

function ukToday() {
    const now = zoneParts(new Date(), CONFIG.timezone);
    return { year: now.year, month: now.month, day: now.day };
}

function daysBetween(from, to) {
    return Math.round((Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day)) / 86400000);
}

function visitorZone() {
    return CONFIG.visitorTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
}

// Is the visitor's clock different from the UK's at that moment?
function clockDiffers(instant) {
    const uk = zoneParts(instant, CONFIG.timezone);
    const local = zoneParts(instant, visitorZone());
    return uk.hour !== local.hour || uk.minute !== local.minute || uk.day !== local.day;
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }).format(new Date(Date.UTC(date.year, date.month - 1, date.day)));
}

function formatUkRange(slot) {
    const end = zoneParts(slot.end, CONFIG.timezone);
    return `${pad(slot.hour)}:00 to ${pad(end.hour)}:${pad(end.minute)}`;
}

function formatLocalTime(instant) {
    return new Intl.DateTimeFormat('en-GB', {
        timeZone: visitorZone(), hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
    }).format(instant);
}

// The slot in the visitor's own time, with the day when it is not the UK's day
function formatLocalRange(slot, withDay) {
    const range = `${formatLocalTime(slot.start)} to ${formatLocalTime(slot.end)}`;
    const uk = zoneParts(slot.start, CONFIG.timezone);
    const local = zoneParts(slot.start, visitorZone());
    if (!withDay && uk.day === local.day) return range;
    const day = new Intl.DateTimeFormat('en-GB', {
        timeZone: visitorZone(), weekday: 'long', day: 'numeric', month: 'long'
    }).format(slot.start);
    return `${range} on ${day}`;
}

// ==========================================
// THE SLOTS OF A DAY
// ==========================================
function slotsFor(date) {
    const slots = [];
    const earliest = Date.now() + CONFIG.minNoticeHours * 3600000;
    const length = CONFIG.sessionDuration * 60000;

    for (let hour = CONFIG.availableHours.start; hour < CONFIG.availableHours.end; hour++) {
        const start = ukInstant(date, hour);
        slots.push({
            hour: hour,
            start: start,
            end: new Date(start.getTime() + length),
            past: start.getTime() <= earliest,
            booked: isTimeSlotBooked(start)
        });
    }
    return slots;
}

// A slot is taken when a confirmed booking overlaps it. Bookings are compared
// by their moment in time, so ones made before this version still count.
function isTimeSlotBooked(start) {
    const length = CONFIG.sessionDuration * 60000;
    return bookingState.bookedStarts.some(booked => Math.abs(booked - start.getTime()) < length);
}

function isDateBlocked(date) {
    return bookingState.blockedDates.includes(dateKey(date));
}

// 'open', 'past', 'closed' (too far ahead, a day off, or blocked) or 'full'
function dayStatus(date) {
    const today = ukToday();
    const ahead = daysBetween(today, date);
    if (ahead < 0) return 'past';
    if (ahead > CONFIG.maxAdvanceBooking) return 'closed';

    const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
    if (!CONFIG.daysAvailable.includes(weekday)) return 'closed';
    if (isDateBlocked(date)) return 'closed';

    const slots = slotsFor(date);
    if (slots.every(slot => slot.past)) return 'past';
    if (!slots.some(slot => !slot.past && !slot.booked)) return 'full';
    return 'open';
}

// ==========================================
// STEP 1: A CALL OR A LESSON
// ==========================================
function setupServiceSelection() {
    document.querySelectorAll('.choice').forEach(button => {
        button.addEventListener('click', () => selectService(button.dataset.service));
    });
}

function selectService(service) {
    if (!SERVICES[service]) return;
    bookingState.selectedService = service;

    document.querySelectorAll('.choice').forEach(button => {
        const chosen = button.dataset.service === service;
        button.classList.toggle('selected', chosen);
        button.setAttribute('aria-pressed', chosen ? 'true' : 'false');
    });
    document.querySelectorAll('.choice-detail').forEach(detail => {
        detail.hidden = detail.id !== `desc-${service}`;
    });

    // "What is it about?" is a question for a call, not for a lesson
    document.getElementById('aboutGroup').hidden = service !== 'discovery';
    document.getElementById('notes').placeholder = SERVICES[service].notesHint;

    show('step2');
    renderCalendar();
    updateSummary();
}

// ==========================================
// STEP 2: THE CALENDAR
// ==========================================
function setupCalendarNavigation() {
    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
}

function changeMonth(step) {
    let month = bookingState.viewMonth + step;
    let year = bookingState.viewYear;
    if (month < 1) { month = 12; year--; }
    if (month > 12) { month = 1; year++; }
    bookingState.viewMonth = month;
    bookingState.viewYear = year;
    renderCalendar();
}

function renderCalendar() {
    const grid = document.getElementById('calendarDays');
    const year = bookingState.viewYear;
    const month = bookingState.viewMonth;
    const today = ukToday();

    grid.innerHTML = '';
    document.getElementById('currentMonth').textContent = `${MONTHS[month - 1]} ${year}`;

    // No going back before this month, or on past the last month that has a bookable day
    const monthsFromNow = (year - today.year) * 12 + (month - today.month);
    const lastDay = new Date(Date.UTC(today.year, today.month - 1, today.day + CONFIG.maxAdvanceBooking));
    const monthsToLast = (lastDay.getUTCFullYear() - today.year) * 12 + (lastDay.getUTCMonth() + 1 - today.month);
    document.getElementById('prevMonth').disabled = monthsFromNow <= 0;
    document.getElementById('nextMonth').disabled = monthsFromNow >= monthsToLast;

    // The week starts on Monday
    const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const blanks = (firstWeekday + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    for (let i = 0; i < blanks; i++) {
        const blank = document.createElement('span');
        blank.className = 'calendar-blank';
        grid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = { year: year, month: month, day: day };
        const status = dayStatus(date);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'calendar-day';
        button.textContent = day;

        let label = formatDate(date);
        if (status === 'full') label += ', fully booked';
        if (status === 'closed' || status === 'past') label += ', not available';
        button.setAttribute('aria-label', label);

        if (status !== 'open') {
            button.disabled = true;
            button.classList.add(status);
        } else {
            button.addEventListener('click', () => selectDate(date));
        }
        if (dateKey(date) === dateKey(today)) {
            button.classList.add('today');
        }
        if (bookingState.selectedDate && dateKey(date) === dateKey(bookingState.selectedDate)) {
            button.classList.add('selected');
            button.setAttribute('aria-pressed', 'true');
        }
        grid.appendChild(button);
    }
}

function selectDate(date) {
    bookingState.selectedDate = date;
    bookingState.selectedTime = null;
    hide('step4');
    hide('timeNotice');

    renderCalendar();
    renderTimes();
    show('step3');
    document.getElementById('step3').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==========================================
// STEP 3: THE TIMES
// ==========================================
function renderTimes() {
    const date = bookingState.selectedDate;
    const list = document.getElementById('timeOptions');
    list.innerHTML = '';
    if (!date) return;

    document.getElementById('selectedDateDisplay').textContent = `${formatDate(date)}, UK time.`;

    const slots = slotsFor(date).filter(slot => !slot.past);
    const otherZone = slots.some(slot => clockDiffers(slot.start));
    const zoneNote = document.getElementById('zoneNote');
    zoneNote.hidden = !otherZone;
    if (otherZone) {
        zoneNote.textContent = `The second line of each is your own time (${visitorZone().replace(/_/g, ' ')}).`;
    }

    slots.forEach(slot => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'time-slot';

        const main = document.createElement('span');
        main.className = 'time-main';
        main.textContent = `${pad(slot.hour)}:00`;
        button.appendChild(main);

        if (slot.booked) {
            button.disabled = true;
            button.classList.add('booked');
            const taken = document.createElement('span');
            taken.className = 'time-sub';
            taken.textContent = 'Booked';
            button.appendChild(taken);
        } else {
            if (otherZone) {
                const local = document.createElement('span');
                local.className = 'time-sub';
                const uk = zoneParts(slot.start, CONFIG.timezone);
                const mine = zoneParts(slot.start, visitorZone());
                let text = formatLocalTime(slot.start);
                if (uk.day !== mine.day) {
                    text += ' ' + new Intl.DateTimeFormat('en-GB', { timeZone: visitorZone(), weekday: 'short' }).format(slot.start);
                }
                local.textContent = text;
                button.appendChild(local);
            }
            button.addEventListener('click', () => selectTime(slot));
        }

        if (bookingState.selectedTime && bookingState.selectedTime.start.getTime() === slot.start.getTime()) {
            button.classList.add('selected');
            button.setAttribute('aria-pressed', 'true');
        }
        list.appendChild(button);
    });

    if (slots.length === 0) {
        const none = document.createElement('p');
        none.className = 'note';
        none.textContent = 'No times are left on this day.';
        list.appendChild(none);
    }
}

function selectTime(slot) {
    bookingState.selectedTime = slot;
    hide('timeNotice');
    renderTimes();
    updateSummary();
    show('step4');
    setTimeout(() => {
        document.getElementById('step4').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

// One sentence saying what is about to be booked, or has been
function describeBooking() {
    const service = SERVICES[bookingState.selectedService];
    const date = bookingState.selectedDate;
    const slot = bookingState.selectedTime;
    if (!service || !date || !slot) return '';

    let text = `${service.sentence} on ${formatDate(date)}, ${formatUkRange(slot)} UK time.`;
    if (clockDiffers(slot.start)) {
        text += ` Where you are, that is ${formatLocalRange(slot, true)}.`;
    }
    return text;
}

function updateSummary() {
    document.getElementById('summary').textContent = describeBooking();
}

// ==========================================
// STEP 4: THE FORM
// ==========================================
function setupFormSubmission() {
    const form = document.getElementById('bookingForm');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hide('formError');

        if (!bookingState.selectedService || !bookingState.selectedDate || !bookingState.selectedTime) {
            showFormError('Pick a call or a lesson, a date and a time first.');
            return;
        }
        // Filled in by programs that fill in every field, never by a person
        if (form.elements['_gotcha'].value) {
            return;
        }

        const slot = bookingState.selectedTime;
        const service = bookingState.selectedService;
        const aboutField = document.getElementById('about');
        const about = service === 'discovery' && aboutField.value
            ? aboutField.options[aboutField.selectedIndex].text
            : null;
        const typedNotes = document.getElementById('notes').value.trim();
        const localTime = clockDiffers(slot.start)
            ? `${formatLocalRange(slot, true)} (${visitorZone()})`
            : null;

        // Everything about the booking goes in the fields the admin page
        // already knows. The notes carry the subject and the visitor's own time.
        const notes = [
            about ? `About: ${about}` : null,
            typedNotes || null,
            localTime ? `Their time: ${localTime}` : null
        ].filter(Boolean).join('\n') || null;

        const bookingData = {
            service: service,
            date: dateKey(bookingState.selectedDate), // the day in the UK
            time: slot.hour,                          // the hour in the UK
            dateTime: slot.start.toISOString(),
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim() || null,
            notes: notes,
            createdAt: new Date().toISOString(),
            status: 'confirmed'
        };

        const submitButton = document.getElementById('submitBtn');
        submitButton.disabled = true;
        submitButton.textContent = 'Booking…';

        try {
            const result = await submitBooking(bookingData, { about: about, localTime: localTime, typedNotes: typedNotes });
            showDone(bookingData, result);
        } catch (error) {
            submitButton.disabled = false;
            submitButton.textContent = 'Book this time';

            if (error.code === 'taken') {
                // Someone else took the slot while this form was open
                bookingState.selectedTime = null;
                hide('step4');
                renderCalendar();
                renderTimes();
                const notice = document.getElementById('timeNotice');
                notice.textContent = 'That time has just been taken. Pick another.';
                notice.hidden = false;
                document.getElementById('step3').scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }
            showFailed(error);
        }
    });
}

function showFormError(text) {
    const box = document.getElementById('formError');
    box.textContent = text;
    box.hidden = false;
}

function showDone(bookingData, result) {
    const sentence = describeBooking();
    hide('booking');

    document.getElementById('doneText').textContent = sentence;
    document.getElementById('doneNext').textContent =
        `I will email you at ${bookingData.email} to confirm, with the link for the call.`;
    document.getElementById('doneUnsent').hidden = result.notified;

    const done = document.getElementById('doneMessage');
    done.hidden = false;
    done.focus();
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showFailed(error) {
    hide('booking');
    document.getElementById('errorText').textContent =
        (error && error.userMessage) || 'The booking was not saved. Try again, or send a message instead.';
    const failed = document.getElementById('failedMessage');
    failed.hidden = false;
    failed.focus();
    failed.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==========================================
// FIREBASE
// ==========================================

// The name of a booked time in the "slots" list: 20261209T1600Z for the
// moment 2026-12-09T16:00:00.000Z. One moment, one name, so a time can only
// be claimed once. admin/admin.js makes the same names.
function slotId(start) {
    const iso = new Date(start).toISOString();
    return iso.slice(0, 4) + iso.slice(5, 7) + iso.slice(8, 10) + 'T' + iso.slice(11, 13) + iso.slice(14, 16) + 'Z';
}

function takenError() {
    const error = new Error('Slot taken');
    error.code = 'taken';
    return error;
}

// The start times that are already booked.
//
// They come from "slots", a list that holds booked times and nothing else:
// no names, no emails. This page cannot read the bookings themselves once
// the rules in booking/firestore.rules are in place.
async function fetchBookedStarts() {
    const times = docs => docs
        .map(doc => Date.parse(doc.data().dateTime))
        .filter(time => !Number.isNaN(time));

    try {
        const from = new Date(Date.now() - CONFIG.sessionDuration * 60000).toISOString();
        const slots = await db.collection('slots').where('dateTime', '>=', from).get();
        bookingState.usesSlots = true;
        return times(slots.docs);
    } catch (error) {
        if (error.code !== 'permission-denied') throw error;
    }

    // The database still has its first rules, from before that list existed.
    // Until they are replaced, the times have to come from the bookings.
    // Only the times are kept: the rest is dropped as it arrives.
    bookingState.usesSlots = false;
    const snapshot = await db.collection('bookings')
        .where('status', '==', 'confirmed')
        .get();
    return times(snapshot.docs);
}

async function loadBookingData() {
    if (!window.db) return;

    try {
        bookingState.bookedStarts = await fetchBookedStarts();

        const blockedSnapshot = await db.collection('blockedDates').get();
        bookingState.blockedDates = blockedSnapshot.docs.map(doc => doc.data().date);
    } catch (error) {
        // The calendar still shows. Nothing is saved without the check in submitBooking.
        console.error('Booking data did not load:', error);
    }

    if (bookingState.selectedService) {
        renderCalendar();
        renderTimes();
    }
}

async function submitBooking(bookingData, extra) {
    if (!window.db) {
        const error = new Error('Firebase is not available');
        error.userMessage = 'The calendar is not available just now. Send a message instead.';
        throw error;
    }

    // The slot may have gone since the page was opened
    const start = new Date(bookingData.dateTime);
    bookingState.bookedStarts = await fetchBookedStarts();
    if (isTimeSlotBooked(start)) {
        throw takenError();
    }

    if (bookingState.usesSlots) {
        // The time and the booking are saved together or not at all. The
        // time's document can only be created once, so if someone else took
        // it a moment ago the whole save is refused.
        const batch = db.batch();
        batch.set(db.collection('slots').doc(slotId(start)), {
            dateTime: start.toISOString(),
            createdAt: bookingData.createdAt
        });
        batch.set(db.collection('bookings').doc(), bookingData);

        try {
            await batch.commit();
        } catch (error) {
            let taken = false;
            try {
                bookingState.bookedStarts = await fetchBookedStarts();
                taken = isTimeSlotBooked(start);
            } catch (ignored) {
                // The first error is the one to report
            }
            throw taken ? takenError() : error;
        }
    } else {
        await db.collection('bookings').add(bookingData);
    }

    // Tell Jake. The booking is already saved, so a failure here does not undo it,
    // but the visitor is told the notice may not have gone.
    let notified = false;
    try {
        const service = SERVICES[bookingData.service];
        const when = new Date(bookingData.dateTime).toLocaleString('en-GB', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: CONFIG.timezone
        });

        const formData = new FormData();
        formData.append('_subject', `New booking: ${service.label}, ${when}`);
        formData.append('Service', service.label);
        formData.append('Date & Time', `${when} (UK time)`);
        formData.append('About', extra.about || 'Not said');
        formData.append('Client Name', bookingData.name);
        formData.append('Client Email', bookingData.email);
        formData.append('Client Phone', bookingData.phone || 'Not provided');
        formData.append('Client Time', extra.localTime || 'Same as the UK');
        formData.append('Notes', extra.typedNotes || 'None');
        formData.append('_replyto', bookingData.email);

        const response = await fetch(CONFIG.notifyUrl, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        notified = response.ok;
    } catch (emailError) {
        notified = false;
    }

    return { notified: notified };
}

// ==========================================
// LINKS INTO THE PAGE
// ==========================================
// ?service=lesson or ?service=call picks step 1. ?about=festival picks the subject.
function applyLinkChoices() {
    const params = new URLSearchParams(location.search);
    const about = params.get('about');
    if (about) {
        const field = document.getElementById('about');
        if ([...field.options].some(option => option.value === about)) {
            field.value = about;
        }
    }

    const service = params.get('service');
    if (service === 'lesson') selectService('lesson');
    if (service === 'call' || service === 'discovery') selectService('discovery');
}

// ==========================================
// HELPERS
// ==========================================
function show(id) {
    document.getElementById(id).hidden = false;
}

function hide(id) {
    document.getElementById(id).hidden = true;
}

// For checking the page from the console
if (typeof window !== 'undefined') {
    window.bookingSystem = {
        state: bookingState,
        config: CONFIG,
        reload: loadBookingData
    };
}
