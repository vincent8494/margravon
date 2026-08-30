// ===== LOADING SCREEN =====
const loader = document.getElementById('loader');
window.addEventListener('load', () => {
  setTimeout(() => {
    loader.classList.add('done');
  }, 2400);
});

// ===== ATMOSPHERIC PARTICLE CANVAS =====
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouseX = 0, mouseY = 0;

function resizeCanvas() {
  const hero = document.getElementById('heroSection');
  canvas.width = hero.offsetWidth;
  canvas.height = hero.offsetHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const bodyObserver = new ResizeObserver(resizeCanvas);
bodyObserver.observe(document.getElementById('heroSection'));

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.speedY = (Math.random() - 0.5) * 0.15 - 0.1;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.isAccent = Math.random() < 0.12;
    this.pulse = Math.random() * Math.PI * 2;
    this.pulseSpeed = Math.random() * 0.02 + 0.005;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.pulse += this.pulseSpeed;

    const dx = mouseX - this.x;
    const dy = mouseY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 200) {
      this.x += dx * 0.001;
      this.y += dy * 0.001;
    }

    if (this.x < -20 || this.x > canvas.width + 20 ||
        this.y < -20 || this.y > canvas.height + 20) {
      this.reset();
    }
  }

  draw() {
    const pulsedOpacity = this.opacity * (0.7 + 0.3 * Math.sin(this.pulse));
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

    if (this.isAccent) {
      ctx.fillStyle = `rgba(74, 108, 247, ${pulsedOpacity})`;
      ctx.shadowColor = 'rgba(74, 108, 247, 0.3)';
      ctx.shadowBlur = 8;
    } else {
      ctx.fillStyle = `rgba(255, 255, 255, ${pulsedOpacity * 0.35})`;
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

const particleCount = window.innerWidth < 768 ? 30 : 70;
for (let i = 0; i < particleCount; i++) {
  particles.push(new Particle());
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 120) {
        const opacity = (1 - dist / 120) * 0.05;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(74, 108, 247, ${opacity})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  drawConnections();
  requestAnimationFrame(animateParticles);
}

animateParticles();

document.getElementById('heroSection').addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
  mouseY = e.clientY - rect.top;
});

// Navbar + mobile menu + dropdowns live in nav.js

// ===== HERO PARALLAX FADE =====
const heroContent = document.getElementById('heroContent');
const heroSection = document.getElementById('heroSection');

function updateHeroParallax() {
  if (!heroContent || !heroSection) return;
  const scrollY = window.scrollY;
  const heroH = heroSection.offsetHeight;
  const progress = Math.min(scrollY / (heroH * 0.55), 1);

  heroContent.style.opacity = 1 - progress;
  heroContent.style.transform = `translateY(${-scrollY * 0.25}px)`;
  heroContent.style.filter = `blur(${progress * 6}px)`;
}

window.addEventListener('scroll', updateHeroParallax, { passive: true });

// ===== SCROLL ANIMATIONS =====
const animElements = document.querySelectorAll('[data-anim]');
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

animElements.forEach(el => animObserver.observe(el));

// Failsafe: an element scrolled into the viewport must never stay hidden,
// even if the observer missed it (fast scroll, wheel-capture in the projects
// stack, or a threshold it never satisfies).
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

// ===== CURSOR GLOW ON DARK SECTIONS =====
document.querySelectorAll('.vision-section, .trust-section, .cta-section').forEach(section => {
  const glow = document.createElement('div');
  glow.classList.add('cursor-glow');
  section.appendChild(glow);

  section.addEventListener('mousemove', (e) => {
    const rect = section.getBoundingClientRect();
    glow.style.left = (e.clientX - rect.left) + 'px';
    glow.style.top = (e.clientY - rect.top) + 'px';
    glow.style.opacity = '1';
  });

  section.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });
});

