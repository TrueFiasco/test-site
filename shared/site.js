/*
 * Small helpers for the Work and Services pages. No dependencies.
 *
 * Loops autoplay muted. For visitors who ask their system for reduced
 * motion, the loop waits with its poster and shows controls instead.
 */
(function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var loops = document.querySelectorAll('video.loop');

    Array.prototype.forEach.call(loops, function (video) {
        video.muted = true; // some browsers only honour the property, not the attribute

        if (reduce) {
            video.removeAttribute('autoplay');
            video.pause();
            video.controls = true;
            return;
        }

        var attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') {
            attempt.catch(function () {
                // Autoplay refused (data saver, low power mode): let the visitor start it.
                video.controls = true;
            });
        }
    });
})();
