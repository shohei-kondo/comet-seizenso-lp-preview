/* ==========================================================================
   COMET 生前式 — Common Script
   Sticky header (PC & SP), fullscreen drawer menu, scroll reveal animations.
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    document.documentElement.classList.add('js-ready');
  }

  /* ------------------------------------------------------------------------
     1. Sticky Header (PC) & Floating Menu Button (SP)
     ------------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var stickyPc = document.querySelector('.sticky-header-pc');
  var floatingMenuBtn = document.querySelector('.floating-menu-btn');
  var floatingSimPc = document.querySelector('.pc-floating-sim');

  function updateStickyUI() {
    var scrollY = window.scrollY || window.pageYOffset;
    var threshold = header ? header.offsetHeight + 20 : 90;
    var passed = scrollY > threshold;

    if (stickyPc) {
      stickyPc.classList.toggle('is-visible', passed);
      stickyPc.setAttribute('aria-hidden', passed ? 'false' : 'true');
    }

    if (floatingMenuBtn) {
      floatingMenuBtn.classList.toggle('is-visible', passed);
    }

    if (floatingSimPc) {
      floatingSimPc.classList.toggle('is-visible', scrollY > 500);
    }
  }

  window.addEventListener('scroll', updateStickyUI, { passive: true });
  window.addEventListener('resize', updateStickyUI, { passive: true });
  updateStickyUI();

  /* ------------------------------------------------------------------------
     2. SP / Tablet Drawer Menu
     ------------------------------------------------------------------------ */
  var drawer = document.getElementById('sp-drawer');
  var openBtns = document.querySelectorAll('[data-drawer-open]');
  var closeBtns = document.querySelectorAll('[data-drawer-close]');
  var lastFocused = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-drawer-open');
    openBtns.forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'true');
    });
    var closeBtn = drawer.querySelector('[data-drawer-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-drawer-open');
    openBtns.forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  openBtns.forEach(function (btn) {
    btn.addEventListener('click', openDrawer);
  });

  closeBtns.forEach(function (btn) {
    btn.addEventListener('click', closeDrawer);
  });

  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  var revealTargets = document.querySelectorAll('.js-reveal, .js-reveal-title, .js-reveal-stagger');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) {
      el.classList.add('is-inview');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