// ===== CARD SPOTLIGHT EFFECT =====
document.querySelectorAll('.diff-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});

// ===== PROJECT DATA =====
const projectData = [
  {
    title: 'Oakstead Properties',
    desc: 'A modern real estate platform for a Kenyan property firm. Features property listings, search filters, and responsive design optimized for lead generation.',
    tech: ['Next.js', 'React', 'Tailwind CSS', 'JavaScript']
  },
  {
    title: 'Nursing FlexPath Writers',
    desc: 'Academic writing service platform for nursing students. Includes order management, writer dashboards, and a seamless client intake flow.',
    tech: ['React', 'Vite', 'Node.js', 'CSS3']
  },
  {
    title: 'E-Vote System',
    desc: 'A secure electronic voting application with real-time tallying, voter authentication, and admin controls for managing election cycles.',
    tech: ['Django', 'Python', 'PostgreSQL', 'HTML/CSS']
  },
  {
    title: 'TutorNexus',
    desc: 'An ed-tech platform connecting students with tutors. Features scheduling, subject filtering, tutor profiles, and session booking.',
    tech: ['React', 'Tailwind CSS', 'JavaScript', 'REST API']
  },
  {
    title: 'E-Commerce Platform',
    desc: 'Full-stack online store with product catalog, cart system, checkout flow, and order tracking. Built for scalability and fast load times.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB']
  },
  {
    title: 'Traditional Clothing',
    desc: 'A showcase e-commerce site for African traditional wear. Clean gallery layouts with category browsing and responsive product views.',
    tech: ['React', 'CSS3', 'JavaScript', 'Vercel']
  },
  {
    title: 'Multiplayer UNO',
    desc: 'Real-time multiplayer card game supporting multiple lobbies with live game state sync, turn management, and animated card interactions.',
    tech: ['React', 'Socket.IO', 'Node.js', 'Express']
  }
];

function updateProjInfo(idx) {
  var el = document.getElementById('projInfo');
  if (!el) return;
  var data = projectData[idx];
  if (!data) return;
  el.querySelector('.proj-info-title').textContent = data.title;
  el.querySelector('.proj-info-desc').textContent = data.desc;
  el.querySelector('.proj-info-tech').innerHTML = data.tech.map(function(t) { return '<span>' + t + '</span>'; }).join('');
}

// ===== SCROLL-DRIVEN STACKED PROJECT CARDS =====
const stackEl = document.getElementById('projectsStack');
const stackCards = stackEl ? Array.from(stackEl.querySelectorAll('.stack-card')) : [];
const totalCards = stackCards.length;
const projectsSection = document.getElementById('projects');
let currentCardIndex = 0;
let targetCardIndex = 0;
let scrollAccum = 0;
const SCROLL_PER_CARD = 120;

function positionStackCards(activeIdx) {
  stackCards.forEach((card, i) => {
    let offset = i - activeIdx;

    const absOffset = Math.abs(offset);
    const behind = offset < 0; // cards that have been scrolled past go behind and up
    const zIndex = totalCards - absOffset;

    // Cards behind (already seen) go UP, cards ahead go DOWN — like a deck fanning
    // tighter fan on phones — the stack container is much shorter there
    const small = window.innerWidth <= 768;
    const shiftY = offset * (small ? -24 : -44);
    const shiftX = offset * (small ? 4 : 6);
    const scale = Math.max(1 - absOffset * 0.05, 0.65);
    const blur = absOffset >= 1 ? Math.min(absOffset * 4, 12) : 0;
    const brightness = absOffset >= 1 ? Math.max(1 - absOffset * 0.2, 0.4) : 1;
    const opacity = absOffset > 4 ? 0 : 1;

    card.style.zIndex = zIndex;
    card.style.transform = `translate(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px)) scale(${scale})`;
    card.style.filter = `blur(${blur}px) brightness(${brightness})`;
    card.style.opacity = opacity;

    if (offset === 0) {
      card.classList.add('active');
      card.style.pointerEvents = 'auto';
      card.style.boxShadow = '0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(74,108,247,0.2)';
    } else {
      card.classList.remove('active');
      card.style.pointerEvents = 'none';
      card.style.boxShadow = `0 ${8 + absOffset * 4}px ${20 + absOffset * 8}px rgba(0,0,0,0.3)`;
    }
  });

  updateProjInfo(activeIdx);
}

