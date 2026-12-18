/* A planned sale (`deal` in src/data/store.ts). Loaded at the top of every page until the sale is over.
   The pages are built with the normal price. Between data-starts and data-ends this script shows the bar over the nav
   with the countdown, the sale bits ([data-sale], hidden by CSS without .sale-on), turns the normal price into the sale
   price and adds the Gumroad code to the buy buttons. Before and after, the page is simply the normal one.
   data-mode="code" (Tony 14 Dec): only the bar and its countdown; the price and the buy buttons stay as they are, people type the code at checkout. */
(function () {
  var s = document.currentScript, d = document.documentElement, o = (s && s.dataset) || {};
  var start = o.starts ? Date.parse(o.starts) : 0, end = Date.parse(o.ends), now = o.now, later = o.later, undo = [], timer;
  if (!end || !now || !later) return;
  // only on Tony's own computer: ?sale=on shows the page as it will look during the sale
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]sale=on/.test(location.search)) start = 0;
  var running = function () { var t = Date.now(); return t >= start && t < end; };
  function two(x) { return (x < 10 ? '0' : '') + x; }
  function swap() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t, hits = [];
    while ((t = w.nextNode())) if (t.nodeValue.indexOf(later) > -1 && !t.parentElement.closest('[data-sale],.sbar,script,style')) hits.push(t);
    hits.forEach(function (n) { var was = n.nodeValue; undo.push(function () { n.nodeValue = was; }); n.nodeValue = was.split(later).join(now); });
    [].forEach.call(document.querySelectorAll('[aria-label*="' + later + '"]'), function (n) {
      var was = n.getAttribute('aria-label'); undo.push(function () { n.setAttribute('aria-label', was); }); n.setAttribute('aria-label', was.split(later).join(now));
    });
    if (o.code && o.id) [].forEach.call(document.querySelectorAll('a[href*="/l/' + o.id + '?"]'), function (n) {
      var was = n.getAttribute('href'); undo.push(function () { n.setAttribute('href', was); }); /* the product page with the code, not ?wanted=true: that skips straight to a checkout that can drop the code (test team 12-12) */ n.setAttribute('href', was.replace('/l/' + o.id + '?', '/l/' + o.id + '/' + o.code + '?').replace(/([?&])wanted=true(&|$)/, '$1').replace(/[?&]$/, ''));
    });
  }
  var codeOnly = o.mode === 'code', cls = codeOnly ? ['has-sbar'] : ['has-sbar', 'sale-on'];
  function on() {
    d.classList.add.apply(d.classList, cls);
    if (!codeOnly) swap();
    var c = document.querySelector('[data-sbar-clock]');
    function tick() {
      var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      if (!left) { clearInterval(timer); off(); return; }
      var dd = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60;
      if (c) c.textContent = (dd ? dd + 'd ' : '') + two(h) + ':' + two(m) + ':' + two(left % 60);
    }
    tick(); timer = setInterval(tick, 1000);
  }
  function off() { d.classList.remove.apply(d.classList, cls); undo.forEach(function (f) { f(); }); undo = []; }
  if (running()) d.classList.add.apply(d.classList, cls);      // before the first paint, so nothing jumps
  document.addEventListener('DOMContentLoaded', function () {
    if (running()) on();
    else if (start > Date.now() && start - Date.now() < 864e5) setTimeout(on, start - Date.now());      // a page left open over the start
  });
})();
