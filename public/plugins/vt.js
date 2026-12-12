/* From page to page on tonyjedits.com/plugins: the page you leave stays on screen until the next one's 3D is ready,
   then it slides away with the slanted edge of the painted walls. Browsers without view transitions just change page. */
(function () {
  if (!('onpagereveal' in window)) return;
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('pagereveal', function (e) {
    var vt = e.viewTransition, dive = null;
    try { dive = sessionStorage.getItem('tj:dive'); sessionStorage.removeItem('tj:dive'); } catch (x) { /* private window */ }
    if (!vt) return;
    if (calm) { vt.skipTransition(); return; }
    root.classList.add('vt');
    var old = { pseudoElement: '::view-transition-old(root)' }, gone = false;
    vt.ready.then(function () {
      var hold = root.animate([{ opacity: 1 }, { opacity: 1 }], Object.assign({ duration: 4000 }, old));
      var leave = function () {
        if (gone) return; gone = true;
        /* out of the clipboard the violet goes up; everywhere else the old page goes to the left */
        var k = dive ? ['polygon(0 0, 100% 0, 100% 112%, 0 100%)', 'polygon(0 0, 100% 0, 100% 0, 0 -12%)'] : ['polygon(0 0, 112% 0, 100% 100%, 0 100%)', 'polygon(0 0, 0 0, -12% 100%, 0 100%)'];
        var end = function () { hold.cancel(); };
        root.animate([{ clipPath: k[0] }, { clipPath: k[1] }], Object.assign({ duration: 780, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }, old)).finished.then(end, end);
      };
      if (window.__tjLive) leave(); else { addEventListener('tj:live', leave, { once: true }); setTimeout(leave, 1500); }
    }, function () {});
    vt.finished.then(function () { root.classList.remove('vt'); }, function () {});
  });
})();
