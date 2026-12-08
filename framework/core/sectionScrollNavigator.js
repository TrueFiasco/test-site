/**
 * SectionScrollNavigator
 * Wheel and keyboard navigation for tutorials whose sections slide sideways.
 *
 * A section that is taller than the window scrolls. The mouse wheel scrolls
 * the text of the current section while there is text left in that direction.
 * At the top or bottom edge, a new wheel gesture changes section, and only
 * after the text has been still for a moment, so reaching the end of the text
 * never throws the reader onto the next section. One gesture changes one
 * section, so a trackpad flick does not skip several.
 *
 * A cue at the bottom of the text shows while there is more below. Clicking it
 * scrolls down.
 *
 * Usage:
 *   const nav = new SectionScrollNavigator({
 *     host: document.querySelector('.tutorial-content'),
 *     getSection: () => currentSectionElement,   // the scrolling element, or null
 *     isActive: () => tutorialIsOpen,            // false while the hero or a modal is up
 *     onNext: () => goToNextSection(),           // return false if there is no next section
 *     onPrev: () => goToPrevSection()
 *   });
 *   nav.sectionChanged();   // call after the current section changes or is re-rendered
 */
class SectionScrollNavigator {
  constructor(options = {}) {
    this.host = options.host || null;
    this.getSection = options.getSection || (() => null);
    this.isActive = options.isActive || (() => true);
    this.onNext = options.onNext || (() => false);
    this.onPrev = options.onPrev || (() => false);

    this.config = Object.assign({
      quietGap: 220,        // ms without wheel events that ends a gesture
      flipLock: 300,        // ms after a section change before a new gesture counts
      edgeDwell: 450,       // ms the text must have been still before the wheel changes section
      repeatAfter: 1000,    // ms after which a wheel that keeps rolling may change section again
      notch: 40,            // px: at or above this an event is a mouse wheel notch, below it a trackpad
      edgeThreshold: 30,    // px of wheel travel at an edge before the section changes
      swipeThreshold: 60,   // px of sideways trackpad travel before the section changes
      lineHeight: 32,       // px per line for wheels that report lines
      keyStep: 60,          // px per arrow key press
      pageFraction: 0.85    // share of the visible text a page key or the cue scrolls
    }, options.config || {});

    this.lastWheelTime = 0;
    this.lastFlipTime = 0;
    this.lastTextScrollTime = 0;
    this.inFlipGesture = false;
    this.gestureScrolled = false;
    this.edgeAccum = 0;
    this.swipeAccum = 0;
    this.anim = null;
    this.observer = null;
    this.cue = null;

    this.handleWheel = this.handleWheel.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.refreshCue = this.refreshCue.bind(this);

    document.addEventListener('wheel', this.handleWheel, { passive: false });
    document.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('resize', this.refreshCue);

    if (this.host) {
      // scroll and load do not bubble, so listen in the capture phase
      this.host.addEventListener('scroll', this.refreshCue, true);
      this.host.addEventListener('load', this.refreshCue, true);
      this.createCue();
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(this.refreshCue);
    }
  }

  // ------------------------------------------------------------------
  // Wheel
  // ------------------------------------------------------------------

