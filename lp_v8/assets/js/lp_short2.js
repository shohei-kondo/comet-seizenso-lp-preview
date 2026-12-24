/* SP 大胆短縮版（index_short2.html のみ） */
(function () {
  'use strict';
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 自動で流れる写真帯。触れている間は止まり、指でも送れる
  document.querySelectorAll('[data-autostrip]').forEach(function (strip) {
    if (reduced) return;
    var first = strip.children[0];
    var clone = strip.children[strip.children.length / 2];
    var pos = 0, last = 0, resumeAt = 0, visible = false;
    function hold() { resumeAt = Infinity; }
    function release() { resumeAt = performance.now() + 1800; }
    strip.addEventListener('touchstart', hold, { passive: true });
    strip.addEventListener('touchend', release, { passive: true });
    strip.addEventListener('touchcancel', release, { passive: true });
    function tick(now) {
      if (!visible) return;
      var dt = Math.min(now - last, 50);
      last = now;
      var loop = clone.offsetLeft - first.offsetLeft;
      if (now < resumeAt) {
        pos = strip.scrollLeft;
      } else {
        pos += dt * 0.028;
        if (pos >= loop) pos -= loop;
        strip.scrollLeft = pos;
      }
      requestAnimationFrame(tick);
    }
    new IntersectionObserver(function (entries) {
      var now = entries[entries.length - 1].isIntersecting;
      if (now && !visible) { visible = true; last = performance.now(); requestAnimationFrame(tick); }
      visible = now;
    }).observe(strip);
  });

  // 代表メッセージ：冒頭だけ見せて「続きを読む」
  var body = document.getElementById('message-body');
  if (body) {
    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'bold-more';
    more.setAttribute('aria-controls', 'message-body');
    more.setAttribute('aria-expanded', 'false');
    more.textContent = '続きを読む';
    body.classList.add('is-clamped');
    body.after(more);
    more.addEventListener('click', function () {
      var closed = body.classList.toggle('is-clamped');
      more.setAttribute('aria-expanded', closed ? 'false' : 'true');
      more.textContent = closed ? '続きを読む' : '閉じる';
      if (closed) body.closest('.message__card').scrollIntoView({ block: 'start' });
    });
  }

  // FAQ は全部閉じた状態から
  document.querySelectorAll('.faq-item.is-open .faq-item__trigger').forEach(function (t) { t.click(); });

  // 流れ：今どこかを示すバー
  var list = document.querySelector('[data-swipe]');
  var bar = document.querySelector('.bold-swipe span');
  if (list && bar) {
    var update = function () {
      var shown = list.clientWidth / list.scrollWidth;
      bar.style.setProperty('--w', shown * 100 + '%');
      bar.style.setProperty('--x', (list.scrollLeft / list.scrollWidth) * 100 + '%');
    };
    list.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
