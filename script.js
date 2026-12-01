/* عنوان القهوة — interactions (no libraries) */
(function () {
  'use strict';
  var root = document.documentElement;
  var EASE = 'cubic-bezier(.22,1,.36,1)';
  var EASE_IO = 'cubic-bezier(.65,0,.35,1)';

  /* ---------- Intro: The Location Reveal ---------- */
  function runIntro(done) {
    var intro = document.getElementById('intro');
    if (!intro || !root.classList.contains('intro-on') || !intro.animate) {
      if (intro) intro.remove();
      root.classList.remove('intro-on');
      return done();
    }
    var finished = false;
    var anims = [];
    function a(el, frames, opts) {
      if (!el) return;
      opts.fill = 'both';
      if (!opts.easing) opts.easing = EASE;
      anims.push(el.animate(frames, opts));
    }
    var $ = function (s) { return intro.querySelector(s); };
    var $$ = function (s) { return intro.querySelectorAll(s); };

    // 1. dark city map emerges (0.3 – 1.2s), main roads drawn
    a($('.intro-map'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 1600, delay: 250 });
    $$('.intro-map .map-road').forEach(function (p, i) {
      a(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1400, delay: 200 + i * 110, easing: EASE_IO });
    });
    // moving light across the map
    a($('.intro-light'), [
      { opacity: 0, transform: 'translate3d(0,0,0)' },
      { opacity: 1, offset: .25 },
      { opacity: .8, transform: 'translate3d(110vw,-25vh,0)' }
    ], { duration: 3800, delay: 200, easing: 'linear' });

    // 2. coffee-location symbol drawn contour by contour (0.6 – 2.0s)
    var lines = $$('.ln');
    var lineStart = [600, 900, 1050, 1150, 1250, 1450, 1520, 1590, 1660];
    lines.forEach(function (p, i) {
      var st = lineStart[i] !== undefined ? lineStart[i] : 1500 + i * 60;
      a(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: i === 0 ? 1100 : 650, delay: st, easing: EASE_IO });
    });
    a($('.i-fill'), [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 1900 });
    a($('.i-lines'), [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 2200 });
    a($('.i-reg'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 2350 });

    // 3. Arabic lettering: soft masked unveiling right → left, line by line
    var rects = $$('.reveal-rect');
    function word(i, el, delay, dur) {
      var shift = rects[i] ? +rects[i].getAttribute('data-shift') : 600;
      a(rects[i], [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-shift) + 'px)' }], { duration: dur, delay: delay, easing: 'cubic-bezier(.45,.05,.25,1)' });
      a(el, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: dur * .8, delay: delay });
    }
    word(0, $('.i-w1'), 1300, 1150); // عنوان
    word(1, $('.i-w2'), 2000, 1100); // القهوة

    // 4. final illumination: light sweep + soft icon glow
    a($('.intro-sweep'), [{ opacity: 0, transform: 'translateX(-120%) skewX(-18deg)' }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .75 }, { opacity: 0, transform: 'translateX(420%) skewX(-18deg)' }], { duration: 900, delay: 3000, easing: 'ease-in-out' });
    a($('.i-glow'), [{ opacity: 0 }, { opacity: .55 }, { opacity: .15 }], { duration: 1100, delay: 2900, easing: 'ease-in-out' });

    // 5. hold, then hand over to the website (≈ 4.0s → 4.7s)
    var TOTAL = 4000;
    function finish() {
      if (finished) return;
      finished = true;
      try { sessionStorage.setItem('aq-intro', '1'); } catch (e) {}
      var out = intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: EASE, fill: 'forwards' });
      $('.intro-stage').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }], { duration: 650, easing: EASE, fill: 'forwards' });
      root.classList.remove('intro-on');
      done();
      out.onfinish = function () {
        anims.forEach(function (x) { x.cancel(); });
        intro.remove(); // clean up: no SVG left behind
      };
    }
    var timer = setTimeout(finish, TOTAL);
    $('.intro-skip').addEventListener('click', function () { clearTimeout(timer); finish(); });
    intro.addEventListener('click', function () { clearTimeout(timer); finish(); });
  }

  /* ---------- Scroll reveal ---------- */
  function startReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target); // play once — no annoying replays
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Category nav: scroll spy ---------- */
  function startNav() {
    var links = document.querySelectorAll('[data-nav]');
    var track = document.querySelector('.cats-track');
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('data-nav')] = l; });
    var current = null;
    function setActive(id) {
      if (id === current || !map[id]) return;
      current = id;
      links.forEach(function (l) { l.classList.toggle('active', l === map[id]); });
      var l = map[id];
      var target = l.offsetLeft - (track.clientWidth - l.offsetWidth) / 2;
      track.scrollTo({ left: target, behavior: 'smooth' });
    }
    var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = window.innerHeight * 0.3;
        var active = null;
        sections.forEach(function (s) { if (s.getBoundingClientRect().top <= y) active = s.id; });
        if (active) setActive(active);
        else { current = null; links.forEach(function (l) { l.classList.remove('active'); }); }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Lightbox for customer photos ---------- */
  function startLightbox() {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var img = lb.querySelector('img');
    function close() { lb.hidden = true; img.src = ''; document.body.style.overflow = ''; }
    document.querySelectorAll('[data-full]').forEach(function (b) {
      b.addEventListener('click', function () {
        img.src = b.getAttribute('data-full');
        img.alt = (b.querySelector('img') || {}).alt || '';
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });
    lb.addEventListener('click', function (e) { if (e.target !== img) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  function init() {
    startNav();
    startLightbox();
    runIntro(startReveal);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
