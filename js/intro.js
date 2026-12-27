/* ============================================================
   المدخل: الظرف ← الشمع ← الموسيقى ← الموقع
   والمشغّل (راديو صغير) بيفضل معاك وإنتي بتنزلي
   ============================================================ */
(function () {
  'use strict';
  var C = window.CONFIG;
  var $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gate = $('#gate'), seal = $('#seal'), hint = $('#gateHint'), intro = $('#gate');
  var box = $('#player'), audio = $('#audio'), pp = $('#pp'), pNext = $('#pNext');
  var tTitle = $('#pTitle'), tSub = $('#pSub'), pBar = $('#pBar');

  /* ---------- الأغاني ---------- */
  var cur = 0, userPaused = false, ducked = false, fadeT = null;

  function fade(to, ms, done) {
    clearInterval(fadeT);
    var from = audio.volume, steps = Math.max(1, ms / 40), n = 0;
    fadeT = setInterval(function () {
      n++;
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * (n / steps)));
      if (n >= steps) { clearInterval(fadeT); if (done) done(); }
    }, 40);
  }

  function paint() {
    var s = C.songs[cur] || {};
    tTitle.textContent = s.title || '';
    tSub.textContent = s.sub || '';
    box.classList.toggle('playing', !audio.paused);
    pp.setAttribute('aria-label', audio.paused ? 'تشغيل' : 'إيقاف');
    var tracks = document.querySelectorAll('.track');
    Array.prototype.forEach.call(tracks, function (t, i) { t.classList.toggle('playing', i === cur); });
  }

  var Music = {
    start: function () { box.hidden = false; Music.play(0, true); },
    play: function (i, first) {
      cur = i;
      var s = C.songs[i];
      audio.src = s.src;
      audio.volume = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { box.classList.remove('playing'); });
      fade(0.7, first ? 2200 : 700);
      userPaused = false; ducked = false;
      paint();
    },
    toggle: function () {
      if (audio.paused) { audio.play().catch(function () {}); fade(0.7, 600); userPaused = false; }
      else { userPaused = true; fade(0, 400, function () { audio.pause(); }); }
      setTimeout(paint, 30);
    },
    next: function () { Music.play((cur + 1) % C.songs.length); },
    cur: function () { return cur; },
    playing: function () { return !audio.paused; },
    duck: function () { if (!audio.paused) { ducked = true; fade(0, 300, function () { audio.pause(); }); } },
    unduck: function () {
      if (ducked && !userPaused) { ducked = false; audio.volume = 0; audio.play().catch(function () {}); fade(0.7, 800); }
    }
  };
  window.Music = Music;

  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    pBar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + '%';
  });
  audio.addEventListener('ended', function () { Music.next(); });
  pp.addEventListener('click', Music.toggle);
  pNext.addEventListener('click', Music.next);
  paint();

  /* ---------- واتساب ---------- */
  function waURL(text) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text); }
  function openWA(text) {
    var a = document.createElement('a');
    a.href = waURL(text); a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- الظرف ---------- */
  var opened = false;
  function openGate(e) {
    if (opened) return;
    opened = true;
    var r = seal.getBoundingClientRect();
    Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 20);
    gate.classList.add('open');
    Music.start();
    setTimeout(function () { reveal(); }, reduce ? 60 : 520);
    setTimeout(function () { gate.classList.add('gone'); }, reduce ? 300 : 1500);
  }
  seal.addEventListener('click', openGate);
  seal.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGate(); }
  });

  /* ---------- الدخول للموقع ---------- */
  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    document.body.classList.remove('is-locked');
    $('#site').hidden = false;
    box.hidden = false;
    window.scrollTo(0, 0);
    window.Main && window.Main.start();
  }

  /* ---------- تشغيل ---------- */
  Garden.init();
  window.lines = function (el, arr) {
    if (!el) return;
    el.innerHTML = (arr || []).map(function (l) { return '<span>' + l + '</span>'; }).join('');
  };
  window.lines($('#gateVerse'), C.verses.gate);

  // للتجربة بسرعة: ?skip
  if (/[?&]skip/.test(location.search)) {
    opened = true;
    document.body.classList.remove('is-locked');
    $('#site').hidden = false;
    box.hidden = false;
    gate.classList.add('gone');
    document.addEventListener('DOMContentLoaded', function () { window.Main && window.Main.start(); });
  }

  window.Intro = { openWA: openWA, waURL: waURL, reveal: reveal };
})();