  handleWheel(event) {
    if (!this.isActive() || event.ctrlKey) return;   // ctrl + wheel is the browser's zoom

    const section = this.getSection();
    if (!section) return;

    const unit = event.deltaMode === 1 ? this.config.lineHeight
               : event.deltaMode === 2 ? section.clientHeight
               : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;

    const now = performance.now();
    const fresh = now - this.lastWheelTime > this.config.quietGap;
    this.lastWheelTime = now;

    if (fresh) {
      this.gestureScrolled = false;
      this.edgeAccum = 0;
      this.swipeAccum = 0;
    }

    // A code block, table or dialog under the pointer that can still scroll
    // keeps the browser's own scrolling.
    if (this.findInnerScrollable(event.target, section, dx, dy)) {
      this.gestureScrolled = true;
      return;
    }

    event.preventDefault();

    const horizontal = Math.abs(dx) > Math.abs(dy);
    const delta = horizontal ? dx : dy;
    if (delta === 0) return;

    // The rest of the gesture that changed section is ignored, so its tail
    // neither scrolls the new section nor skips another one.
    if (this.inFlipGesture) {
      const sinceFlip = now - this.lastFlipTime;
      const newGesture = fresh && sinceFlip >= this.config.flipLock;
      const stillRolling = sinceFlip >= this.config.repeatAfter && Math.abs(delta) >= this.config.notch;
      if (!newGesture && !stillRolling) return;
      this.inFlipGesture = false;
      this.gestureScrolled = false;
      this.edgeAccum = 0;
      this.swipeAccum = 0;
    }

    if (horizontal) {
      if (this.gestureScrolled) return;
      this.swipeAccum += dx;
      if (Math.abs(this.swipeAccum) >= this.config.swipeThreshold) {
        this.flip(this.swipeAccum > 0 ? 1 : -1);
      }
      return;
    }

    if (this.canScroll(section, dy)) {
      this.scrollBy(section, dy, Math.abs(dy) >= this.config.notch);
      this.gestureScrolled = true;
      this.lastTextScrollTime = now;
      this.edgeAccum = 0;
      return;
    }

    // At the top or bottom edge. A gesture that scrolled the text stops here.
    // The next gesture changes section, once the text has been still for a
    // moment: someone scrolling steadily to the end gets to read the end.
    if (this.gestureScrolled || now - this.lastTextScrollTime < this.config.edgeDwell) {
      this.lastTextScrollTime = now;   // still rolling: the pause has not happened yet
      return;
    }

    this.edgeAccum += dy;
    if (Math.abs(this.edgeAccum) >= this.config.edgeThreshold) {
      this.flip(this.edgeAccum > 0 ? 1 : -1);
    }
  }

  /**
   * The nearest element between the wheel target and the section that can
   * scroll in the direction of the wheel. Null if there is none.
   */
  findInnerScrollable(target, section, dx, dy) {
    let el = target instanceof Element ? target : null;
    const horizontal = Math.abs(dx) > Math.abs(dy);

    while (el && el !== section && el !== document.body && el !== document.documentElement) {
      const style = getComputedStyle(el);
      if (horizontal) {
        const room = el.scrollWidth - el.clientWidth;
        if (room > 1 && /(auto|scroll)/.test(style.overflowX)) {
          if (dx > 0 ? el.scrollLeft < room - 1 : el.scrollLeft > 1) return el;
        }
      } else {
        const room = el.scrollHeight - el.clientHeight;
        if (room > 1 && /(auto|scroll)/.test(style.overflowY)) {
          if (dy > 0 ? el.scrollTop < room - 1 : el.scrollTop > 1) return el;
        }
      }
      el = el.parentElement;
    }
    return null;
  }

  // ------------------------------------------------------------------
  // Keyboard
  // ------------------------------------------------------------------

