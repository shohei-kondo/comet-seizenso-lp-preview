/* ==========================================================================
   COMET 生前式 — LP Script (index.html)
   FV slideshow, Feature thumbnail switcher & SP carousels, FAQ accordion.
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. FV Entrance Sequence (PC) & Slideshow (3 slides, crossfade + zoom)
     ------------------------------------------------------------------------ */
  var fvSlides = document.querySelectorAll('.fv__slide');
  var isDesktopFv = window.matchMedia('(min-width: 768px)').matches;

  function startFvSlideshow() {
    if (fvSlides.length <= 1 || prefersReduced) return;
    var currentSlide = 0;
    setInterval(function () {
      var prevSlide = currentSlide;
      currentSlide = (currentSlide + 1) % fvSlides.length;
      fvSlides[prevSlide].classList.remove('is-active');
      fvSlides[prevSlide].classList.add('is-prev');
      fvSlides[currentSlide].classList.remove('is-prev');
      fvSlides[currentSlide].classList.add('is-active');
    }, 6000);
  }

  if (fvSlides.length > 1 && !prefersReduced) {
    // PC版は登場モーション完了後（4.2秒後）からスライドショー開始、SP版は即時開始
    var slideshowDelay = isDesktopFv ? 4200 : 0;
    if (slideshowDelay > 0) {
      setTimeout(startFvSlideshow, slideshowDelay);
    } else {
      startFvSlideshow();
    }
  }

  /* ------------------------------------------------------------------------
     2. Feature PC Thumbnail -> Main Photo Interactive Switcher
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
    var mainImg = gallery.querySelector('[data-gallery-main]');
    var thumbs = gallery.querySelectorAll('[data-gallery-thumb]');
    if (!mainImg || !thumbs.length) return;

    thumbs.forEach(function (thumbBtn) {
      thumbBtn.addEventListener('click', function () {
        var thumbImg = thumbBtn.querySelector('img');
        if (!thumbImg) return;
        var prevSrc = mainImg.getAttribute('src');
        var prevAlt = mainImg.getAttribute('alt');
        var nextSrc = thumbImg.getAttribute('src');
        var nextAlt = thumbImg.getAttribute('alt');

        mainImg.style.opacity = '0.35';
        setTimeout(function () {
          mainImg.setAttribute('src', nextSrc);
          mainImg.setAttribute('alt', nextAlt);
          thumbImg.setAttribute('src', prevSrc);
          thumbImg.setAttribute('alt', prevAlt);
          mainImg.style.opacity = '1';
        }, 160);
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Feature SP Carousels (prev/next buttons, dots, touch swipe)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('.feature-carousel__track');
    var slides = carousel.querySelectorAll('.feature-carousel__slide');
    var prevBtn = carousel.querySelector('.feature-carousel__btn--prev');
    var nextBtn = carousel.querySelector('.feature-carousel__btn--next');
    var dots = carousel.querySelectorAll('.feature-carousel__dot');
    if (!track || slides.length <= 1) return;

    var index = 0;
    var gap = 14;
    var startX = 0;
    var dragging = false;

    function goTo(newIndex) {
      index = (newIndex + slides.length) % slides.length;
      var slideWidth = slides[0].getBoundingClientRect().width;
      var offset = index * (slideWidth + gap);
      track.style.transform = 'translateX(' + -offset + 'px)';
      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goTo(index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goTo(index + 1);
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        goTo(i);
      });
    });

    track.addEventListener(
      'touchstart',
      function (e) {
        if (!e.touches.length) return;
        startX = e.touches[0].clientX;
        dragging = true;
      },
      { passive: true }
    );

    track.addEventListener(
      'touchend',
      function (e) {
        if (!dragging || !e.changedTouches.length) return;
        dragging = false;
        var diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 36) {
          goTo(diff < 0 ? index + 1 : index - 1);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'resize',
      function () {
        goTo(index);
      },
      { passive: true }
    );
  });

  /* ------------------------------------------------------------------------
     4. FAQ Accordion (first item open by default)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var trigger = item.querySelector('.faq-item__trigger');
    var panel = item.querySelector('.faq-item__panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', function () {
      var isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    });
  });
  /* ------------------------------------------------------------------------
     SP stacking cards: pin each card only after its bottom has been readable.
     Tall cards get a negative top, so the next card never hides unread text.
     ------------------------------------------------------------------------ */
  var stackMq = window.matchMedia('(max-width: 767px)');
  var featureCards = Array.prototype.slice.call(document.querySelectorAll('.feature-block'));
  var flowCards = Array.prototype.slice.call(document.querySelectorAll('.flow-card'));

  function layoutStack() {
    flowCards.forEach(function (card) { card.style.minHeight = ''; });
    if (!stackMq.matches) return;
    var bar = document.querySelector('.sp-sticky-cta');
    // clientHeight does not change while the mobile address bar collapses.
    var readable = document.documentElement.clientHeight - (bar ? bar.offsetHeight + 10 : 0) - 34;

    var prevTop = 52;
    featureCards.forEach(function (card) {
      prevTop = Math.min(prevTop, readable - card.offsetHeight);
      card.style.setProperty('--stack-top', prevTop + 'px');
    });

    // Flow: same height and same position, so every step lands exactly on the previous one.
    var tallest = flowCards.reduce(function (h, card) { return Math.max(h, card.offsetHeight); }, 0);
    flowCards.forEach(function (card) {
      card.style.minHeight = tallest + 'px';
      card.style.setProperty('--stack-top', Math.min(52, readable - tallest) + 'px');
    });
  }

  layoutStack();
  window.addEventListener('resize', layoutStack);
  window.addEventListener('load', layoutStack);
  if ('ResizeObserver' in window) {
    var stackObserver = new ResizeObserver(layoutStack);
    featureCards.concat(flowCards).forEach(function (card) { stackObserver.observe(card); });
  }
})();
