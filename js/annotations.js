function isDarkMode() {
  return document.documentElement.dataset.theme === 'dark';
}

// ==================== 0. DAY / NIGHT MODE SWITCHER ====================
export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  const iconEl = btn?.querySelector('.theme-icon');
  const textEl = btn?.querySelector('.theme-text');
  const favicon = document.getElementById('site-favicon');

  function applyTheme(dark, persist = false) {
    if (dark) {
      document.documentElement.dataset.theme = 'dark';
    } else {
      delete document.documentElement.dataset.theme;
    }
    if (iconEl) iconEl.textContent = dark ? '☀' : '☾';
    if (textEl) textEl.textContent = dark ? 'Day' : 'Night';
    if (favicon) {
      favicon.href = dark
        ? 'human_vision_logo/night/human-vision-logo-night.svg'
        : 'human_vision_logo/day/human-vision-logo.svg';
    }
    document.querySelectorAll('img[data-day-src][data-night-src]').forEach((img) => {
      const next = dark ? img.dataset.nightSrc : img.dataset.daySrc;
      if (img.getAttribute('src')?.split('?')[0] !== next) {
        img.src = next;
      }
    });
    if (persist) {
      try { localStorage.setItem('hv-theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
    window.dispatchEvent(new CustomEvent('hv-theme-change', { detail: { dark } }));
  }

  applyTheme(isDarkMode(), false);

  if (btn) {
    btn.addEventListener('click', () => {
      applyTheme(!isDarkMode(), true);
    });
  }

  // Mobile Hamburger Navigation Drawer
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileReplay = document.getElementById('mobile-replay-btn');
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
    if (mobileReplay) {
      mobileReplay.addEventListener('click', () => {
        closeMenu();
        document.getElementById('replay-logo-btn')?.click();
      });
    }
  }
}

// ==================== 1. RAZOR-SHARP VECTOR SVG LOGO INTRO ====================
export function initLogoAnimations() {
  const intro = document.getElementById('logo-intro');
  const introImg = document.getElementById('intro-svg-img');
  const skipBtn = document.getElementById('intro-skip');
  const replayBtn = document.getElementById('replay-logo-btn');

  let timer = null;

  function playIntro() {
    if (!intro) return;
    if (timer) clearTimeout(timer);
    if (introImg) {
      const baseSrc = isDarkMode()
        ? introImg.dataset.nightSrc || 'human_vision_logo/night/human-vision-logo-night-animation.svg'
        : introImg.dataset.daySrc || 'human_vision_logo/day/human-vision-logo-animation.svg';
      introImg.src = `${baseSrc}?t=${Date.now()}`;
    }
    intro.classList.remove('is-done');
    timer = setTimeout(() => {
      intro.classList.add('is-done');
    }, 2400);
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    if (intro) intro.classList.add('is-done');
  } else {
    playIntro();
  }

  if (skipBtn) skipBtn.addEventListener('click', () => { if (timer) clearTimeout(timer); intro.classList.add('is-done'); });
  if (intro) intro.addEventListener('click', (e) => { if (e.target === intro) { if (timer) clearTimeout(timer); intro.classList.add('is-done'); } });
  if (replayBtn) replayBtn.addEventListener('click', (e) => { e.preventDefault(); playIntro(); });
}

// ==================== SHARED DRAWING HELPERS ====================
function drawCorners(ctx, x, y, w, h, color, len = 10, lw = 2.2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
  ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawPill(ctx, text, x, y, bg, fg = '#ffffff') {
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  const pw = ctx.measureText(text).width + 12;
  const ph = 18;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y - ph, pw, ph, 4);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 6, y - 5);
}

function syncCanvasSize(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const cw = canvas.clientWidth || 320;
  const ch = canvas.clientHeight || 200;
  const tw = Math.floor(cw * dpr);
  const th = Math.floor(ch * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: cw, h: ch };
}

// ==================== SINGLE UNIFIED 30FPS CANVAS SCHEDULER (ZERO BROWSER HANG!) ====================
const tasks = [];
let schedulerStarted = false;

