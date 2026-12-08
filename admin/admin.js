// ==========================================
// ADMIN PANEL LOGIC - TRUE FIASCO
// Manages bookings and availability
// ==========================================

let currentUser = null;
let allBookings = [];
let allBlockedDates = [];

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initializeAdmin();
});

async function initializeAdmin() {
    console.log('🚀 Initializing admin panel...');
    
    // Check if user is already logged in
    if (firebase.auth) {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                currentUser = user;
                showAdminPanel();
            } else {
                showLoginSection();
            }
        });
    } else {
        console.error('❌ Firebase Auth not initialized');
        showLoginSection();
    }
    
    // Setup login form
    setupLoginForm();
    
    // Setup block date form
    setupBlockDateForm();
}

// ==========================================
// AUTHENTICATION
// ==========================================
function setupLoginForm() {
    const form = document.getElementById('loginForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        try {
            await firebase.auth().signInWithEmailAndPassword(email, password);
            console.log('✅ Login successful');
            
        } catch (error) {
            console.error('❌ Login failed:', error);
            const errorDiv = document.getElementById('loginError');
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
        }
    });
}

function logout() {
    firebase.auth().signOut();
    console.log('👋 Logged out');
}

function showLoginSection() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminPanel').classList.remove('active');
}

function showAdminPanel() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminPanel').classList.add('active');
    
    // Load data
    loadBookings();
    loadBlockedDates();
}

// ==========================================
// LOAD BOOKINGS
// ==========================================
async function loadBookings() {
    if (!window.db) {
        console.error('❌ Firebase not initialized');
        return;
    }
    
    try {
        // The public list of booked times is read first, then the bookings.
        // In that order, every time in the list has its booking in hand.
        const slotDocs = await readSlots();

        const snapshot = await db.collection('bookings')
            .orderBy('dateTime', 'desc')
            .get();

        allBookings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        console.log('✅ Loaded bookings:', allBookings.length);

        // Update stats
        updateStats();

        // Render table
        renderBookingsTable();

        // Put the public list of booked times right
        await syncSlots(slotDocs);

    } catch (error) {
        console.error('❌ Failed to load bookings:', error);
        document.getElementById('bookingsLoading').textContent = 'Failed to load bookings';
    }
}

function renderBookingsTable() {
    const tbody = document.getElementById('bookingsTableBody');
    const table = document.getElementById('bookingsTable');
    const loading = document.getElementById('bookingsLoading');
    
    tbody.innerHTML = '';
    
    if (allBookings.length === 0) {
        loading.textContent = 'No bookings yet';
        return;
    }
    
    // Anyone can make a booking, so nothing typed into one is ever put on the
    // page as HTML: every value goes in as plain text.
    allBookings.forEach(booking => {
        const row = document.createElement('tr');

        // The date and time come from the moment that was booked, in UK time
        const start = new Date(booking.dateTime);
        const valid = !Number.isNaN(start.getTime());
        const clock = moment => moment.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
            timeZone: 'Europe/London'
        });
        const dateStr = valid ? start.toLocaleDateString('en-GB', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            timeZone: 'Europe/London'
        }) : '-';
        const timeStr = valid ? `${clock(start)} - ${clock(new Date(start.getTime() + 3600000))}` : '-';

        // Service type
        const serviceStr = booking.service === 'discovery' ? 'Discovery Call' : 'TouchDesigner Lesson';

        [dateStr, timeStr, serviceStr, booking.name, booking.email, booking.phone || '-'].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value == null ? '-' : String(value);
            row.appendChild(cell);
        });

        // Status badge
        const statusCell = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'status-badge ' + (booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled');
        badge.textContent = booking.status == null ? '-' : String(booking.status);
        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        // Action button (only if confirmed)
        const actionCell = document.createElement('td');
        if (booking.status === 'confirmed') {
            const button = document.createElement('button');
            button.className = 'action-btn';
            button.textContent = 'Cancel';
            button.addEventListener('click', () => cancelBooking(booking.id));
            actionCell.appendChild(button);
        } else {
            actionCell.textContent = '-';
        }
        row.appendChild(actionCell);

        // What the booking is about, and anything they wrote: hover over the row
        if (booking.notes) {
            row.title = String(booking.notes);
        }

        tbody.appendChild(row);
    });

    loading.style.display = 'none';
    table.style.display = 'table';
}

