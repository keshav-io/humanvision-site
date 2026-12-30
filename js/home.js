import { initNavigation, initLogoIntro } from './common.js';
import { initWhyScene } from './why-scene.js?v=14';

function initHeroVideo() {
  const vid = document.getElementById('hero-bg-video');
  if (!vid) return;
  vid.muted = true;
  vid.playbackRate = 0.92;
  const p = vid.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try { initNavigation(); } catch (e) {}
  try { initLogoIntro(); } catch (e) {}
  try { initHeroVideo(); } catch (e) {}
  try { initWhyScene(); } catch (e) {}
});