function registerCanvasTask(canvas, drawFn, withGrid = false) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const task = {
    canvas,
    ctx,
    drawFn,
    withGrid,
    t: Math.random() * 4,
    speed: 1,
    visible: true,
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      task.visible = entries[0]?.isIntersecting ?? false;
    }, { threshold: 0.05 });
    io.observe(canvas);
  }

  if (withGrid && canvas.parentElement) {
    canvas.parentElement.addEventListener('mouseenter', () => { task.speed = 1.6; });
    canvas.parentElement.addEventListener('mouseleave', () => { task.speed = 1; });
  }

  tasks.push(task);

  if (!schedulerStarted) {
    schedulerStarted = true;
    let last = 0;
    function masterTick(now) {
      requestAnimationFrame(masterTick);
      if (document.hidden || now - last < 33) return; // Cap cleanly at 30fps!
      last = now;
      for (let i = 0; i < tasks.length; i++) {
        const item = tasks[i];
        if (!item.visible) continue;
        item.t += 0.042 * item.speed;
        const { w, h } = syncCanvasSize(item.canvas, item.ctx);
        item.ctx.clearRect(0, 0, w, h);
        if (item.withGrid) {
          item.ctx.strokeStyle = isDarkMode() ? 'rgba(56, 189, 248, 0.1)' : 'rgba(0, 24, 80, 0.055)';
          item.ctx.lineWidth = 1;
          for (let gx = 0; gx < w; gx += 32) {
            item.ctx.beginPath(); item.ctx.moveTo(gx, 0); item.ctx.lineTo(gx, h); item.ctx.stroke();
          }
          for (let gy = 0; gy < h; gy += 32) {
            item.ctx.beginPath(); item.ctx.moveTo(0, gy); item.ctx.lineTo(w, gy); item.ctx.stroke();
          }
        }
        item.drawFn(item.ctx, w, h, item.t);
      }
    }
    requestAnimationFrame(masterTick);
  }
}

// ==================== 2. SIX BESPOKE ANNOTATION SERVICE ANIMATIONS ====================
export function initServiceAnimations() {
  registerCanvasTask(document.getElementById('svc-anim-bbox'), drawBbox, true);
  registerCanvasTask(document.getElementById('svc-anim-poly'), drawPolygon, true);
  registerCanvasTask(document.getElementById('svc-anim-track'), drawTracking, true);
  registerCanvasTask(document.getElementById('svc-anim-class'), drawClassification, true);
  registerCanvasTask(document.getElementById('svc-anim-qa'), drawQA, true);
  registerCanvasTask(document.getElementById('svc-anim-review'), drawReview, true);
}

function drawBbox(ctx, w, h, t) {
  const groundY = h * 0.79;
  ctx.strokeStyle = 'rgba(0, 24, 80, 0.16)';
  ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

  const cx = w * 0.15 + Math.sin(t * 0.9) * 16;
  const cy = h * 0.51;
  ctx.fillStyle = '#001850';
  ctx.beginPath(); ctx.roundRect(cx, cy + 16, 96, 28, 6); ctx.fill();
  ctx.fillStyle = '#0e347a';
  ctx.beginPath(); ctx.roundRect(cx + 16, cy, 54, 20, 6); ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.arc(cx + 22, cy + 44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 74, cy + 44, 10, 0, Math.PI * 2); ctx.fill();

  const snap = Math.sin(t * 1.7) * 0.5 + 0.5;
  const pad = 11 * (1 - snap * 0.72);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.12)';
  ctx.fillRect(cx - pad, cy - pad, 96 + pad * 2, 54 + pad * 2);
  drawCorners(ctx, cx - pad, cy - pad, 96 + pad * 2, 54 + pad * 2, '#d97706', 11, 2.5);
  drawPill(ctx, `vehicle ${(96 + snap * 3.4).toFixed(1)}%`, cx - pad, cy - pad - 2, '#d97706', '#111827');

  const px = w * 0.7 + Math.cos(t * 0.8) * 12;
  const py = h * 0.4;
  ctx.fillStyle = '#0060f8';
  ctx.beginPath(); ctx.arc(px + 12, py + 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(px + 4, py + 19, 16, 26, 5); ctx.fill();
  ctx.fillStyle = '#001850';
  ctx.fillRect(px + 6, py + 45, 5, 20);
  ctx.fillRect(px + 13, py + 45, 5, 20);
  drawCorners(ctx, px - 4, py - 4, 32, 74, '#0060f8', 9, 2.3);
  drawPill(ctx, 'person 98.9%', px - 22, py - 6, '#0060f8');
}