function updateStats() {
    const total = allBookings.length;
    const now = new Date();
    const upcoming = allBookings.filter(b => 
        new Date(b.dateTime) >= now && b.status === 'confirmed'
    ).length;
    
    document.getElementById('totalBookings').textContent = total;
    document.getElementById('upcomingBookings').textContent = upcoming;
    document.getElementById('totalBlocked').textContent = allBlockedDates.length;
}

// ==========================================
// CANCEL BOOKING
// ==========================================
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }
    
    try {
        await db.collection('bookings').doc(bookingId).update({
            status: 'cancelled'
        });
        
        console.log('✅ Booking cancelled:', bookingId);

        // Reload bookings. This also frees the time on the public calendar:
        // see syncSlots.
        await loadBookings();
        
    } catch (error) {
        console.error('❌ Failed to cancel booking:', error);
        alert('Failed to cancel booking. Please try again.');
    }
}

// ==========================================
// THE PUBLIC LIST OF BOOKED TIMES
// ==========================================
// The booking page cannot read bookings: they hold names and emails. It reads
// "slots" instead, one document for each booked time with nothing else in it.
// Every time this page loads the bookings it puts that list right: a time is
// added for each confirmed booking still to come, and a time with no
// confirmed booking behind it is removed. Cancelling a booking frees its time
// this way.

// The name of a time in the list. booking/booking.js makes the same names.
function slotIdFor(dateTime) {
    const iso = new Date(dateTime).toISOString();
    return iso.slice(0, 4) + iso.slice(5, 7) + iso.slice(8, 10) + 'T' + iso.slice(11, 13) + iso.slice(14, 16) + 'Z';
}

// The times in the list from an hour ago onwards. null when the database
// still has its first rules and there is no list, undefined when it could
// not be read: in both cases the list is left alone.
async function readSlots() {
    try {
        const from = new Date(Date.now() - 3600000).toISOString();
        const snapshot = await db.collection('slots').where('dateTime', '>=', from).get();
        return snapshot.docs;
    } catch (error) {
        if (error.code === 'permission-denied') {
            return null;
        }
        console.error('❌ Failed to read the list of booked times:', error);
        return undefined;
    }
}

async function syncSlots(slotDocs) {
    if (!slotDocs) {
        return;
    }

    // The times that should be in the list
    const from = Date.now() - 3600000;
    const wanted = new Map();
    allBookings.forEach(booking => {
        const start = Date.parse(booking.dateTime);
        if (booking.status === 'confirmed' && !Number.isNaN(start) && start >= from) {
            wanted.set(slotIdFor(start), new Date(start).toISOString());
        }
    });

    const listed = new Set(slotDocs.map(doc => doc.id));
    let added = 0;
    let freed = 0;
    let failed = 0;

    for (const [id, dateTime] of wanted) {
        if (listed.has(id)) continue;
        try {
            await db.collection('slots').doc(id).set({
                dateTime: dateTime,
                createdAt: new Date().toISOString()
            });
            added++;
        } catch (error) {
            // Refused means it is there already: someone booked it a moment ago
            if (error.code !== 'permission-denied') failed++;
        }
    }

    for (const doc of slotDocs) {
        if (wanted.has(doc.id)) continue;
        try {
            await db.collection('slots').doc(doc.id).delete();
            freed++;
        } catch (error) {
            failed++;
        }
    }

    console.log('✅ Booked times checked:', { added: added, freed: freed, failed: failed });

    const status = document.getElementById('slotStatus');
    if (!status) return;
    if (added || freed || failed) {
        const parts = [];
        if (added) parts.push(`${added} marked as booked`);
        if (freed) parts.push(`${freed} freed`);
        if (failed) parts.push(`${failed} could not be changed: reload the page to try again`);
        status.className = failed ? 'message error' : 'message success';
        status.textContent = `Booking calendar updated. Times: ${parts.join(', ')}.`;
        status.style.display = 'block';
    } else {
        status.style.display = 'none';
    }
}

