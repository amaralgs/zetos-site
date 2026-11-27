(function () {
  var root = document.getElementById('carousel');
  if (!root) return;
  var cards = Array.prototype.slice.call(root.querySelectorAll('.card3'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dots button'));
  var videos = Array.prototype.slice.call(root.querySelectorAll('video'));
  var toggle = document.getElementById('motion-toggle');
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var n = cards.length, cur = 1, timer = null;
  var paused = mq.matches;            // quem prefere menos movimento começa com tudo parado
  var hovering = false, focused = false;

  function render() {
    cards.forEach(function (el, i) {
      var o = (((i - cur) % n) + n) % n; if (o === 2) o = -1;
      el.style.setProperty('--off', o);
      el.classList.toggle('is-active', o === 0);
      el.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
    });
    dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
  }
  function go(i) { cur = ((i % n) + n) % n; render(); }
  function next() { go(cur + 1); }
  function prev() { go(cur - 1); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() { if (paused || hovering || focused || document.hidden || timer) return; timer = setInterval(next, 6000); }
  function restart() { stop(); start(); }
  function playVideos() { videos.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }); }
  function pauseVideos() { videos.forEach(function (v) { v.pause(); }); }
  function label() { if (toggle) toggle.textContent = paused ? toggle.getAttribute('data-play') : toggle.getAttribute('data-pause'); }
  function setPaused(value) {
    paused = value;
    if (paused) { stop(); pauseVideos(); } else { playVideos(); start(); }
    label();
  }

  root.querySelector('.next').addEventListener('click', function () { next(); restart(); });
  root.querySelector('.prev').addEventListener('click', function () { prev(); restart(); });
  dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); restart(); }); });
  cards.forEach(function (el, i) { el.addEventListener('click', function () { if (i !== cur) { go(i); restart(); } }); });
  if (toggle) toggle.addEventListener('click', function () { setPaused(!paused); });

  var x0 = null;
  root.addEventListener('pointerdown', function (e) { x0 = e.clientX; stop(); });
  root.addEventListener('pointerup', function (e) {
    if (x0 !== null) { var dx = e.clientX - x0; if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); } }
    x0 = null; start();
  });
  root.addEventListener('pointercancel', function () { x0 = null; start(); });
  root.addEventListener('mouseenter', function () { hovering = true; stop(); });
  root.addEventListener('mouseleave', function () { hovering = false; start(); });
  // Foco no carrossel pausa a rotação; as setas só valem com o foco dentro dele.
  root.addEventListener('focusin', function () { focused = true; stop(); });
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { focused = false; start(); } });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); restart(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); restart(); }
  });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if (mq.addEventListener) mq.addEventListener('change', function (e) { setPaused(e.matches); });

  render(); label();
  if (paused) { pauseVideos(); } else { playVideos(); start(); }
})();