function drawPolygon(ctx, w, h, t) {
  const cx = w * 0.5, cy = h * 0.54;
  const pts = [
    [cx - 64, cy + 28], [cx - 56, cy - 8], [cx - 28, cy - 36],
    [cx + 18, cy - 36], [cx + 42, cy - 10], [cx + 70, cy - 2],
    [cx + 74, cy + 28], [cx + 44, cy + 36], [cx - 42, cy + 36],
  ];
  ctx.fillStyle = 'rgba(0, 24, 80, 0.14)';
  ctx.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))); ctx.closePath(); ctx.fill();

  const cycle = (t * 1.1) % (pts.length + 3);
  const shown = Math.min(pts.length, Math.floor(cycle) + 1);
  const closed = cycle >= pts.length;

  ctx.beginPath();
  for (let i = 0; i < shown; i++) { i === 0 ? ctx.moveTo(pts[i][0], pts[i][1]) : ctx.lineTo(pts[i][0], pts[i][1]); }
  if (closed) { ctx.closePath(); ctx.fillStyle = 'rgba(0, 96, 248, 0.28)'; ctx.fill(); }
  ctx.strokeStyle = '#0060f8'; ctx.lineWidth = 2; ctx.stroke();

  for (let i = 0; i < shown; i++) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0060f8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  drawPill(ctx, closed ? 'mask_closed · 9px' : `vertex ${shown}/${pts.length}`, 14, h - 14, closed ? '#059669' : '#001850');
}

function drawTracking(ctx, w, h, t) {
  const prog = (t * 0.24) % 1;
  const startX = w * 0.12, endX = w * 0.88;
  const x = startX + (endX - startX) * prog;
  const y = h * 0.44 + Math.sin(prog * Math.PI * 2) * 14;

  ctx.strokeStyle = 'rgba(0, 96, 248, 0.58)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
  ctx.beginPath();
  for (let p = 0; p <= prog; p += 0.04) {
    const tx = startX + (endX - startX) * p;
    const ty = h * 0.44 + Math.sin(p * Math.PI * 2) * 14;
    p === 0 ? ctx.moveTo(tx, ty) : ctx.lineTo(tx, ty);
  }
  ctx.stroke(); ctx.setLineDash([]);

  const occX = w * 0.47;
  ctx.fillStyle = 'rgba(0, 24, 80, 0.14)'; ctx.fillRect(occX, h * 0.18, 28, h * 0.54);
  const isOcc = x > occX - 6 && x < occX + 34;

  ctx.fillStyle = isOcc ? '#059669' : '#0ea5e9';
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();

  drawCorners(ctx, x - 18, y - 18, 36, 36, isOcc ? '#059669' : '#0284c7', 8, 2.2);
  drawPill(ctx, isOcc ? 'ID-07 · OCCLUDED' : 'ID-07 · LOCKED', x - 44, y - 22, isOcc ? '#059669' : '#001850');

  const barY = h - 22;
  ctx.fillStyle = isDarkMode() ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 24, 80, 0.12)'; ctx.beginPath(); ctx.roundRect(18, barY, w - 36, 6, 3); ctx.fill();
  ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.roundRect(18, barY, (w - 36) * prog, 6, 3); ctx.fill();
  ctx.fillStyle = isDarkMode() ? '#e8f1ff' : '#001850'; ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.fillText(`FRAME ${String(Math.floor(prog * 120) + 1).padStart(3, '0')}/120`, 18, barY - 6);
}