if (stackEl && totalCards > 0) {
  updateProjInfo(0);
  positionStackCards(0);

  // Scroll-driven cycling: lock scroll inside projects section
  let isInProjectsView = false;
  let sectionLocked = false;

  function lockSection() {
    if (!sectionLocked) {
      sectionLocked = true;
      projectsSection.style.position = 'relative';
    }
  }

  function unlockSection() {
    if (sectionLocked) {
      sectionLocked = false;
    }
  }

  // Use wheel event on the entire window — when projects section is in view, capture scroll
  window.addEventListener('wheel', (e) => {
    if (!projectsSection) return;
    const rect = projectsSection.getBoundingClientRect();
    const inView = rect.top <= 100 && rect.bottom >= window.innerHeight * 0.5;

    if (inView) {
      const atFirst = currentCardIndex === 0 && e.deltaY < 0;
      const atLast = currentCardIndex === totalCards - 1 && e.deltaY > 0;

      if (atFirst || atLast) {
        // Let natural scroll happen
        unlockSection();
        return;
      }

      // Capture scroll for card cycling
      e.preventDefault();
      scrollAccum += e.deltaY;

      if (Math.abs(scrollAccum) >= SCROLL_PER_CARD) {
        const direction = scrollAccum > 0 ? 1 : -1;
        const newIndex = currentCardIndex + direction;

        if (newIndex >= 0 && newIndex < totalCards) {
          currentCardIndex = newIndex;
          positionStackCards(currentCardIndex);
        }

        scrollAccum = 0;
      }
    }
  }, { passive: false });

  // Touch support for mobile scroll-through
  let touchStartY = 0;
  stackEl.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stackEl.addEventListener('touchmove', (e) => {
    const deltaY = touchStartY - e.touches[0].clientY;
    if (Math.abs(deltaY) > 50) {
      const direction = deltaY > 0 ? 1 : -1;
      const newIndex = currentCardIndex + direction;
      if (newIndex >= 0 && newIndex < totalCards) {
        currentCardIndex = newIndex;
        positionStackCards(currentCardIndex);
      }
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  // Click on stack cycles forward
  stackEl.addEventListener('click', (e) => {
    const clickedCard = e.target.closest('.stack-card');
    if (clickedCard && clickedCard.classList.contains('active')) return;
    e.preventDefault();
    currentCardIndex = (currentCardIndex + 1) % totalCards;
    positionStackCards(currentCardIndex);
  });


  // Keyboard support: arrow keys when section is in view
  window.addEventListener('keydown', (e) => {
    if (!projectsSection) return;
    const rect = projectsSection.getBoundingClientRect();
    const inView = rect.top <= 100 && rect.bottom >= window.innerHeight * 0.5;
    if (!inView) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (currentCardIndex < totalCards - 1) {
        currentCardIndex++;
        positionStackCards(currentCardIndex);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      if (currentCardIndex > 0) {
        currentCardIndex--;
        positionStackCards(currentCardIndex);
      }
    }
  });

  positionStackCards(0);

  // fan spacing is viewport-dependent, so re-lay-out on resize/rotate
  window.addEventListener('resize', () => positionStackCards(currentCardIndex), { passive: true });
}

// ===== CONTACT FORM =====
document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const original = btn.textContent;
  btn.textContent = 'SENDING...';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = 'MESSAGE SENT';
    btn.style.background = 'var(--accent)';
    btn.style.borderColor = 'var(--accent)';
    btn.style.color = '#fff';
    e.target.reset();
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.disabled = false;
    }, 3000);
  }, 1500);
});

// ===== SERVICES CYLINDER — description synced to the front-facing face =====
const svcCylinder = document.querySelector('.cylinder');
const svcDescEl = document.getElementById('svcDesc');

if (svcCylinder && svcDescEl) {
  // Order must match the --i values on the .cyl-face elements
  const SERVICES = [
    { name: 'Branding',      desc: 'Visual identity systems that make a business recognizable — and hard to forget.' },
    { name: 'Web Design',    desc: 'Fast, responsive interfaces built to turn visitors into customers.' },
    { name: 'SMM',           desc: 'Social strategy and content that builds an audience worth having.' },
    { name: 'SEO',           desc: 'Technical and content optimization that puts you in front of buyers already searching.' },
    { name: 'Database',      desc: 'Schema design, tuning, and migrations that keep data fast and trustworthy.' },
    { name: 'Cybersecurity', desc: 'Hardening, audits, and compliance so a breach never becomes your story.' },
    { name: 'Strategy',      desc: 'Operating plans grounded in your own numbers, not generic best practice.' },
    { name: 'DevOps',        desc: 'Automated pipelines and infrastructure that ship changes safely and often.' }
  ];

  const SPIN_MS = 20000;                 // must match the spinCylinder duration
  const STEP = 360 / SERVICES.length;    // 45deg between faces
  const nameEl = svcDescEl.querySelector('.svc-desc-name');
  const textEl = svcDescEl.querySelector('.svc-desc-text');
  let shownIdx = 0;
  let swapping = false;

  // Read the CSS animation's own clock so the text can never drift out of
  // sync with the cylinder. Falls back to wall time if the animation is
  // unavailable (e.g. disabled by prefers-reduced-motion).
  function spinProgress() {
    if (typeof svcCylinder.getAnimations === 'function') {
      const anims = svcCylinder.getAnimations();
      if (anims.length) {
        let t = anims[0].currentTime;
        if (t && typeof t === 'object' && 'value' in t) t = t.value;
        if (typeof t === 'number' && isFinite(t)) {
          return (((t % SPIN_MS) + SPIN_MS) % SPIN_MS) / SPIN_MS;
        }
      }
    }
    return (performance.now() % SPIN_MS) / SPIN_MS;
  }

  // Face i sits at the front when the cylinder has turned i*STEP degrees,
  // i.e. at progress i/8.
  function frontService() {
    return Math.round(spinProgress() * SERVICES.length) % SERVICES.length;
  }

  function tickDesc() {
    const idx = frontService();
    if (idx !== shownIdx && !swapping) {
      swapping = true;
      shownIdx = idx;
      svcDescEl.classList.add('swapping');
      setTimeout(() => {
        nameEl.textContent = SERVICES[idx].name;
        textEl.textContent = SERVICES[idx].desc;
        svcDescEl.classList.remove('swapping');
        swapping = false;
      }, 300);
    }
    requestAnimationFrame(tickDesc);
  }
  requestAnimationFrame(tickDesc);
}