// ==========================================
// BLOCKED DATES
// ==========================================
async function loadBlockedDates() {
    if (!window.db) {
        console.error('❌ Firebase not initialized');
        return;
    }
    
    try {
        const snapshot = await db.collection('blockedDates')
            .orderBy('date', 'asc')
            .get();
        
        allBlockedDates = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log('✅ Loaded blocked dates:', allBlockedDates.length);
        
        // Update stats
        updateStats();
        
        // Render list
        renderBlockedDatesList();
        
    } catch (error) {
        console.error('❌ Failed to load blocked dates:', error);
        document.getElementById('blockedLoading').textContent = 'Failed to load blocked dates';
    }
}

function renderBlockedDatesList() {
    const container = document.getElementById('blockedDatesList');
    const loading = document.getElementById('blockedLoading');
    
    container.innerHTML = '';
    
    if (allBlockedDates.length === 0) {
        loading.textContent = 'No blocked dates';
        return;
    }
    
    allBlockedDates.forEach(blocked => {
        const item = document.createElement('div');
        item.className = 'blocked-date-item';
        
        const date = new Date(blocked.date + 'T00:00:00');
        const dateStr = date.toLocaleDateString('en-GB', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        // Built as plain text, like the bookings table
        const text = document.createElement('div');
        const dateLine = document.createElement('div');
        dateLine.style.cssText = 'font-size: 1.1rem; margin-bottom: 0.3rem;';
        dateLine.textContent = dateStr;
        const reasonLine = document.createElement('div');
        reasonLine.style.cssText = 'opacity: 0.7; font-size: 0.9rem;';
        reasonLine.textContent = blocked.reason ? String(blocked.reason) : 'No reason specified';
        text.appendChild(dateLine);
        text.appendChild(reasonLine);

        const button = document.createElement('button');
        button.className = 'action-btn';
        button.textContent = 'Unblock';
        button.addEventListener('click', () => unblockDate(blocked.id));

        item.appendChild(text);
        item.appendChild(button);

        container.appendChild(item);
    });
    
    loading.style.display = 'none';
}

function setupBlockDateForm() {
    const form = document.getElementById('blockDateForm');
    const message = document.getElementById('blockDateMessage');
    
    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('blockDate').setAttribute('min', today);
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const date = document.getElementById('blockDate').value;
        const reason = document.getElementById('blockReason').value || null;
        
        try {
            // Check if date is already blocked
            const existing = allBlockedDates.find(b => b.date === date);
            if (existing) {
                throw new Error('This date is already blocked');
            }
            
            // Add to Firestore
            await db.collection('blockedDates').add({
                date: date,
                reason: reason,
                createdAt: new Date().toISOString()
            });
            
            console.log('✅ Date blocked:', date);
            
            // Show success message
            message.className = 'message success';
            message.textContent = `✅ Successfully blocked ${date}`;
            message.style.display = 'block';
            
            // Clear form
            form.reset();
            
            // Reload blocked dates
            await loadBlockedDates();
            
            // Hide message after 3 seconds
            setTimeout(() => {
                message.style.display = 'none';
            }, 3000);
            
        } catch (error) {
            console.error('❌ Failed to block date:', error);
            
            message.className = 'message error';
            message.textContent = `❌ ${error.message}`;
            message.style.display = 'block';
        }
    });
}

async function unblockDate(dateId) {
    if (!confirm('Are you sure you want to unblock this date?')) {
        return;
    }
    
    try {
        await db.collection('blockedDates').doc(dateId).delete();
        
        console.log('✅ Date unblocked:', dateId);
        
        // Reload blocked dates
        await loadBlockedDates();
        
    } catch (error) {
        console.error('❌ Failed to unblock date:', error);
        alert('Failed to unblock date. Please try again.');
    }
}

// ==========================================
// TAB SWITCHING
// ==========================================
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tabName === 'bookings') {
        document.getElementById('bookingsTab').classList.add('active');
    } else if (tabName === 'blocked') {
        document.getElementById('blockedTab').classList.add('active');
    }
}

// Make functions available globally
window.cancelBooking = cancelBooking;
window.unblockDate = unblockDate;
window.switchTab = switchTab;
window.logout = logout;

console.log('✅ Admin script loaded');
