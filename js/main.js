/* ==========================================================================
   Azizul Hakim Rayyan — Portfolio interactions (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Footer year ---------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  window.__portfolioReady = true;

  /* ---------- Header: light or dark glass, depending on what is underneath ---------- */
  var header = $('.site-header');
  var headerBar = $('.header-inner');
  var bands = $$('main > section, .site-footer');
  var headerTick = false;
  function updateHeaderTone() {
    headerTick = false;
    var probe = headerBar.getBoundingClientRect();
    var y = probe.top + probe.height / 2;
    var onLight = false;
    for (var i = 0; i < bands.length; i++) {
      var r = bands[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        var c = bands[i].classList;
        onLight = !(c.contains('hero') || c.contains('section-dark') || c.contains('site-footer'));
        break;
      }
    }
    header.classList.toggle('on-light', onLight);
  }
  function reqHeaderTone() { if (!headerTick) { headerTick = true; requestAnimationFrame(updateHeaderTone); } }
  updateHeaderTone();
  window.addEventListener('scroll', reqHeaderTone, { passive: true });
  window.addEventListener('resize', reqHeaderTone);

  /* Mobile navigation lives in an inline script in index.html, so the
     hamburger keeps working even if this file fails to load. */

  /* ---------- Active nav link ---------- */
  var navLinks = $$('.site-nav ul a');
  var linkMap = {};
  navLinks.forEach(function (a) { linkMap[a.getAttribute('href').slice(1)] = a; });
  // sections that don't have their own nav item map to the nearest one
  var alias = { education: 'journey', achievements: 'skills', research: 'interests' };
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = alias[en.target.id] || en.target.id;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        if (linkMap[id]) linkMap[id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      // gentle stagger for siblings in grids
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 4) * 70 + 'ms';
      ro.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Timeline "current" progress ---------- */
  var timeline = $('.timeline');
  if (timeline) {
    var items = $$('.tl-item', timeline);
    var ticking = false;
    var updateTimeline = function () {
      ticking = false;
      var r = timeline.getBoundingClientRect();
      var trigger = window.innerHeight * 0.6;
      var p = (trigger - r.top) / r.height;
      p = Math.max(0, Math.min(1, p));
      timeline.style.setProperty('--progress', p.toFixed(4));
      items.forEach(function (it) {
        var nr = it.querySelector('.tl-node').getBoundingClientRect();
        it.classList.toggle('is-lit', nr.top < trigger);
      });
    };
    var reqTimeline = function () { if (!ticking) { ticking = true; requestAnimationFrame(updateTimeline); } };
    window.addEventListener('scroll', reqTimeline, { passive: true });
    window.addEventListener('resize', reqTimeline);
    updateTimeline();
  }

})();