function drawClassification(ctx, w, h, t) {
  const dark = isDarkMode();
  const tags = [
    ['NIGHT · IR', 0.98, dark ? '#38bdf8' : '#001850'],
    ['CCTV · HIGH', 0.95, '#6366f1'],
    ['RAIN · WET', 0.91, '#0ea5e9'],
    ['PARKING LOT', 0.99, '#10b981'],
  ];
  const fw = w * 0.34, fh = h * 0.62, fx = 16, fy = (h - fh) / 2;
  ctx.fillStyle = dark ? '#0e2554' : '#001850'; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 10); ctx.fill();
  const scanY = fy + ((t * 40) % fh);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(fx + 6, scanY); ctx.lineTo(fx + fw - 6, scanY); ctx.stroke();

  const rx = fx + fw + 16, maxBar = w - rx - 18;
  tags.forEach(([label, conf, col], idx) => {
    const ry = 50 + idx * 36;
    const fill = Math.min(1, conf - 0.04 + (Math.sin(t * 2 - idx * 0.8) * 0.5 + 0.5) * 0.07);
    ctx.fillStyle = dark ? '#e8f1ff' : '#001850'; ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(label, rx, ry);
    ctx.fillStyle = dark ? '#60a5fa' : '#4f46e5'; ctx.fillText(`${Math.round(fill * 100)}%`, rx + maxBar - 26, ry);
    ctx.fillStyle = dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 24, 80, 0.1)'; ctx.beginPath(); ctx.roundRect(rx, ry + 6, maxBar, 8, 4); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(rx, ry + 6, maxBar * fill, 8, 4); ctx.fill();
  });
}

function drawQA(ctx, w, h, t) {
  const phase = (t * 0.45) % 1;
  const fix = phase < 0.4 ? 0 : phase > 0.65 ? 1 : (phase - 0.4) / 0.25;
  const bx = w * 0.34, by = h * 0.34, bw = w * 0.32, bh = h * 0.4;

  ctx.fillStyle = '#001850'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.roundRect(bx + 10, by + 10, bw - 20, bh * 0.34, 4); ctx.fill();

  const pad = (1 - fix) * 18;
  const col = fix > 0.6 ? '#059669' : '#e11d48';
  ctx.fillStyle = fix > 0.6 ? 'rgba(5, 150, 105, 0.14)' : 'rgba(225, 29, 72, 0.1)';
  ctx.fillRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash(fix > 0.6 ? [] : [5, 3]);
  ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2); ctx.setLineDash([]);
  drawCorners(ctx, bx - pad, by - pad, bw + pad * 2, bh + pad * 2, col, 10, 2.5);
  drawPill(ctx, fix > 0.6 ? 'QA PASSED ✓  TIGHT' : 'FLAGGED · LOOSE BOX', bx - pad, by - pad - 4, col);
}

