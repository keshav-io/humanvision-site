// Shared lightweight UI utilities: mobile menu, scroll progress, sticky overlay header, and starting logo intro

export function initNavigation() {
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      menuBtn.classList.remove('is-open');
      mobileMenu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // Smooth scroll progress bar & transparent-to-solid header transition on homepage
  const bar = document.querySelector('.scroll-progress');
  const header = document.querySelector('header.header-overlay');
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (bar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        bar.style.transform = `scaleX(${pct})`;
      }
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 48);
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

export function initLogoIntro() {
  const intro = document.getElementById('logo-intro');
  const introImg = document.getElementById('intro-svg-img');
  const skipBtn = document.getElementById('intro-skip');
  if (!intro) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    intro.classList.add('is-done');
    return;
  }

  if (introImg) {
    introImg.src = `human_vision_logo/day/human-vision-logo-animation.svg?t=${Date.now()}`;
  }

  const done = () => intro.classList.add('is-done');
  const timer = setTimeout(done, 2300);

  if (skipBtn) {
    skipBtn.addEventListener('click', () => { clearTimeout(timer); done(); });
  }
  intro.addEventListener('click', (e) => {
    if (e.target === intro) { clearTimeout(timer); done(); }
  });
}