  handleKeyDown(event) {
    if (!this.isActive() || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;
    const tag = target && target.tagName ? target.tagName : '';
    if ((target && target.isContentEditable) || /^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if (event.key === ' ' && /^(BUTTON|A)$/.test(tag)) return;   // space presses the button

    const section = this.getSection();
    if (!section) return;

    const page = section.clientHeight * this.config.pageFraction;

    switch (event.key) {
      case 'ArrowRight': this.keyFlip(event, 1); break;
      case 'ArrowLeft':  this.keyFlip(event, -1); break;
      case 'ArrowDown':  this.keyStep(event, section, this.config.keyStep); break;
      case 'ArrowUp':    this.keyStep(event, section, -this.config.keyStep); break;
      case 'PageDown':   this.keyStep(event, section, page); break;
      case 'PageUp':     this.keyStep(event, section, -page); break;
      case ' ':          this.keyStep(event, section, event.shiftKey ? -page : page); break;
      case 'Home':
        event.preventDefault();
        this.scrollBy(section, -section.scrollHeight, true);
        break;
      case 'End':
        event.preventDefault();
        this.scrollBy(section, section.scrollHeight, true);
        break;
      default:
        return;
    }
  }

  keyFlip(event, direction) {
    event.preventDefault();
    // a held key changes section at most twice a second
    if (event.repeat && performance.now() - this.lastFlipTime < 500) return;
    this.flip(direction);
  }

  keyStep(event, section, amount) {
    event.preventDefault();
    if (this.canScroll(section, amount)) {
      this.scrollBy(section, amount, true);
    } else if (!event.repeat) {
      this.flip(amount > 0 ? 1 : -1);
    }
  }

  // ------------------------------------------------------------------
  // Scrolling the current section
  // ------------------------------------------------------------------

  maxScroll(el) {
    return Math.max(0, el.scrollHeight - el.clientHeight);
  }

  position(el) {
    return this.anim && this.anim.el === el ? this.anim.target : el.scrollTop;
  }

  canScroll(el, delta) {
    const pos = this.position(el);
    return delta > 0 ? pos < this.maxScroll(el) - 1 : pos > 1;
  }

  scrollBy(el, delta, smooth) {
    const target = Math.min(this.maxScroll(el), Math.max(0, this.position(el) + delta));
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!smooth || reduceMotion) {
      this.stopAnimation();
      el.scrollTop = target;
      return;
    }

    if (this.anim && this.anim.el === el) {
      this.anim.target = target;
      return;
    }

    this.stopAnimation();
    const anim = { el, target, pos: el.scrollTop, last: performance.now(), frame: 0 };
    const step = (time) => {
      if (this.anim !== anim) return;
      const dt = Math.min(64, time - anim.last);
      anim.last = time;
      const remaining = anim.target - anim.pos;
      if (Math.abs(remaining) < 0.5) {
        el.scrollTop = anim.target;
        this.anim = null;
        return;
      }
      anim.pos += remaining * (1 - Math.exp(-dt / 70));
      el.scrollTop = anim.pos;
      anim.frame = requestAnimationFrame(step);
    };
    this.anim = anim;
    anim.frame = requestAnimationFrame(step);
  }

  stopAnimation() {
    if (this.anim) {
      cancelAnimationFrame(this.anim.frame);
      this.anim = null;
    }
  }

  flip(direction) {
    this.stopAnimation();
    const moved = direction > 0 ? this.onNext() : this.onPrev();
    this.edgeAccum = 0;
    this.swipeAccum = 0;
    if (moved !== false) {
      this.lastFlipTime = performance.now();
      this.inFlipGesture = true;
    }
    return moved !== false;
  }

  // ------------------------------------------------------------------
  // The current section changed
  // ------------------------------------------------------------------

  /**
   * Call after the current section changes or its content is rendered again.
   * A newly shown section starts at the top.
   */
  sectionChanged(options = {}) {
    this.stopAnimation();
    const section = this.getSection();

    if (this.observer) {
      this.observer.disconnect();
      if (section) {
        Array.from(section.children).forEach(child => this.observer.observe(child));
      }
    }

    if (section && options.resetScroll !== false) {
      section.scrollTop = 0;
    }

    this.refreshCue();
  }

  // ------------------------------------------------------------------
  // The cue that shows there is more text below
  // ------------------------------------------------------------------

  createCue() {
    const cue = document.createElement('div');
    cue.className = 'section-scroll-cue';
    cue.innerHTML = `
      <button type="button" class="section-scroll-cue-btn" tabindex="-1" aria-label="Scroll down for the rest of this section">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    `;
    cue.querySelector('button').addEventListener('click', () => {
      const section = this.getSection();
      if (section) {
        this.scrollBy(section, section.clientHeight * this.config.pageFraction, true);
      }
    });
    this.host.appendChild(cue);
    this.cue = cue;
  }

  refreshCue() {
    if (!this.cue) return;

    const section = this.isActive() ? this.getSection() : null;
    if (!section) {
      this.cue.classList.remove('visible');
      return;
    }

    const below = this.maxScroll(section) - section.scrollTop;
    this.cue.classList.toggle('visible', below > 8);

    // sit on the bottom edge of the section's text area
    const hostRect = this.host.getBoundingClientRect();
    const sectionRect = section.getBoundingClientRect();
    this.cue.style.bottom = `${Math.max(0, hostRect.bottom - sectionRect.bottom)}px`;
  }

  destroy() {
    this.stopAnimation();
    document.removeEventListener('wheel', this.handleWheel);
    document.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('resize', this.refreshCue);
    if (this.host) {
      this.host.removeEventListener('scroll', this.refreshCue, true);
      this.host.removeEventListener('load', this.refreshCue, true);
    }
    if (this.observer) this.observer.disconnect();
    if (this.cue) this.cue.remove();
  }
}

window.SectionScrollNavigator = SectionScrollNavigator;
