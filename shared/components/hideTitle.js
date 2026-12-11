/**
 * "Hide title" on an opening screen. The settings panel puts the class
 * "title-hidden" on <html>; the page hides its own title and text. This file
 * does the buttons: while the title is hidden they are all but invisible.
 * A tap shows a button for three seconds, and a second tap in that time
 * presses it. Sliding a finger or the mouse over it does nothing.
 */
(function () {
  'use strict';
  var BUTTONS = ['.hero-start', '.skip-start', '#mobileStartBtn', '.hero-actions a', '.hero-actions button'];
  var SHOW_MS = 3000;

  function rule(suffix) {
    return BUTTONS.map(function (s) { return 'html.title-hidden ' + s + suffix; }).join(', ');
  }
  var style = document.createElement('style');
  style.textContent =
    rule('') + ' { opacity: 0.04 !important; transition: opacity 0.35s ease !important; }\n' +
    rule('.shown') + ' { opacity: 1 !important; }\n' +
    'html.title-hidden .click-hint { visibility: hidden; }';
  document.head.appendChild(style);

  var timers = new WeakMap();
  // Capture phase: this runs before the button's own click handler.
  document.addEventListener('click', function (event) {
    if (!document.documentElement.classList.contains('title-hidden')) return;
    var button = event.target.closest ? event.target.closest(BUTTONS.join(', ')) : null;
    if (!button) return;
    clearTimeout(timers.get(button));
    if (button.classList.contains('shown')) {
      // second tap inside the three seconds: let it through
      button.classList.remove('shown');
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    button.classList.add('shown');
    timers.set(button, setTimeout(function () { button.classList.remove('shown'); }, SHOW_MS));
  }, true);
})();
