// YouOOO hub interactions: particle network, cursor glow, 3D card tilt, reveals, counters, typing.
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;

  // ---------- Particle network ----------
  var cv = document.getElementById('net');
  if (cv && !reduce) {
    var g = cv.getContext('2d'), w, h, dpr, pts = [], mouse = { x: -9999, y: -9999 };
    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(110, Math.floor(w * h / 14000));
      pts = Array.from({ length: n }, function () { return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 }; });
    };
    resize(); addEventListener('resize', resize);
    addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    (function tick() {
      if (!document.hidden) {
        g.clearRect(0, 0, w, h);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          var dxm = mouse.x - p.x, dym = mouse.y - p.y, dm = Math.hypot(dxm, dym);
          if (dm < 180) { p.vx += dxm / dm * .012; p.vy += dym / dm * .012; }
          p.vx *= .995; p.vy *= .995;
          var sp = Math.hypot(p.vx, p.vy); if (sp > .9) { p.vx *= .9 / sp; p.vy *= .9 / sp; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
          for (var j = i + 1; j < pts.length; j++) {
            var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 130) { g.strokeStyle = 'rgba(140,150,255,' + (.16 * (1 - d / 130)) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }
          }
          if (dm < 180) { g.strokeStyle = 'rgba(34,211,238,' + (.35 * (1 - dm / 180)) + ')'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(mouse.x, mouse.y); g.stroke(); }
          g.fillStyle = 'rgba(200,210,255,.75)'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
        }
      }
      requestAnimationFrame(tick);
    })();
  }

  // ---------- Cursor glow ----------
  var glow = document.querySelector('.cursor-glow');
  if (glow && fine && !reduce) {
    var gx = 0, gy = 0, tx = 0, ty = 0;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function follow() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; requestAnimationFrame(follow); })();
  } else if (glow) { glow.remove(); }

  // ---------- 3D tilt + spotlight on cards ----------
  if (fine && !reduce) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(1100px) rotateX(' + ((.5 - y) * 6).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 8).toFixed(2) + 'deg) translateY(-4px)';
        card.style.setProperty('--mx', (x * 100) + '%'); card.style.setProperty('--my', (y * 100) + '%');
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  // ---------- Scroll reveal ----------
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    items.forEach(function (el, i) { el.style.transitionDelay = (el.dataset.delay || 0) + 'ms'; io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // ---------- Counters ----------
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suffix; return; }
    var start = null;
    var run = function (t) { if (!start) start = t; var k = Math.min(1, (t - start) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(run); };
    setTimeout(function () { requestAnimationFrame(run); }, 400);
  });

  // ---------- Typing line ----------
  var typed = document.querySelector('.typed');
  if (typed) {
    var words = JSON.parse(typed.dataset.words), wi = 0, ci = 0, del = false;
    if (reduce) { typed.textContent = words[0]; return; }
    (function type() {
      var word = words[wi];
      typed.textContent = word.slice(0, ci);
      if (!del && ci < word.length) { ci++; setTimeout(type, 55); }
      else if (!del) { del = true; setTimeout(type, 1800); }
      else if (ci > 0) { ci--; setTimeout(type, 28); }
      else { del = false; wi = (wi + 1) % words.length; setTimeout(type, 300); }
    })();
  }
})();
