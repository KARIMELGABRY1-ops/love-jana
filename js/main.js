/* ============================================================
   الموقع: القلب الدوّار، التقويم، الأيام، العيون، الأغاني،
   الفيديوهات، إحنا، الأسئلة، الختام
   ============================================================ */
(function () {
  'use strict';
  var C = window.CONFIG, M = window.MEDIA;
  var $ = function (s) { return document.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ar = function (n) { return Number(n).toLocaleString('ar-EG', { useGrouping: false }); };
  var pad = function (n) { return (n < 10 ? '٠' : '') + ar(n); };

  /* =============== عارض الصور والفيديو =============== */
  var LB = (function () {
    var el = $('#lb'), stage = $('#lbStage'), prev = $('#lbPrev'), next = $('#lbNext');
    var list = [], i = 0, x0 = null;
    function show() {
      var it = list[i];
      stage.innerHTML = '';
      if (it.t === 'img') {
        var im = new Image(); im.src = it.src; im.alt = ''; stage.appendChild(im);
        Music.unduck();
      } else {
        var v = document.createElement('video');
        v.src = it.src; if (it.poster) v.poster = it.poster;
        v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true;
        stage.appendChild(v); v.play().catch(function () {});
        Music.duck();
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
      Music.unduck();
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

  /* =============== تلات قلوب في الأول =============== */
  function initHearts3() {
    var host = $('#hearts3'); if (!host) return;
    var picks = [
      { m: M.us[0], cls: 'sm two', t: 'img' },
      { m: M.herImgs[0], cls: 'big', t: 'img' },
      { m: M.his[0], cls: 'sm one', t: 'img' }
    ];
    var list = picks.map(function (p) { return { t: 'img', src: p.m.src }; });
    host.innerHTML = picks.map(function (p, i) {
      return '<button class="hf ' + p.cls + '" type="button" data-i="' + i + '" aria-label="صورة">' +
        '<img alt="" loading="lazy" src="' + p.m.src + '"></button>';
    }).join('');
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.hf'); if (b) LB.open(list, +b.dataset.i);
    });
  }

  /* =============== القلب الدوّار =============== */
  function initOrbit() {
    var ring = $('#ring'); if (!ring) return;
    var imgs = innerWidth < 700 ? M.herImgs.filter(function (_, i) { return i % 2 === 0; }) : M.herImgs;
    var N = imgs.length;
    var list = imgs.map(function (m) { return { t: 'img', src: m.src }; });
    var cards = imgs.map(function (m, i) {
      var b = document.createElement('button');
      b.className = 'oc'; b.type = 'button';
      b.setAttribute('aria-label', 'صورة ' + ar(i + 1));
      b.innerHTML = '<img alt="" src="' + m.src + '" decoding="async" loading="lazy">';
      b.addEventListener('click', function () { LB.open(list, i); });
      ring.appendChild(b);
      return b;
    });

    // منحنى القلب مُعاد تقسيمه بالطول عشان المسافات تبقى متساوية
    var S = 720, pts = [], acc = [0];
    for (var k = 0; k <= S; k++) {
      var t = k / S * 2 * Math.PI;
      var x = 16 * Math.pow(Math.sin(t), 3);
      var y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([x, y]);
      if (k) acc.push(acc[k - 1] + Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]));
    }
    var L = acc[S];
    function at(u) {
      var d = (((u % 1) + 1) % 1) * L;
      var lo = 0, hi = S;
      while (lo < hi) { var m = (lo + hi) >> 1; if (acc[m] < d) lo = m + 1; else hi = m; }
      var kk = Math.max(1, lo), f = (d - acc[kk - 1]) / ((acc[kk] - acc[kk - 1]) || 1);
      return [pts[kk - 1][0] + (pts[kk][0] - pts[kk - 1][0]) * f, pts[kk - 1][1] + (pts[kk][1] - pts[kk - 1][1]) * f];
    }

    var W = 0, H = 0, cw = 60, ch = 80, K = 1;
    function measure() {
      var r = ring.getBoundingClientRect(); W = r.width; H = r.height;
      K = 0.435 * W / 16;
      cw = Math.max(30, Math.min(88, (L * K / N) * 0.86));
      ch = cw * 4 / 3;
      cards.forEach(function (c) { c.style.setProperty('--cw', cw + 'px'); });
    }
    measure(); addEventListener('resize', measure);

    var start = [];
    cards.forEach(function () {
      start.push([W * (.05 + Math.random() * .9), -H * (.7 + Math.random() * .9), (Math.random() - .5) * 140]);
    });

    var visible = true, phase = 0, last = performance.now(), t0 = last;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe($('#orbit'));
    }
    function ease(t) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      var dt = now - last; last = now;
      if (!reduce) phase += dt * 0.0000105;
      for (var i = 0; i < N; i++) {
        var u = i / N + phase, p = at(u), x = p[0], y = p[1];
        var px = W / 2 + x * K, py = H * .5 + (y - 2.5) * K;
        var s = .9 + .2 * ((y + 12) / 29);
        var rot = Math.sin(u * Math.PI * 6) * 5, o = 1;
        if (!reduce) {
          var q = Math.max(0, Math.min(1, (now - t0 - 400 - i * 70) / 1500));
          if (q < 1) {
            var e = ease(q), sp = start[i];
            px = sp[0] + (px - sp[0]) * e; py = sp[1] + (py - sp[1]) * e;
            rot = sp[2] + (rot - sp[2]) * e; o = Math.min(1, q * 3);
          }
        }
        cards[i].style.opacity = o;
        cards[i].style.transform = 'translate3d(' + (px - cw / 2).toFixed(1) + 'px,' + (py - ch / 2).toFixed(1) + 'px,0) rotate(' +
          rot.toFixed(1) + 'deg) rotateY(' + (-(x / 16) * 24).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      }
    }
    t0 = performance.now();
    requestAnimationFrame(frame);
  }

  /* =============== العدّاد =============== */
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

  /* =============== التقويم =============== */
  function initCalendar() {
    var host = $('#calendar'); if (!host) return;
    var d = new Date(C.bigDay);
    var y = d.getFullYear(), mo = d.getMonth(), day = d.getDate();
    var days = new Date(y, mo + 1, 0).getDate();
    var first = new Date(y, mo, 1).getDay(); // 0 = الأحد
    var WD = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
    var out = '<div class="cal-head"><span>' + new Intl.DateTimeFormat('ar-EG', { month: 'long' }).format(d) + '</span>' +
      '<b>' + ar(y) + '</b></div><div class="cal-grid">';
    WD.forEach(function (w) { out += '<i class="wd">' + w + '</i>'; });
    for (var i = 0; i < first; i++) out += '<i></i>';
    for (var n = 1; n <= days; n++) {
      out += '<i class="' + (n === day ? 'on' : '') + '">' + (n === day ? '<svg viewBox="0 0 32 29"><use href="#heart"/></svg>' + ar(n) : ar(n)) + '</i>';
    }
    out += '</div>';
    host.innerHTML = out;
  }

  /* =============== الطريق =============== */
  function initRoad() {
    var from = new Date('2025-03-24T00:00:00+02:00').getTime();
    var to = new Date(C.bigDay).getTime(), now = Date.now();
    var p = Math.max(0, Math.min(1, (now - from) / (to - from)));
    var fill = $('#roadFill'), lbl = $('#roadLbl');
    if (!fill) return;
    setTimeout(function () { fill.style.width = (p * 100).toFixed(1) + '%'; }, 400);
    lbl.textContent = 'مشينا ' + ar(Math.round(p * 100)) + '٪ من الطريق.. والباقي بيعدّ';
  }

  /* =============== الأيام =============== */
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
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(p[0], p[1] - 1, p[2]));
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

  /* =============== العيون =============== */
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

  /* =============== الأغاني =============== */
  function initTracks() {
    var host = $('#tracks');
    host.innerHTML = C.songs.map(function (s, i) {
      var lyr = (s.lines && s.lines.length)
        ? '<div class="lyr">' + s.lines.map(function (l) { return l === '—' ? '<span class="sep"></span>' : '<span>' + l + '</span>'; }).join('') + '</div>'
        : '';
      return '<div class="track" data-i="' + i + '">' +
        '<button class="go" type="button" aria-label="شغّلي ' + s.title + '"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>' +
        '<div class="tx"><p class="t">' + s.title + '</p><p class="s">' + (s.sub || '') +
        (lyr ? ' <button class="lyr-btn" type="button">الكلمات</button>' : '') + '</p></div>' +
        '<span class="num">' + ar(i + 1) + '</span>' + lyr + '</div>';
    }).join('');
    host.addEventListener('click', function (e) {
      var t = e.target.closest('.track'); if (!t) return;
      if (e.target.closest('.lyr-btn')) { t.classList.toggle('open'); return; }
      var i = +t.dataset.i;
      if (i === Music.cur() && Music.playing()) Music.toggle();
      else Music.play(i);
    });
  }

  /* =============== الفيديوهات =============== */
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
      if (shown >= vids.length) more.hidden = true;
      else { more.hidden = false; more.textContent = 'شوفي الباقي (' + ar(vids.length - shown) + ')'; }
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.pol'); if (b) LB.open(list, +b.dataset.i);
    });
    more.addEventListener('click', function () { shown = vids.length; paint(); });
    paint();
  }

  /* =============== إحنا =============== */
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

  /* =============== الأسئلة =============== */
  function initAsk() {
    var Q = C.questions, i = 0;
    var title = $('#qTitle'), opts = $('#qOpts'), form = $('#qForm'), reply = $('#qReply');
    var next = $('#qNext'), dots = $('#dots');
    dots.innerHTML = Q.map(function () { return '<i></i>'; }).join('');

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
      q.opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'opt'; b.textContent = o.t;
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(opts.children, function (c) { c.disabled = true; });
          b.classList.add('picked');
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
      Intro.openWA(txt);
      reply.textContent = 'الرسالة جاهزة في الواتساب.. ابعتيها وخلاص ❤';
      form.hidden = true;
      next.hidden = false;
      next.textContent = 'اقفلي الدفتر واقري الرسالة';
    });

    render();
  }

  /* =============== الختام =============== */
  function initEnd() {
    var yes = $('#yes');
    yes.addEventListener('click', function (e) {
      var r = e.currentTarget.getBoundingClientRect();
      Garden.burst(r.left + r.width / 2, r.top + r.height / 2, 34);
      setTimeout(function () { Intro.openWA(C.yesMessage || 'موافقة ❤️'); }, 420);
    });
    if (!C.yesMessage) yes.hidden = true;
  }

  /* =============== الشريط العلوي =============== */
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

  /* =============== نصوص من الإعدادات =============== */
  function initTexts() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      var path = el.getAttribute('data-t').split('.'), v = C.texts;
      for (var i = 0; i < path.length && v; i++) v = v[path[i]];
      if (v) el.textContent = v;
    });
  }

  /* =============== ظهور مع التمرير =============== */
  function initReveal() {
    if (!('IntersectionObserver' in window) || reduce) return;
    var els = Array.prototype.slice.call(document.querySelectorAll('.panel, .band'));
    els.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: .06 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* =============== عمق مع التمرير (2.5D) =============== */
  function initDepth() {
    if (reduce) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('.panel, .band'));
    if (!cards.length) return;
    var ticking = false;
    function paint() {
      ticking = false;
      var vh = innerHeight;
      for (var i = 0; i < cards.length; i++) {
        var r = cards[i].getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        c = Math.max(-1, Math.min(1, c));
        cards[i].style.setProperty('--rx', (c * 2.1).toFixed(2) + 'deg');
        cards[i].style.setProperty('--ty', (c * -7).toFixed(1) + 'px');
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    paint();
  }

  /* =============== ميل القلب =============== */
  function initTilt() {
    var wrap = document.querySelector('.mosaic-wrap') || document.querySelector('.orbit');
    if (!wrap || reduce || matchMedia('(hover:none)').matches) return;
    var inner = wrap.querySelector('.mosaic') || wrap.querySelector('.ring');
    wrap.addEventListener('pointermove', function (e) {
      var r = wrap.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = 'rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 5).toFixed(2) + 'deg)';
    });
    wrap.addEventListener('pointerleave', function () { inner.style.transform = ''; });
  }

  /* =============== تشغيل =============== */
  var started = false;
  function start() {
    if (started) return; started = true;
    initTexts();
    $('#hHead').textContent = C.headline;
    $('#hTag').textContent = C.tagline;
    $('#hisName').textContent = C.hisName;
    $('#herName').textContent = C.herName;
    window.lines($('#vHero'), C.verses.hero);
    window.lines($('#vDays'), C.verses.days);
    window.lines($('#vEyes'), C.verses.eyes);
    window.lines($('#vFilms'), C.verses.films);
    window.lines($('#vUs'), C.verses.us);
    window.lines($('#vEnd'), C.verses.end);
    $('#letter2027').innerHTML = C.letters.y2027.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#letterUs').innerHTML = C.letters.us.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#letterEnd').innerHTML = C.letters.end.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    $('#promises').innerHTML = C.promises.map(function (p) { return '<li>' + p + '</li>'; }).join('');
    initHearts3(); initOrbit(); initCountdown(); initCalendar(); initRoad();
    initDates(); initEyes(); initTracks(); initFilms(); initUs(); initAsk(); initEnd(); initNav();
    initReveal(); initTilt(); initDepth();
  }
  window.Main = { start: start };
})();
