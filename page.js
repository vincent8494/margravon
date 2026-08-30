// Shared behaviour for the sub-pages under /pages.
// Deliberately separate from script.js: that file dereferences home-only
// elements (bgCanvas, projectsStack, contactForm, techWheel) without guards,
// so loading it here would throw on the first missing node and kill the rest.

// Navbar + mobile menu + dropdowns live in nav.js

// ===== SCROLL ANIMATIONS =====
const animObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = parseInt(el.getAttribute('data-delay') || '0');
      setTimeout(() => el.classList.add('in-view'), delay);
      animObserver.unobserve(el);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('[data-anim]').forEach(el => animObserver.observe(el));

// Failsafe so nothing scrolled into view can stay invisible
function revealVisibleAnims() {
  document.querySelectorAll('[data-anim]:not(.in-view)').forEach(el => {
    if (el.dataset.revealQueued) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight - 40 && r.bottom > 0) {
      el.dataset.revealQueued = '1';
      animObserver.unobserve(el);
      const delay = parseInt(el.getAttribute('data-delay') || '0');
      setTimeout(() => el.classList.add('in-view'), delay);
    }
  });
}
window.addEventListener('scroll', revealVisibleAnims, { passive: true });
window.addEventListener('load', revealVisibleAnims);
window.addEventListener('resize', revealVisibleAnims, { passive: true });
revealVisibleAnims();

// ===== MAGNETIC BUTTONS =====
document.querySelectorAll('.btn-outline').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    btn.style.transition = 'transform 0.1s ease';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
    btn.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
  });
});

// ===== SCROLL TO TOP =====
const scrollTopBtn = document.getElementById('scrollTopBtn');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== SMOOTH SCROLL (same-page anchors only) =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (href === '#' || href === '') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    let t = null;
    try { t = document.querySelector(href); } catch (_) { t = null; }
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ===== CAPABILITY DECK — card stack driven by scroll position =====
// Position-driven rather than wheel-driven: reading scrollY each frame means
// it tracks wheel, trackpad, touch, keyboard and scrollbar drags identically,
// and reverses cleanly when you scroll back up.
(function () {
  const track = document.querySelector('.deck-scroll[data-deck]');
  if (!track) return;

  const sticky = track.querySelector('.deck-sticky');
  const cards = Array.from(track.querySelectorAll('.deck-card'));
  if (!cards.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;            // CSS falls back to a plain grid

  const N = cards.length;
  const STEP_VH = 0.62;                   // viewport-heights of scroll per card
  let ticking = false;

  function sizeTrack() {
    // one screen to hold the deck + a step of travel for each extra card
    track.style.height = (window.innerHeight * (1 + (N - 1) * STEP_VH)) + 'px';
  }

  function render() {
    ticking = false;
    const r = track.getBoundingClientRect();
    const travel = track.offsetHeight - window.innerHeight;
    if (travel <= 0) return;

    // 0 at the moment the deck pins, 1 when the last card is front
    const p = Math.min(Math.max(-r.top / travel, 0), 1);
    const exact = p * (N - 1);            // continuous card index

    for (let i = 0; i < N; i++) {
      const card = cards[i];
      const base = parseFloat(card.style.getPropertyValue('--rot')) || 0;
      const t = i - exact;                // 0 = front, <0 = passed, >0 = queued
      let y, sc, rot, op;

      if (t <= 0) {
        // leaving: lift away and fade
        const k = Math.min(-t, 1);
        y = -k * 62;
        sc = 1 - k * 0.06;
        rot = base * (1 - k) - k * 7;
        op = 1 - k;
      } else {
        // waiting below: fanned, slightly smaller
        const k = Math.min(t, 3.2);
        y = k * 4.2;
        sc = 1 - k * 0.045;
        rot = base * Math.min(k, 1.6);
        op = k > 2.8 ? 0 : 1;
      }

      card.style.transform =
        `translate(-50%, -50%) translateY(${y.toFixed(2)}%) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(N - i);
      card.style.pointerEvents = Math.abs(t) < 0.5 ? 'auto' : 'none';
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(render);
    }
  }

  sizeTrack();
  render();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { sizeTrack(); render(); }, { passive: true });
})();