// ===== TECH WHEEL — draggable rotating ring, accelerates on scroll =====
const wheelScene = document.getElementById('techWheel');
const wheelInner = document.getElementById('techWheelInner');

if (wheelScene && wheelInner) {
  const BASE_SPEED = 0.055;   // deg per frame at rest
  const DRAG_FACTOR = 0.28;   // deg per px dragged
  const MAX_BOOST = 1.1;      // cap on scroll-driven speed-up
  const BOOST_DECAY = 0.94;   // how fast the boost bleeds off
  const FLICK_DECAY = 0.92;   // momentum after releasing a drag

  let rotation = 0;
  let boost = 0;
  let flick = 0;
  let dragging = false;
  let lastX = 0;
  let lastScrollY = window.scrollY;
  let paused = false;

  // Cursor tracking. CSS :hover only re-evaluates on pointer events, so a card
  // rotating under a stationary cursor would never light up — we resolve the
  // card under the pointer every frame instead.
  let ptrX = -1, ptrY = -1, ptrInside = false;
  let hoveredCard = null;

  function renderWheel() {
    wheelInner.style.transform = 'rotateY(' + rotation + 'deg)';
  }

  function updateHover() {
    let card = null;
    if (ptrInside && ptrX >= 0) {
      const el = document.elementFromPoint(ptrX, ptrY);
      card = el ? el.closest('.wheel-card') : null;
    }
    if (card !== hoveredCard) {
      if (hoveredCard) hoveredCard.classList.remove('is-hovered');
      if (card) card.classList.add('is-hovered');
      hoveredCard = card;
    }
  }

  // Touch devices have no hover, so the artwork would never be reachable.
  // Mark whichever card is facing front instead — it sweeps as the ring turns.
  const wheelCards = Array.from(wheelInner.querySelectorAll('.wheel-card'));
  const STEP = 22.5;
  const noHover = window.matchMedia('(hover: none)');
  let frontCard = null;

  function updateFront() {
    if (!noHover.matches) {
      if (frontCard) { frontCard.classList.remove('is-front'); frontCard = null; }
      return;
    }
    let best = null, bestDist = Infinity;
    for (let i = 0; i < wheelCards.length; i++) {
      let a = ((i * STEP + rotation) % 360 + 360) % 360;
      if (a > 180) a -= 360;
      const d = Math.abs(a);
      if (d < bestDist) { bestDist = d; best = wheelCards[i]; }
    }
    if (best !== frontCard) {
      if (frontCard) frontCard.classList.remove('is-front');
      if (best) best.classList.add('is-front');
      frontCard = best;
    }
  }

  function tick() {
    if (!dragging) {
      rotation += BASE_SPEED + boost + flick;
      boost *= BOOST_DECAY;
      flick *= FLICK_DECAY;
      if (Math.abs(boost) < 0.0005) boost = 0;
      if (Math.abs(flick) < 0.0005) flick = 0;
      if (!paused) renderWheel();
    }
    if (!paused) { updateHover(); updateFront(); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  wheelScene.addEventListener('pointerenter', (e) => {
    ptrInside = true; ptrX = e.clientX; ptrY = e.clientY;
  });
  wheelScene.addEventListener('pointerleave', () => {
    ptrInside = false; ptrX = -1; ptrY = -1;
  });

  // Only animate while the section is on screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      paused = !entries[0].isIntersecting;
    }, { threshold: 0 }).observe(wheelScene);
  }

  // --- drag to rotate ---
  wheelScene.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    flick = 0;
    wheelScene.setPointerCapture(e.pointerId);
  });

  wheelScene.addEventListener('pointermove', (e) => {
    ptrX = e.clientX;
    ptrY = e.clientY;
    ptrInside = true;
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    rotation += dx * DRAG_FACTOR;
    flick = dx * DRAG_FACTOR * 0.5;
    renderWheel();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    if (e.pointerId !== undefined && wheelScene.hasPointerCapture(e.pointerId)) {
      wheelScene.releasePointerCapture(e.pointerId);
    }
  }
  wheelScene.addEventListener('pointerup', endDrag);
  wheelScene.addEventListener('pointercancel', endDrag);

  // --- scroll accelerates the ring ---
  window.addEventListener('scroll', () => {
    const delta = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    boost = Math.min(boost + delta * 0.012, MAX_BOOST);
  }, { passive: true });

  renderWheel();
}

