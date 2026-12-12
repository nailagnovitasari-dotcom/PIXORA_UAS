/* PIXORA pointer ring — a small neon ring around the NORMAL system arrow.
   The native cursor is never hidden. Movement is applied directly from a
   single passive pointermove listener: no animation loop, no easing, no
   interpolation, no per-move DOM queries, and no hover resizing.
   The only DOM relocation happens on a dialog's `toggle` event, because
   native <dialog> elements live in the top layer above every z-index:
   the ring is moved inside an open dialog and back to <body> on close.
   Disabled on coarse (touch) pointers. */
(function () {
  'use strict';

  if (document.querySelector('.cursor-ring')) return; /* no duplicates */
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  var ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);

  var visible = false;

  function hide() {
    if (!visible) return;
    visible = false;
    ring.classList.remove('is-visible');
  }

  document.addEventListener('pointermove', function (event) {
    if (event.pointerType && event.pointerType !== 'mouse') { hide(); return; }
    ring.style.transform =
      'translate(' + event.clientX + 'px,' + event.clientY + 'px) translate(-50%,-50%)';
    if (!visible) { visible = true; ring.classList.add('is-visible'); }
  }, { passive: true });

  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.addEventListener('toggle', function () {
      if (dialog.open) dialog.appendChild(ring);
      else if (ring.parentNode === dialog) document.body.appendChild(ring);
    });
  });

  document.addEventListener('pointerleave', hide);
  document.documentElement.addEventListener('mouseleave', hide);
  document.addEventListener('visibilitychange', function () { if (document.hidden) hide(); });
  window.addEventListener('blur', hide);
})();
