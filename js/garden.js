/* ============================================================
   الجنينة: قلوب طايرة + ورد متساقط + فرقعة قلوب
   من غير أي مكتبات خارجية
   ============================================================ */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HC = ['#c9ad88', '#e6d3b6', '#a8324c', '#8f2038', '#f1e3cc'];

  /* ---------- قلوب طايرة في الخلفية ---------- */
  var layer;
  function floaters(n) {
    layer = document.getElementById('hearts');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'hearts';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;z-index:2;pointer-events:none';
      document.body.appendChild(layer);
    }
    for (var i = 0; i < n; i++) spawn(true);
  }
  function spawn(first) {
    var h = document.createElement('div'), s = 8 + Math.random() * 16, far = s < 14;
    h.style.cssText = 'position:absolute;bottom:-40px;left:' + (Math.random() * 100) + '%;' +
      'width:' + s + 'px;height:' + s + 'px;color:' + HC[(Math.random() * HC.length) | 0] +
      ';opacity:' + (far ? .22 : .5) + ';filter:blur(' + (far ? 1.2 : 0) + 'px)' +
      ';animation:fhRise ' + (14 + Math.random() * 14).toFixed(1) + 's linear ' + (first ? -Math.random() * 20 : 0).toFixed(1) + 's infinite';
    h.innerHTML = '<svg viewBox="0 0 32 29" style="width:100%;height:100%;display:block"><use href="#heart"/></svg>';
    layer.appendChild(h);
  }
  var styleOnce = false;
  function ensureKeyframes() {
    if (styleOnce) return;
    styleOnce = true;
    var st = document.createElement('style');
    st.textContent = '@keyframes fhRise{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-112vh) rotate(10deg)}}';
    document.head.appendChild(st);
  }

  /* ---------- ورد متساقط ---------- */
  var petalBox = document.getElementById('petals');
  function petals(n) {
    if (reduce || !petalBox) return;
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.className = 'petal';
      var s = 6 + Math.random() * 7;
      d.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + s + 'px;height:' + s + 'px;' +
        'animation-duration:' + (10 + Math.random() * 9).toFixed(1) + 's;animation-delay:' + (Math.random() * 7).toFixed(1) + 's;' +
        'opacity:' + (.22 + Math.random() * .3).toFixed(2);
      petalBox.appendChild(d);
      (function (el) { setTimeout(function () { el.remove(); }, 28000); })(d);
    }
  }

  /* ---------- فرقعة قلوب عند الضغط ---------- */
  function burst(x, y, n) {
    if (reduce) n = Math.min(n || 14, 6);
    for (var i = 0; i < (n || 14); i++) {
      var h = document.createElement('div');
      var s = 10 + Math.random() * 18, a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150;
      h.style.cssText = 'position:fixed;left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;' +
        'color:' + HC[(Math.random() * HC.length) | 0] + ';z-index:70;pointer-events:none';
      h.innerHTML = '<svg viewBox="0 0 32 29" style="width:100%;height:100%;display:block"><use href="#heart"/></svg>';
      document.body.appendChild(h);
      var an = h.animate([
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d - 70).toFixed(1) + 'px)) scale(1)', opacity: 1, offset: .6 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d * 1.2).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d - 165).toFixed(1) + 'px)) scale(.5)', opacity: 0 }
      ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
      (function (el) { an.onfinish = function () { el.remove(); }; })(h);
    }
  }

  window.Garden = {
    init: function () {
      ensureKeyframes();
      petals(reduce ? 0 : 12);
      floaters(reduce ? 6 : (innerWidth < 600 ? 10 : 16));
    },
    petals: petals,
    burst: burst
  };
})();