// ===== PAPER FORM — peel the corners, drag the body =====
(function () {
  const form = document.getElementById('contactForm');
  const section = document.querySelector('.contact-section');
  if (!form || !section) return;

  const flap = form.querySelector('.paper-fold');
  const crease = form.querySelector('.paper-crease');
  if (!flap || !crease) return;

  // Mouse/trackpad only. On touch this would hijack scrolling, and
  // reduced-motion users opt out of the whole thing.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reduced.matches) return;

  form.classList.add('paper');

  const CORNER = 88;        // size of the corner grab zone, px
  const SQRT2 = Math.SQRT2;
  const GRADIENT = { tl: '135deg', tr: '225deg', br: '315deg', bl: '45deg' };

  let mode = null;          // 'fold' | 'lift'
  let corner = null;
  let startX = 0, startY = 0;
  let tx = 0, ty = 0;       // committed translation
  let baseX = 0, baseY = 0; // translation at gesture start
  let rot = 0;
  let foldL = 0;
  let limits = null;

  // Never start a gesture on something the user is trying to actually use.
  function isInteractive(el) {
    return !!el.closest('input, select, textarea, button, a, label, option');
  }

  function cornerAt(x, y, w, h) {
    const left = x < CORNER, right = x > w - CORNER;
    const top = y < CORNER, bottom = y > h - CORNER;
    if (left && top) return 'tl';
    if (right && top) return 'tr';
    if (right && bottom) return 'br';
    if (left && bottom) return 'bl';
    return null;
  }

  // The peeled triangle and its mirrored underside share a hypotenuse, so
  // the flap always lands inside the part of the sheet that survives the clip.
  function applyFold(c, L, w, h) {
    const p = (n) => n.toFixed(1) + 'px';
    let sheet, under, cx, cy;
    if (c === 'tl') {
      sheet = `polygon(${p(L)} 0px, ${p(w)} 0px, ${p(w)} ${p(h)}, 0px ${p(h)}, 0px ${p(L)})`;
      under = `polygon(${p(L)} 0px, 0px ${p(L)}, ${p(L)} ${p(L)})`;
      cx = L / 2; cy = L / 2;
    } else if (c === 'tr') {
      sheet = `polygon(0px 0px, ${p(w - L)} 0px, ${p(w)} ${p(L)}, ${p(w)} ${p(h)}, 0px ${p(h)})`;
      under = `polygon(${p(w - L)} 0px, ${p(w)} ${p(L)}, ${p(w - L)} ${p(L)})`;
      cx = w - L / 2; cy = L / 2;
    } else if (c === 'br') {
      sheet = `polygon(0px 0px, ${p(w)} 0px, ${p(w)} ${p(h - L)}, ${p(w - L)} ${p(h)}, 0px ${p(h)})`;
      under = `polygon(${p(w)} ${p(h - L)}, ${p(w - L)} ${p(h)}, ${p(w - L)} ${p(h - L)})`;
      cx = w - L / 2; cy = h - L / 2;
    } else {
      sheet = `polygon(0px 0px, ${p(w)} 0px, ${p(w)} ${p(h)}, ${p(L)} ${p(h)}, 0px ${p(h - L)})`;
      under = `polygon(0px ${p(h - L)}, ${p(L)} ${p(h)}, ${p(L)} ${p(h - L)})`;
      cx = L / 2; cy = h - L / 2;
    }
    form.style.clipPath = sheet;
    flap.style.clipPath = under;
    flap.style.setProperty('--fold-angle', GRADIENT[c]);
    crease.style.setProperty('--crease-x', (cx / w * 100).toFixed(1) + '%');
    crease.style.setProperty('--crease-y', (cy / h * 100).toFixed(1) + '%');
    crease.style.opacity = String(Math.min(L / 160, 0.85));
  }

  function clearFold() {
    form.style.clipPath = '';
    flap.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
    flap.classList.remove('on');
    crease.classList.remove('on');
    crease.style.opacity = '';
  }

  function render() {
    form.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
  }

  form.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || isInteractive(e.target)) return;
    const r = form.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // measure against the untransformed size
    const w = form.offsetWidth, h = form.offsetHeight;

    form.classList.remove('is-settling');
    startX = e.clientX; startY = e.clientY;
    baseX = tx; baseY = ty;

    corner = cornerAt(x, y, w, h);
    if (corner) {
      mode = 'fold';
      foldL = 0;
      form.classList.add('is-folding');
      flap.classList.add('on');
      crease.classList.add('on');
    } else {
      mode = 'lift';
      form.classList.add('is-lifted');
      const sr = section.getBoundingClientRect();
      // keep the sheet inside its own section
      limits = {
        minX: baseX + (sr.left - r.left),
        maxX: baseX + (sr.right - r.right),
        minY: baseY + (sr.top - r.top),
        maxY: baseY + (sr.bottom - r.bottom)
      };
    }
    form.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  form.addEventListener('pointermove', (e) => {
    if (!mode) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (mode === 'fold') {
      const w = form.offsetWidth, h = form.offsetHeight;
      const r = form.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      const anchor = {
        tl: [0, 0], tr: [w, 0], br: [w, h], bl: [0, h]
      }[corner];
      const dist = Math.hypot(px - anchor[0], py - anchor[1]);
      // a 45-degree fold: diagonal drag of `dist` lifts `dist/sqrt2` along each edge
      foldL = Math.max(0, Math.min(dist / SQRT2, Math.min(w, h) * 0.62));
      applyFold(corner, foldL, w, h);
    } else {
      tx = Math.min(Math.max(baseX + dx, limits.minX), limits.maxX);
      ty = Math.min(Math.max(baseY + dy, limits.minY), limits.maxY);
      rot = Math.max(-3.5, Math.min(3.5, dx * 0.012));
      render();
    }
  });

  function endGesture(e) {
    if (!mode) return;
    if (e.pointerId !== undefined && form.hasPointerCapture(e.pointerId)) {
      form.releasePointerCapture(e.pointerId);
    }
    form.classList.add('is-settling');

    if (mode === 'fold') {
      // unpeel: ease the fold back to flat
      const from = foldL, t0 = performance.now(), DUR = 420;
      const w = form.offsetWidth, h = form.offsetHeight, c = corner;
      (function unpeel(now) {
        const k = Math.min((now - t0) / DUR, 1);
        const eased = 1 - Math.pow(1 - k, 3);
        const L = from * (1 - eased);
        if (L > 0.5) { applyFold(c, L, w, h); requestAnimationFrame(unpeel); }
        else { clearFold(); }
      })(t0);
      form.classList.remove('is-folding');
    } else {
      // stays where it was dropped; just sets back down
      rot = 0;
      render();
      form.classList.remove('is-lifted');
    }
    mode = null; corner = null;
  }

  form.addEventListener('pointerup', endGesture);
  form.addEventListener('pointercancel', endGesture);

  // a resized window invalidates the drag bounds — put the sheet back
  window.addEventListener('resize', () => {
    tx = 0; ty = 0; rot = 0;
    form.classList.add('is-settling');
    render();
  }, { passive: true });

  // double-click anywhere neutral returns it home
  form.addEventListener('dblclick', (e) => {
    if (isInteractive(e.target)) return;
    tx = 0; ty = 0; rot = 0;
    form.classList.add('is-settling');
    render();
  });
})();

// ===== SCROLL TO TOP BUTTON =====
const scrollTopBtn = document.getElementById('scrollTopBtn');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const href = a.getAttribute('href');
    // a bare "#" is not a valid selector — querySelector('#') throws
    if (href === '#' || href === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    let t = null;
    try { t = document.querySelector(href); } catch (_) { t = null; }
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  });
});
