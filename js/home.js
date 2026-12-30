import { initThemeToggle } from './annotations.js';

function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!bar) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      bar.style.transform = `scaleX(${pct})`;
      ticking = false;
    });
  }, { passive: true });
}

function initHeroVideo() {
  const vid = document.getElementById('hero-bg-video');
  if (!vid) return;
  vid.muted = true;
  const playPromise = vid.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try { initThemeToggle(); } catch (e) {}
  try { initScrollProgress(); } catch (e) {}
  try { initHeroVideo(); } catch (e) {}
});
