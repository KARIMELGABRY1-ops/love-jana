/* ============================================================
   ٢٠٢٧ — كيمي وجنجونة
   ============================================================ */
(function () {
  'use strict';
  var C = window.CONFIG, M = window.MEDIA;
  var $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ar = function (n) { return Number(n).toLocaleString('ar-EG', { useGrouping: false }); };
  var pad = function (n) { return (n < 10 ? '٠' : '') + ar(n); };
  function lines(el, arr) {
    if (!el) return;
    el.innerHTML = (arr || []).map(function (l) { return '<span>' + l + '</span>'; }).join('');
  }

  /* ================= العارض ================= */
  var LB = (function () {
    var el = $('#lb'), stage = $('#lbStage'), prev = $('#lbPrev'), next = $('#lbNext');
    var list = [], i = 0, x0 = null;
    function show() {
      var it = list[i];
      stage.innerHTML = '';
      if (it.t === 'img') {
        var im = new Image(); im.src = it.src; im.alt = ''; stage.appendChild(im);
        Player.unduck();
      } else {
        var v = document.createElement('video');
        v.src = it.src; if (it.poster) v.poster = it.poster;
        v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
        stage.appendChild(v); v.play().catch(function () {});
        Player.duck();
      }
      prev.hidden = next.hidden = list.length < 2;
    }
    function open(l, k) {
      list = l; i = k; el.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      show();
    }
    function close() {
      el.hidden = true; stage.innerHTML = '';
      document.documentElement.style.overflow = '';
      Player.unduck();
    }
    function step(d) { i = (i + d + list.length) % list.length; show(); }
    $('#lbX').addEventListener('click', close);
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    el.addEventListener('click', function (e) { if (e.target === el || e.target === stage) close(); });
    addEventListener('keydown', function (e) {
      if (el.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(1);
      if (e.key === 'ArrowRight') step(-1);
    });
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (x0 == null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 70 && list.length > 1 && e.target.tagName !== 'VIDEO') step(dx < 0 ? 1 : -1);
    });
    return { open: open };
  })();

  /* ================= المشغّل ================= */
  var Player = (function () {
    var audio = $('#audio'), box = $('#player'), pp = $('#pp'), pNext = $('#pNext');
    var tTitle = $('#pTitle'), tSub = $('#pSub'), pBar = $('#pBar');
    var cur = 0, userPaused = false, ducked = false, fadeT = null;
    function fade(to, ms, done) {
      clearInterval(fadeT);
      var from = audio.volume, steps = Math.max(1, ms / 40), n = 0;
      fadeT = setInterval(function () {
        n++; audio.volume = Math.max(0, Math.min(1, from + (to - from) * (n / steps)));
        if (n >= steps) { clearInterval(fadeT); if (done) done(); }
      }, 40);
    }
    function paint() {
      var s = C.songs[cur];
      tTitle.textContent = s.title; tSub.textContent = s.sub || '';
      box.classList.toggle('playing', !audio.paused);
      pp.setAttribute('aria-label', audio.paused ? 'تشغيل' : 'إيقاف');
      document.querySelectorAll('.track').forEach(function (t, i) {
        t.classList.toggle('playing', i === cur);
      });
    }
    function play(i, whenReady) {
      cur = i;
      var s = C.songs[i];
      audio.src = s.src;
      audio.volume = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { box.classList.remove('playing'); });
      fade(0.72, whenReady ? 2000 : 700);
      userPaused = false; ducked = false;
      paint();
    }
    function toggle() {
      if (audio.paused) { audio.play().catch(function () {}); fade(0.72, 600); userPaused = false; }
      else { userPaused = true; fade(0, 400, function () { audio.pause(); }); }
      setTimeout(paint, 30);
    }
    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);
    audio.addEventListener('timeupdate', function () {
      if (!audio.duration) return;
      pBar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + '%';
    });
    audio.addEventListener('ended', function () { play((cur + 1) % C.songs.length); });
    pp.addEventListener('click', toggle);
    paint();
    pNext.addEventListener('click', function () { play((cur + 1) % C.songs.length); });
    return {
      start: function () { box.hidden = false; play(0, true); },
      curIndex: function () { return cur; },
      play: play,
      toggle: toggle,
      duck: function () { if (!audio.paused) { ducked = true; fade(0, 300, function () { audio.pause(); }); } },
      unduck: function () { if (ducked && !userPaused) { ducked = false; audio.volume = 0; audio.play().catch(function () {}); fade(0.72, 800); } }
    };
  })();

  /* ================= المدخل ================= */
  var opened = false;
  (function gate() {
    var g = $('#gate'), seal = $('#seal'), ring = $('#ringFg'), hint = $('#gateHint');
    var CIRC = 2 * Math.PI * 54, HOLD = 1500, raf = null, t0 = 0;
    ring.style.strokeDasharray = CIRC;
    ring.style.strokeDashoffset = CIRC;
    function tick() {
      var p = Math.min(1, (performance.now() - t0) / HOLD);
      ring.style.strokeDashoffset = CIRC * (1 - p);
      if (p >= 1) { open(); return; }
      raf = requestAnimationFrame(tick);
    }
    function down(e) {
      if (opened) return;
      if (e.cancelable) e.preventDefault();
      t0 = performance.now(); hint.textContent = 'كمّلي..'; tick();
    }
    function up() {
      if (opened) return;
      cancelAnimationFrame(raf);
      ring.style.strokeDashoffset = CIRC;
      hint.textContent = 'امسكي الدايرة ثانيتين';
    }
    seal.addEventListener('pointerdown', down);
    seal.addEventListener('pointerup', up);
    seal.addEventListener('pointercancel', up);
    seal.addEventListener('pointerleave', up);
    seal.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(e); }
    });
    seal.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); }
    });
    function open() {
      if (opened) return;
      opened = true;
      ring.style.strokeDashoffset = 0;
      g.classList.add('open');
      petals(true);
      Player.start();
      document.body.classList.remove('is-locked');
      $('#site').hidden = false;
      window.scrollTo(0, 0);
      setTimeout(function () { g.classList.add('gone'); }, reduce ? 200 : 1700);
    }
    window.__open = open;
  })();

  /* ================= ورد متساقط ================= */
  var petalBox = $('#petals');
  function petals(once) {
    if (reduce) return;
    var n = once ? 16 : 0;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.className = 'petal';
      var s = 6 + Math.random() * 8;
      d.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + s + 'px;height:' + s + 'px;' +
        'animation-duration:' + (9 + Math.random() * 9).toFixed(1) + 's;animation-delay:' + (Math.random() * 6).toFixed(1) + 's;opacity:' + (.25 + Math.random() * .35).toFixed(2);
      petalBox.appendChild(d);
      setTimeout(function (el) { return function () { el.remove(); }; }(d), 26000);
    }
  }

  /* ================= القلب المصوّر ================= */
  function initMosaic() {
    var host = $('#mosaic'), imgs = M.herImgs, N = imgs.length, TOTAL = 72;
    var list = imgs.map(function (m) { return { t: 'img', src: m.src }; });
    var frag = document.createDocumentFragment();
    for (var i = 0; i < TOTAL; i++) {
      var m = imgs[i % N];
      var b = document.createElement('button');
      b.className = 'cell'; b.type = 'button';
      b.setAttribute('aria-label', 'صورة ' + ar((i % N) + 1));
      b.innerHTML = '<img alt="" loading="lazy" decoding="async" src="' + m.src + '">';
      b.addEventListener('click', function (k) { return function () { LB.open(list, k); }; }(i % N));
      frag.appendChild(b);
    }
    host.appendChild(frag);
  }

  /* ================= العدّاد ================= */
  function initCountdown() {
    var target = new Date(C.bigDay).getTime();
    var d = $('#cd'), h = $('#ch'), m = $('#cm'), s = $('#cs');
    function tick() {
      var diff = target - Date.now();
      if (diff < 0) diff = 0;
      var sec = Math.floor(diff / 1000);
      d.textContent = ar(Math.floor(sec / 86400));
      h.textContent = pad(Math.floor(sec % 86400 / 3600));
      m.textContent = pad(Math.floor(sec % 3600 / 60));
      s.textContent = pad(sec % 60);
    }
    tick(); setInterval(tick, 1000);
  }

  /* ================= التواريخ ================= */
  function daysSince(iso) {
    var p = iso.split('-').map(Number), a = new Date(p[0], p[1] - 1, p[2]), t = new Date();
    return Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - a) / 864e5);
  }
  function nextBirthday(iso) {
    var p = iso.split('-').map(Number), t = new Date(), today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var d = new Date(t.getFullYear(), p[1] - 1, p[2]);
    if (d < today) d = new Date(t.getFullYear() + 1, p[1] - 1, p[2]);
    return Math.round((d - today) / 864e5);
  }
  function fmtDate(iso) {
    var p = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })
      .format(new Date(p[0], p[1] - 1, p[2]));
  }
  function dayWord(n) { return n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم'; }
  function span(n) {
    var months = Math.floor(n / 30.44), y = Math.floor(months / 12), m = months % 12, out = [];
    if (y) out.push(y === 1 ? 'سنة' : y === 2 ? 'سنتين' : ar(y) + (y <= 10 ? ' سنين' : ' سنة'));
    if (m) out.push(m === 1 ? 'شهر' : m === 2 ? 'شهرين' : ar(m) + (m <= 10 ? ' شهور' : ' شهر'));
    return out.join(' و');
  }

  function initDates() {
    var tl = $('#timeline');
    tl.innerHTML = C.dates.map(function (d) {
      var n = daysSince(d.date), cnt;
      if (n === 0) cnt = 'النهاردة';
      else if (n < 0) cnt = 'فاضل ' + ar(-n) + ' ' + dayWord(-n);
      else cnt = 'عدّى ' + ar(n) + ' ' + dayWord(n);
      var extra = n >= 30 ? ' · حوالي ' + span(n) : '';
      return '<li><span class="d">' + fmtDate(d.date) + '</span>' +
        '<span class="n">' + cnt + extra + '</span>' +
        (d.note ? '<span class="note">' + d.note + '</span>' : '') + '</li>';
    }).join('');

    $('#bdays').innerHTML = C.birthdays.map(function (b) {
      var n = nextBirthday(b.date);
      var num = n === 0 ? 'النهاردة' : ar(n);
      var lbl = n === 0 ? 'كل سنة وإنتي طيبة' : dayWord(n) + ' على عيد ميلاد' + (b.who === C.hisName ? 'ه' : 'ها');
      return '<div class="bd"><h4>' + b.who + '</h4><p class="date">' + fmtDate(b.date) + '</p>' +
        '<p class="num">' + num + '</p><p class="lbl">' + lbl + '</p></div>';
    }).join('');
  }

  /* ================= العيون ================= */
  function initEyes() {
    var items = M.eyes, list = items.map(function (m) { return { t: 'img', src: m.src }; });
    var html = items.map(function (m, i) {
      return '<button type="button" data-i="' + i + '" aria-label="عيونك"><img alt="" loading="lazy" src="' + m.src + '"></button>';
    }).join('');
    var tr = $('#eyesStrip');
    tr.innerHTML = html + html;
    tr.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (b) LB.open(list, +b.dataset.i);
    });
  }

  /* ================= الأغاني ================= */
  function initTracks() {
    var host = $('#tracks');
    host.innerHTML = C.songs.map(function (s, i) {
      var lyr = (s.lines && s.lines.length)
        ? '<div class="lyr">' + s.lines.map(function (l) { return l === '—' ? '<span class="sep"></span>' : '<span>' + l + '</span>'; }).join('') + '</div>'
        : '';
      return '<div class="track" data-i="' + i + '">' +
        '<span class="num">' + ar(i + 1) + '</span>' +
        '<div><p class="t">' + s.title + '</p><p class="s">' + (s.sub || '') + '</p>' +
        (lyr ? '<button class="lyr-btn" type="button">الكلمات</button>' : '') + '</div>' +
        '<button class="go" type="button" aria-label="شغّلي ' + s.title + '"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>' +
        lyr + '</div>';
    }).join('');
    host.addEventListener('click', function (e) {
      var t = e.target.closest('.track'); if (!t) return;
      if (e.target.closest('.lyr-btn')) { t.classList.toggle('open'); return; }
      var i = +t.dataset.i;
      var audio = $('#audio');
      if (i === Player.curIndex() && !audio.paused) { Player.toggle(); }
      else { Player.play(i); }
    });
  }

  /* ================= الفيديوهات ================= */
  function fmtDur(s) { var m = Math.floor(s / 60), r = Math.round(s % 60); return ar(m) + ':' + pad(r); }
  function cellHTML(v, idx) {
    return '<button class="pol" type="button" data-i="' + idx + '" aria-label="شغّلي الفيديو">' +
      '<img alt="" loading="lazy" decoding="async" src="' + v.poster + '">' +
      '<span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>' +
      '<span class="dur">' + fmtDur(v.dur) + '</span></button>';
  }
  function initFilms() {
    var vids = M.herVids;
    var list = vids.map(function (v) { return { t: 'vid', src: v.src, poster: v.poster }; });
    var host = $('#filmSheet'), more = $('#moreFilms'), shown = 18;
    function paint() {
      host.innerHTML = vids.slice(0, shown).map(cellHTML).join('');
      if (shown >= vids.length) { more.hidden = true; }
      else { more.hidden = false; more.textContent = 'شوفي الباقي (' + ar(vids.length - shown) + ')'; }
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.pol'); if (b) LB.open(list, +b.dataset.i);
    });
    more.addEventListener('click', function () { shown = vids.length; paint(); });
    paint();
  }

  function initUs() {
    var items = M.us.map(function (m) { return { t: 'img', src: m.src }; });
    M.usVids.forEach(function (v) { items.push({ t: 'vid', src: v.src, poster: v.poster }); });
    var host = $('#usGrid');
    host.innerHTML = items.map(function (it, i) {
      var inner = it.t === 'img'
        ? '<img alt="" loading="lazy" src="' + it.src + '">'
        : '<img alt="" loading="lazy" src="' + it.poster + '"><span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>';
      return '<button type="button" data-i="' + i + '" aria-label="إحنا">' + inner + '</button>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (b) LB.open(items, +b.dataset.i);
    });

    var hisImgs = M.his.map(function (m) { return { t: 'img', src: m.src }; });
    var hisHost = $('#hisRow');
    hisHost.innerHTML = hisImgs.map(function (it, i) {
      return '<button type="button" data-i="' + i + '" aria-label="صورة كيمي"><img alt="" loading="lazy" src="' + it.src + '"></button>';
    }).join('');
    hisHost.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (b) LB.open(hisImgs, +b.dataset.i);
    });

    var hisVids = M.hisVids;
    var hisList = hisVids.map(function (v) { return { t: 'vid', src: v.src, poster: v.poster }; });
    var hisSheet = $('#hisSheet');
    hisSheet.innerHTML = hisVids.map(cellHTML).join('');
    hisSheet.addEventListener('click', function (e) {
      var b = e.target.closest('.pol'); if (b) LB.open(hisList, +b.dataset.i);
    });
  }

  /* ================= الأسئلة ================= */
  function initAsk() {
    var Q = C.questions, i = 0;
    var title = $('#qTitle'), opts = $('#qOpts'), form = $('#qForm'), reply = $('#qReply');
    var next = $('#qNext'), dots = $('#dots');
    dots.innerHTML = Q.map(function () { return '<i></i>'; }).join('');
    var audio = $('#audio');

    function wa(text) {
      window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    }

    function render() {
      var q = Q[i];
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k <= i); });
      title.textContent = q.q;
      reply.textContent = '';
      next.hidden = true;
      opts.innerHTML = '';
      form.hidden = !q.msg;
      opts.hidden = !!q.msg;
      if (q.msg) { form.reset(); setTimeout(function () { $('#qmsg').focus({ preventScroll: true }); }, 300); return; }
      q.opts.forEach(function (o, k) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = o.t;
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(opts.children, function (c) { c.classList.add('picked'); c.disabled = true; });
          b.classList.remove('picked'); b.classList.add('picked');
          reply.textContent = o.r;
          next.hidden = false;
          next.textContent = (i === Q.length - 1) ? 'اقفلي الدفتر' : 'اللي بعده';
        });
        opts.appendChild(b);
      });
    }

    next.addEventListener('click', function () {
      if (i === Q.length - 1) {
        document.getElementById('letter').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      i++; render();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = $('#qmsg').value.trim();
      if (!txt) { reply.textContent = 'اكتبي أي حاجة من قلبك ❤'; return; }
      wa(txt);
      reply.textContent = 'الرسالة جاهزة في الواتساب.. ابعتيها وخلاص ❤';
      form.hidden = true;
      next.hidden = false;
      next.textContent = 'اقفلي الدفتر واقري الرسالة';
    });

    render();
  }

  /* ================= الختام ================= */
  function initEnd() {
    $('#yes').addEventListener('click', function (e) {
      var r = e.currentTarget.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 34);
      window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(C.yesMessage || 'موافقة ❤️'), '_blank', 'noopener');
    });
    if (!C.yesMessage) $('#yes').hidden = true;
  }

  /* ================= الشريط العلوي ================= */
  function initNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ================= الطريق لـ٢٠٢٧ ================= */
  function initRoad() {
    var from = new Date('2025-03-24T00:00:00+02:00').getTime();
    var to = new Date(C.bigDay).getTime(), now = Date.now();
    var p = Math.max(0, Math.min(1, (now - from) / (to - from)));
    var fill = $('#roadFill'), lbl = $('#roadLbl');
    setTimeout(function () { fill.style.width = (p * 100).toFixed(1) + '%'; }, 350);
    lbl.textContent = 'مشينا ' + ar(Math.round(p * 100)) + '٪ من الطريق.. والباقي بيعدّ';
  }

  /* ================= ظهور مع التمرير ================= */
  function initReveal() {
    var secs = Array.prototype.slice.call(document.querySelectorAll('.sec'));
    if (!('IntersectionObserver' in window) || reduce) return;
    secs.forEach(function (s) { if (s.id !== 'hero') s.classList.add('reveal'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });
    secs.forEach(function (s) { if (s.classList.contains('reveal')) io.observe(s); });
  }

  /* ================= ميل القلب ================= */
  function initTilt() {
    var wrap = document.querySelector('.mosaic-wrap');
    if (!wrap || reduce || matchMedia('(hover:none)').matches) return;
    var box = document.querySelector('.mosaic');
    wrap.addEventListener('pointermove', function (e) {
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      box.style.transform = 'rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg)';
    });
    wrap.addEventListener('pointerleave', function () { box.style.transform = ''; });
  }

  /* ================= قلوب عند الموافقة ================= */
  function burst(x, y, n) {
    if (reduce) n = 6;
    for (var i = 0; i < n; i++) {
      var h = document.createElement('div');
      var s = 10 + Math.random() * 16, a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150;
      h.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;' +
        'color:#c9ad88;z-index:70;pointer-events:none';
      h.innerHTML = '<svg viewBox="0 0 32 29" style="width:100%;height:100%;display:block"><use href="#heart"/></svg>';
      document.body.appendChild(h);
      var an = h.animate([
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d) + 'px),calc(-50% + ' + (Math.sin(a) * d - 70) + 'px)) scale(1)', opacity: 1, offset: .6 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d * 1.2) + 'px),calc(-50% + ' + (Math.sin(a) * d - 160) + 'px)) scale(.5)', opacity: 0 }
      ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
      (function (el) { an.onfinish = function () { el.remove(); }; })(h);
    }
  }

  /* ================= تشغيل ================= */
  function fill() {
    $('#hHead').textContent = C.headline;
    $('#hTag').textContent = C.tagline;
    $('#hisName').textContent = C.hisName;
    $('#herName').textContent = C.herName;
    $('#bigDate').textContent = C.bigDayLabel;
    lines($('#gateVerse'), C.verses.gate);
    lines($('#vHero'), C.verses.hero);
    lines($('#vDays'), C.verses.days);
    lines($('#vEyes'), C.verses.eyes);
    lines($('#vFilms'), C.verses.films);
    lines($('#vUs'), C.verses.us);
    lines($('#vEnd'), C.verses.end);
    $('#letter2027').innerHTML = C.letters.y2027.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#letterUs').innerHTML = C.letters.us.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#letterEnd').innerHTML = C.letters.end.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#promises').innerHTML = C.promises.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    petals(false);
    initMosaic(); initCountdown(); initRoad(); initDates(); initEyes(); initTracks(); initFilms(); initUs(); initAsk(); initEnd(); initNav();
    initReveal(); initTilt();
  }

  fill();

  if (/[?&]skip/.test(location.search)) {
    document.body.classList.remove('is-locked');
    $('#site').hidden = false;
    $('#gate').classList.add('gone');
    $('#player').hidden = false;
    opened = true;
  }
})();