function drawReview(ctx, w, h, t) {
  const dark = isDarkMode();
  const cards = [
    ['TRUE ALERT ✓', '#059669', 'person · cam-04'],
    ['FALSE ALARM ✕', '#e11d48', 'shadow · glare'],
    ['MISSED OBJ +', '#d97706', 'distant cyclist'],
  ];
  const active = Math.floor(t * 0.65) % 3;
  cards.forEach(([badge, col, sub], i) => {
    const y = 42 + i * 48;
    const isAct = i === active;
    const ox = isAct ? 8 : 0;
    ctx.fillStyle = dark ? (isAct ? '#10244d' : 'rgba(12,26,58,0.75)') : (isAct ? '#ffffff' : 'rgba(255,255,255,0.72)');
    ctx.strokeStyle = isAct ? col : (dark ? 'rgba(148,197,255,0.18)' : 'rgba(0,24,80,0.12)');
    ctx.lineWidth = isAct ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(18 + ox, y, w - 36 - ox, 38, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark ? '#f0f6ff' : '#001850'; ctx.font = 'bold 11px "Inter", sans-serif'; ctx.fillText(sub, 30 + ox, y + 23);
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    const bw = ctx.measureText(badge).width + 14;
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(w - 28 - bw, y + 9, bw, 20, 6); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(badge, w - 21 - bw, y + 23);
  });
}

// ==================== 3. SAMPLE OVERLAYS (USING SAME UNIFIED 30FPS SCHEDULER) ====================
export function initSampleOverlays() {
  const grid = document.getElementById('samples-grid');
  document.querySelectorAll('.overlay-toggle button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.overlay-toggle button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (grid) grid.classList.toggle('is-raw', btn.dataset.view === 'raw');
    });
  });

  registerCanvasTask(document.getElementById('overlay-sample-1'), (ctx, w, h, t) => {
    const sy = ((t * 36) % h);
    ctx.fillStyle = 'rgba(14,165,233,0.28)'; ctx.fillRect(0, sy, w, 3);
    drawCorners(ctx, w * 0.175, h * 0.42, w * 0.255, h * 0.27, '#f59e0b', 12, 2.2);
    drawPill(ctx, 'vehicle 99.6%', w * 0.175, h * 0.415, '#f59e0b', '#111827');
    drawCorners(ctx, w * 0.562, h * 0.495, w * 0.068, h * 0.18, '#0ea5e9', 9, 2.2);
    drawPill(ctx, 'person 98.9%', w * 0.505, h * 0.488, '#0ea5e9', '#041428');
    ctx.setLineDash([4, 3]); ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.8;
    ctx.strokeRect(w * 0.676, h * 0.32, w * 0.048, h * 0.135); ctx.setLineDash([]);
    drawPill(ctx, 'occluded', w * 0.64, h * 0.31, '#059669');
  });

  registerCanvasTask(document.getElementById('overlay-sample-2'), (ctx, w, h, t) => {
    ctx.strokeStyle = 'rgba(0, 96, 248, 0.72)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.lineDashOffset = -t * 18;
    ctx.beginPath(); ctx.moveTo(w * 0.25, h * 0.41); ctx.lineTo(w * 0.61, h * 0.62); ctx.stroke();
    ctx.strokeStyle = 'rgba(0, 24, 80, 0.58)';
    ctx.beginPath(); ctx.moveTo(w * 0.28, h * 0.31); ctx.lineTo(w * 0.54, h * 0.47); ctx.stroke();
    ctx.setLineDash([]);
    drawCorners(ctx, w * 0.445, h * 0.505, w * 0.123, h * 0.11, '#0060f8', 9, 2.2);
    drawPill(ctx, 'ID-01', w * 0.435, h * 0.495, '#0060f8');
    drawCorners(ctx, w * 0.33, h * 0.345, w * 0.11, h * 0.095, '#001850', 8, 2.2);
    drawPill(ctx, 'ID-02', w * 0.325, h * 0.336, '#001850');
    drawCorners(ctx, w * 0.59, h * 0.595, w * 0.044, h * 0.095, '#0ea5e9', 7, 2);
    drawPill(ctx, 'ID-07', w * 0.525, h * 0.725 + 14, '#0ea5e9', '#001850');
    drawCorners(ctx, w * 0.642, h * 0.552, w * 0.046, h * 0.09, '#0ea5e9', 7, 2);
    drawPill(ctx, 'ID-09', w * 0.678, h * 0.542, '#0ea5e9', '#001850');
  });

  const polys = [
    { label: 'checkout', color: '#001850', fill: 'rgba(0,24,80,0.22)', lo: [-6, -6], pts: [[0.435,0.72],[0.54,0.625],[0.655,0.69],[0.58,0.82],[0.47,0.85],[0.435,0.78]] },
    { label: 'shopper_1', color: '#0060f8', fill: 'rgba(0,96,248,0.28)', lo: [-58, -4], pts: [[0.382,0.34],[0.408,0.34],[0.412,0.445],[0.382,0.445]] },
    { label: 'shopper_2', color: '#6366f1', fill: 'rgba(99,102,241,0.28)', lo: [-12, 46], pts: [[0.492,0.42],[0.518,0.42],[0.522,0.525],[0.492,0.525]] },
    { label: 'shopper_3', color: '#0ea5e9', fill: 'rgba(14,165,233,0.28)', lo: [-62, 34], pts: [[0.385,0.485],[0.412,0.485],[0.415,0.58],[0.385,0.58]] },
    { label: 'shopper_4', color: '#059669', fill: 'rgba(5,150,105,0.26)', lo: [8, -4], pts: [[0.556,0.365],[0.584,0.365],[0.586,0.46],[0.556,0.46]] },
  ];

  registerCanvasTask(document.getElementById('overlay-sample-3'), (ctx, w, h, t) => {
    const pulseA = 0.8 + Math.sin(t * 2) * 0.2;
    polys.forEach((p, idx) => {
      ctx.save();
      ctx.globalAlpha = idx === 0 ? 0.92 : pulseA;
      ctx.beginPath();
      p.pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px * w, py * h) : ctx.lineTo(px * w, py * h)));
      ctx.closePath(); ctx.fillStyle = p.fill; ctx.fill(); ctx.strokeStyle = p.color; ctx.lineWidth = 1.9; ctx.stroke();
      ctx.restore();
      drawPill(ctx, p.label, p.pts[0][0] * w + p.lo[0], p.pts[0][1] * h + p.lo[1], p.color);
    });
  });
}
