// Shared navbar behaviour for index.html and every page under /pages.
// Owns: scroll state, the mobile overlay, and the Solutions/Technology dropdowns.
(function () {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const items = Array.from(document.querySelectorAll('.nav-item.has-drop'));
  const desktop = window.matchMedia('(min-width: 769px)');

  // ===== scrolled state =====
  if (navbar) {
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ===== dropdowns =====
  function closeAll(except) {
    items.forEach(it => {
      if (it === except) return;
      it.classList.remove('open');
      const t = it.querySelector('.nav-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }

  function setOpen(item, open) {
    item.classList.toggle('open', open);
    const t = item.querySelector('.nav-trigger');
    if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) closeAll(item);
  }

  items.forEach(item => {
    const trigger = item.querySelector('.nav-trigger');
    if (!trigger) return;

    // click/tap toggles — the only interaction on touch and mobile
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(item, !item.classList.contains('open'));
    });

    // pointer hover on desktop only
    item.addEventListener('mouseenter', () => {
      if (desktop.matches) setOpen(item, true);
    });
    item.addEventListener('mouseleave', () => {
      if (desktop.matches) setOpen(item, false);
    });

    // keyboard: Escape closes and returns focus, arrows move through the menu
    item.addEventListener('keydown', (e) => {
      const links = Array.from(item.querySelectorAll('.nav-drop a'));
      if (e.key === 'Escape') {
        setOpen(item, false);
        trigger.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setOpen(item, true);
        const i = links.indexOf(document.activeElement);
        (links[i + 1] || links[0]).focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const i = links.indexOf(document.activeElement);
        (links[i - 1] || links[links.length - 1]).focus();
      }
    });

    // focus leaving the group closes it (tabbing past the last link)
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item.has-drop')) closeAll(null);
  });

  // ===== mobile overlay =====
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = !navLinks.classList.contains('open');
      navToggle.classList.toggle('open', open);
      navLinks.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      if (!open) closeAll(null);
    });

    // only real links close the overlay — dropdown triggers must not
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        closeAll(null);
      });
    });
  }

  // dropdowns opened on mobile shouldn't stay open when we cross to desktop
  window.addEventListener('resize', () => closeAll(null), { passive: true });
})();
