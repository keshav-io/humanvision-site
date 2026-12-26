import gsap from 'https://esm.sh/gsap@3.12.5';

// ==================== 1. CINEMATIC LAYERED LOGO INTRO + NAVBAR EYE TRACKING ====================
export function initLogoAnimations() {
  const intro = document.getElementById('logo-intro');
  const skipBtn = document.getElementById('intro-skip');
  const replayBtn = document.getElementById('replay-logo-btn');

  let tl = null;

  function playIntro() {
    if (!intro) return;
    intro.classList.remove('is-done');
    if (tl) tl.kill();

    gsap.set('.intro-h', { x: -70, opacity: 0 });
    gsap.set('.intro-v', { y: 65, opacity: 0 });
    gsap.set('.intro-arc', { clipPath: 'inset(0 100% 0 0)', opacity: 1 });
    gsap.set('.intro-lid', { clipPath: 'inset(0 0 100% 0)', opacity: 1 });
    gsap.set('.intro-eye', { scale: 0, opacity: 0, scaleY: 0.1 });
    gsap.set('.intro-text', { clipPath: 'inset(100% 0 0 0)', y: 16, opacity: 0 });
    gsap.set('.intro-reticle', { scale: 0.35, opacity: 0, rotation: -45 });
    gsap.set('.intro-scanline', { left: '6%', opacity: 0 });
    gsap.set('.intro-caption', { opacity: 0, y: 8 });

    tl = gsap.timeline({
      onComplete: () => {
        intro.classList.add('is-done');
      },
    });

    tl.to('.intro-reticle', { scale: 1, opacity: 0.9, rotation: 0, duration: 0.45, ease: 'back.out(1.6)' })
      .to('.intro-h', { x: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, '-=0.25')
      .to('.intro-v', { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }, '-=0.32')
      .to('.intro-scanline', { opacity: 1, duration: 0.08 }, '-=0.28')
      .to('.intro-scanline', { left: '92%', duration: 0.55, ease: 'power2.inOut' }, '<')
      .to('.intro-arc', { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power2.inOut' }, '<')
      .to('.intro-scanline', { opacity: 0, duration: 0.12 })
      .to('.intro-lid', { clipPath: 'inset(0 0 0% 0)', duration: 0.28, ease: 'power2.out' }, '-=0.3')
      .to('.intro-eye', { scale: 1, scaleY: 1, opacity: 1, duration: 0.34, ease: 'back.out(2)' }, '-=0.2')
      // Crisp realistic eye blink!
      .to('.intro-eye', { scaleY: 0.08, duration: 0.08, ease: 'power2.in' }, '+=0.14')
      .to('.intro-eye', { scaleY: 1, duration: 0.12, ease: 'power2.out' })
      .to('.intro-reticle', { scale: 1.55, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.25')
      .to('.intro-text', { clipPath: 'inset(0% 0 0 0)', y: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, '-=0.35')
      .to('.intro-caption', { opacity: 1, y: 0, duration: 0.3 }, '-=0.2')
      .to({}, { duration: 0.35 });
  }

  // Play once on load (skip automatically if reduced-motion is preferred)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    if (intro) intro.classList.add('is-done');
  } else {
    playIntro();
    // Hard safety timeout so slow networks/browsers can never get stuck on intro
    setTimeout(() => {
      if (intro && !intro.classList.contains('is-done')) {
        if (tl) tl.kill();
        intro.classList.add('is-done');
      }
    }, 3400);
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      if (tl) tl.kill();
      intro.classList.add('is-done');
    });
  }
  if (intro) {
    intro.addEventListener('click', (e) => {
      if (e.target === intro) {
        if (tl) tl.kill();
        intro.classList.add('is-done');
      }
    });
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', (e) => {
      e.preventDefault();
      playIntro();
    });
  }

  // Subtle navbar logo eye cursor-tracking + periodic blink
  const navEye = document.querySelector('.nav-eye');
  if (navEye) {
    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 4.5;
      const ny = (e.clientY / window.innerHeight - 0.5) * 3.0;
      navEye.style.transform = `translate(${nx}px, ${ny}px)`;
    });
    setInterval(() => {
      gsap.timeline()
        .to(navEye, { scaleY: 0.1, duration: 0.08, ease: 'power2.in' })
        .to(navEye, { scaleY: 1, duration: 0.12, ease: 'power2.out' });
    }, 5200);
  }
}

// Helper: draw crisp corner-bracket bounding box
function drawCorners(ctx, x, y, w, h, color, len = 10, lw = 2.2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  // TL
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  // TR
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  // BL
  ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
  // BR
  ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawPill(ctx, text, x, y, bg, fg = '#ffffff') {
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 12;
  const ph = 18;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y - ph, pw, ph, 4);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.fillText(text, x + 6, y - 5);
}

// Helper: HiDPI resize only when dimensions actually change (prevents flicker & GC thrashing)
function syncCanvasSize(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

// ==================== 2. SIX BESPOKE ANNOTATION SERVICE ANIMATIONS ====================
export function initServiceAnimations() {
  const setups = [
    { id: 'svc-anim-bbox', draw: drawBbox },
    { id: 'svc-anim-poly', draw: drawPolygon },
    { id: 'svc-anim-track', draw: drawTracking },
    { id: 'svc-anim-class', draw: drawClassification },
    { id: 'svc-anim-qa', draw: drawQA },
    { id: 'svc-anim-review', draw: drawReview },
  ];

  setups.forEach(({ id, draw }) => {
    const c = document.getElementById(id);
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let t = Math.random() * 4;
    let speed = 1;
    let isVisible = true;

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      }, { threshold: 0.05 });
      io.observe(c);
    }

    c.parentElement.addEventListener('mouseenter', () => { speed = 1.65; });
    c.parentElement.addEventListener('mouseleave', () => { speed = 1; });

    function loop() {
      requestAnimationFrame(loop);
      if (document.hidden || !isVisible) return;

      t += 0.022 * speed;
      const { w: cw, h: ch } = syncCanvasSize(c, ctx);
      ctx.clearRect(0, 0, cw, ch);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(0, 96, 248, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < cw; gx += 28) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ch); ctx.stroke();
      }
      for (let gy = 0; gy < ch; gy += 28) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke();
      }

      draw(ctx, cw, ch, t);
    }
    loop();
  });
}

// Service 1: Bounding Boxes snapping onto moving vehicle & person
function drawBbox(ctx, w, h, t) {
  const groundY = h * 0.78;
  ctx.strokeStyle = 'rgba(0, 24, 80, 0.14)';
  ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

  // Moving car silhouette
  const cx = w * 0.16 + Math.sin(t * 0.9) * 18;
  const cy = h * 0.5;
  ctx.fillStyle = '#001850';
  ctx.beginPath();
  ctx.roundRect(cx, cy + 16, 98, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#0e347a';
  ctx.beginPath();
  ctx.roundRect(cx + 16, cy, 56, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.arc(cx + 22, cy + 44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 76, cy + 44, 10, 0, Math.PI * 2); ctx.fill();

  // Animated snap tightness
  const snap = (Math.sin(t * 1.8) * 0.5 + 0.5);
  const pad = 12 * (1 - snap * 0.75);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.1)';
  ctx.fillRect(cx - pad, cy - pad, 98 + pad * 2, 54 + pad * 2);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(cx - pad, cy - pad, 98 + pad * 2, 54 + pad * 2);
  drawCorners(ctx, cx - pad, cy - pad, 98 + pad * 2, 54 + pad * 2, '#d97706', 11, 2.5);
  drawPill(ctx, `vehicle ${(96 + snap * 3.4).toFixed(1)}%`, cx - pad, cy - pad - 2, '#d97706', '#111827');

  // Person silhouette
  const px = w * 0.7 + Math.cos(t * 0.8) * 14;
  const py = h * 0.4;
  ctx.fillStyle = '#0060f8';
  ctx.beginPath(); ctx.arc(px + 12, py + 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(px + 4, py + 19, 16, 26, 5); ctx.fill();
  ctx.fillStyle = '#001850';
  ctx.fillRect(px + 6, py + 45, 5, 20);
  ctx.fillRect(px + 13, py + 45, 5, 20);

  drawCorners(ctx, px - 4, py - 4, 32, 74, '#0060f8', 9, 2.3);
  drawPill(ctx, 'person 98.9%', px - 22, py - 6, '#0060f8');

  // Scan bar
  const sy = ((t * 48) % h);
  ctx.strokeStyle = 'rgba(0, 96, 248, 0.3)';
  ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
}

// Service 2: Polygons & Segmentation vertex-by-vertex tracing
function drawPolygon(ctx, w, h, t) {
  const cx = w * 0.5;
  const cy = h * 0.54;
  const pts = [
    [cx - 64, cy + 28], [cx - 56, cy - 8], [cx - 28, cy - 36],
    [cx + 18, cy - 36], [cx + 42, cy - 10], [cx + 70, cy - 2],
    [cx + 74, cy + 28], [cx + 44, cy + 36], [cx - 42, cy + 36],
  ];

  // Silhouette under mask
  ctx.fillStyle = 'rgba(0, 24, 80, 0.14)';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();

  const cycle = (t * 1.15) % (pts.length + 3);
  const shown = Math.min(pts.length, Math.floor(cycle) + 1);
  const closed = cycle >= pts.length;

  ctx.beginPath();
  for (let i = 0; i < shown; i++) {
    const [x, y] = pts[i];
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  if (closed) {
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 96, 248, 0.28)';
    ctx.fill();
  }
  ctx.strokeStyle = '#0060f8';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let i = 0; i < shown; i++) {
    const [x, y] = pts[i];
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0060f8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Crosshair tool cursor at current active vertex
  const active = pts[Math.min(shown - 1, pts.length - 1)];
  ctx.strokeStyle = '#001850';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(active[0] - 9, active[1]); ctx.lineTo(active[0] + 9, active[1]);
  ctx.moveTo(active[0], active[1] - 9); ctx.lineTo(active[0], active[1] + 9);
  ctx.stroke();

  drawPill(ctx, closed ? 'mask_closed · 9px' : `vertex ${shown}/${pts.length}`, 14, h - 14, closed ? '#059669' : '#001850');
}

// Service 3: Video Object Tracking with occlusion recovery & timeline
function drawTracking(ctx, w, h, t) {
  const prog = (t * 0.28) % 1;
  const startX = w * 0.12;
  const endX = w * 0.88;
  const x = startX + (endX - startX) * prog;
  const y = h * 0.44 + Math.sin(prog * Math.PI * 2) * 14;

  // Trajectory dashed spline
  ctx.strokeStyle = 'rgba(0, 96, 248, 0.55)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let p = 0; p <= prog; p += 0.03) {
    const tx = startX + (endX - startX) * p;
    const ty = h * 0.44 + Math.sin(p * Math.PI * 2) * 14;
    p === 0 ? ctx.moveTo(tx, ty) : ctx.lineTo(tx, ty);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Occlusion pillar
  const occX = w * 0.47;
  ctx.fillStyle = 'rgba(0, 24, 80, 0.14)';
  ctx.fillRect(occX, h * 0.18, 28, h * 0.54);
  ctx.strokeStyle = 'rgba(0, 24, 80, 0.25)';
  ctx.strokeRect(occX, h * 0.18, 28, h * 0.54);

  const isOcc = x > occX - 6 && x < occX + 34;

  // Target dot
  ctx.fillStyle = isOcc ? '#059669' : '#0060f8';
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();

  drawCorners(ctx, x - 18, y - 18, 36, 36, isOcc ? '#059669' : '#0060f8', 8, 2.2);
  drawPill(ctx, isOcc ? 'ID-07 · OCCLUDED' : 'ID-07 · LOCKED', x - 44, y - 22, isOcc ? '#059669' : '#001850');

  // Mini frame scrubber timeline
  const barY = h - 22;
  ctx.fillStyle = 'rgba(0, 24, 80, 0.12)';
  ctx.beginPath(); ctx.roundRect(18, barY, w - 36, 6, 3); ctx.fill();
  ctx.fillStyle = '#0060f8';
  ctx.beginPath(); ctx.roundRect(18, barY, (w - 36) * prog, 6, 3); ctx.fill();
  ctx.fillStyle = '#001850';
  ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
  ctx.fillText(`FRAME ${String(Math.floor(prog * 120) + 1).padStart(3, '0')}/120`, 18, barY - 6);
}

// Service 4: Image Classification tags + confidence bars
function drawClassification(ctx, w, h, t) {
  const tags = [
    ['NIGHT · IR', 0.98, '#001850'],
    ['CCTV · HIGH', 0.95, '#0060f8'],
    ['RAIN · WET', 0.91, '#0ea5e9'],
    ['PARKING LOT', 0.99, '#059669'],
  ];

  // Mini preview frame on left
  const fw = w * 0.36;
  const fh = h * 0.64;
  const fx = 16;
  const fy = (h - fh) / 2;
  ctx.fillStyle = '#001850';
  ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 10); ctx.fill();
  const scanY = fy + ((t * 50) % fh);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(fx + 6, scanY); ctx.lineTo(fx + fw - 6, scanY); ctx.stroke();

  // Animated bars on right (padded below top-right LIVE badge)
  const rx = fx + fw + 16;
  const maxBar = w - rx - 18;
  tags.forEach(([label, conf, col], idx) => {
    const ry = 50 + idx * 38;
    const pulse = (Math.sin(t * 2.2 - idx * 0.8) * 0.5 + 0.5) * 0.08;
    const fill = Math.min(1, conf - 0.04 + pulse);
    ctx.fillStyle = '#001850';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(label, rx, ry);
    ctx.fillStyle = '#0060f8';
    ctx.fillText(`${Math.round(fill * 100)}%`, rx + maxBar - 26, ry);
    ctx.fillStyle = 'rgba(0, 24, 80, 0.09)';
    ctx.beginPath(); ctx.roundRect(rx, ry + 6, maxBar, 8, 4); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(rx, ry + 6, maxBar * fill, 8, 4); ctx.fill();
  });
}

// Service 5: Label QA & Correction (loose red box snapped tight -> verified teal!)
function drawQA(ctx, w, h, t) {
  const phase = (t * 0.5) % 1; // 0..0.45 error, 0.45..0.65 snapping, 0.65..1 verified
  const fix = phase < 0.4 ? 0 : phase > 0.65 ? 1 : (phase - 0.4) / 0.25;

  const bx = w * 0.34;
  const by = h * 0.34;
  const bw = w * 0.32;
  const bh = h * 0.4;

  // Target object
  ctx.fillStyle = '#001850';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath(); ctx.roundRect(bx + 10, by + 10, bw - 20, bh * 0.34, 4); ctx.fill();

  const pad = (1 - fix) * 20;
  const col = fix > 0.6 ? '#059669' : '#e11d48';
  ctx.fillStyle = fix > 0.6 ? 'rgba(5, 150, 105, 0.12)' : 'rgba(225, 29, 72, 0.1)';
  ctx.fillRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.setLineDash(fix > 0.6 ? [] : [5, 3]);
  ctx.strokeRect(bx - pad, by - pad, bw + pad * 2, bh + pad * 2);
  ctx.setLineDash([]);
  drawCorners(ctx, bx - pad, by - pad, bw + pad * 2, bh + pad * 2, col, 10, 2.6);

  drawPill(
    ctx,
    fix > 0.6 ? 'QA PASSED ✓  TIGHT' : 'FLAGGED · +20px LOOSE',
    bx - pad,
    by - pad - 4,
    col
  );

  // Reviewer reticle sliding across
  if (phase > 0.3 && phase < 0.72) {
    const mx = bx + bw + pad;
    const my = by - pad;
    ctx.strokeStyle = '#0060f8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.stroke();
  }
}

// Service 6: Detection Review human-in-the-loop triage deck
function drawReview(ctx, w, h, t) {
  const cards = [
    ['TRUE ALERT ✓', '#059669', 'person · cam-04'],
    ['FALSE ALARM ✕', '#e11d48', 'shadow · glare'],
    ['MISSED OBJ +', '#d97706', 'distant cyclist'],
  ];
  const active = Math.floor(t * 0.7) % 3;

  cards.forEach(([badge, col, sub], i) => {
    const y = 40 + i * 50;
    const isAct = i === active;
    const offsetX = isAct ? 10 : 0;
    ctx.fillStyle = isAct ? '#ffffff' : 'rgba(255,255,255,0.6)';
    ctx.strokeStyle = isAct ? col : 'rgba(0,24,80,0.12)';
    ctx.lineWidth = isAct ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(18 + offsetX, y, w - 36 - offsetX, 40, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#001850';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText(sub, 30 + offsetX, y + 24);

    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    const bw = ctx.measureText(badge).width + 14;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(w - 28 - bw, y + 10, bw, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(badge, w - 21 - bw, y + 24);
  });
}

// ==================== 3. LIVE ANIMATED OVERLAYS ON GENERATED 3D SAMPLE RENDERS ====================
export function initSampleOverlays() {
  // Toggle Raw vs Annotated
  const grid = document.getElementById('samples-grid');
  document.querySelectorAll('.overlay-toggle button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.overlay-toggle button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (grid) grid.classList.toggle('is-raw', btn.dataset.view === 'raw');
    });
  });

  function observeCanvas(canvas, drawFn) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let t = 0;
    let visible = true;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      }, { threshold: 0.05 });
      io.observe(canvas);
    }
    function tick() {
      requestAnimationFrame(tick);
      if (document.hidden || !visible) return;
      t += 0.03;
      const { w, h } = syncCanvasSize(canvas, ctx);
      ctx.clearRect(0, 0, w, h);
      drawFn(ctx, w, h, t);
    }
    tick();
  }

  // Sample 1: Night IR CCTV Parking (pixel-matched to sample-night-ir.jpg!)
  observeCanvas(document.getElementById('overlay-sample-1'), (ctx, w, h, t) => {
    const sy = ((t * 40) % h);
    const grad = ctx.createLinearGradient(0, sy - 18, 0, sy + 2);
    grad.addColorStop(0, 'rgba(14,165,233,0)');
    grad.addColorStop(1, 'rgba(14,165,233,0.34)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sy - 18, w, 20);

    const pulse = Math.sin(t * 2.5) * 1.5;
    drawCorners(ctx, w * 0.175 - pulse, h * 0.42 - pulse, w * 0.255 + pulse * 2, h * 0.27 + pulse * 2, '#f59e0b', 12, 2.2);
    ctx.strokeStyle = 'rgba(245,158,11,0.45)'; ctx.lineWidth = 1.2;
    ctx.strokeRect(w * 0.175, h * 0.42, w * 0.255, h * 0.27);
    drawPill(ctx, 'vehicle 99.6%', w * 0.175, h * 0.415, '#f59e0b', '#111827');

    drawCorners(ctx, w * 0.562, h * 0.495, w * 0.068, h * 0.18, '#0ea5e9', 9, 2.2);
    drawPill(ctx, 'person 98.9%', w * 0.505, h * 0.488, '#0ea5e9', '#041428');

    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.8;
    ctx.strokeRect(w * 0.676, h * 0.32, w * 0.048, h * 0.135);
    ctx.setLineDash([]);
    drawPill(ctx, 'occluded', w * 0.64, h * 0.31, '#059669', '#ffffff');
  });

  // Sample 2: White-Studio Tracking Diorama (pixel-matched to sample-tracking.jpg!)
  observeCanvas(document.getElementById('overlay-sample-2'), (ctx, w, h, t) => {
    ctx.strokeStyle = 'rgba(0, 96, 248, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -t * 22;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.41);
    ctx.lineTo(w * 0.61, h * 0.62);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 24, 80, 0.58)';
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.31);
    ctx.lineTo(w * 0.54, h * 0.47);
    ctx.stroke();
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

  // Sample 3: Isometric Retail Store Segmentation (pixel-matched to sample-retail.jpg!)
  const polys = [
    { label: 'checkout', color: '#001850', fill: 'rgba(0,24,80,0.22)', labelOffset: [-6, -6], pts: [[0.435,0.72],[0.54,0.625],[0.655,0.69],[0.58,0.82],[0.47,0.85],[0.435,0.78]] },
    { label: 'shopper_1', color: '#0060f8', fill: 'rgba(0,96,248,0.28)', labelOffset: [-58, -4], pts: [[0.382,0.34],[0.408,0.34],[0.412,0.445],[0.382,0.445]] },
    { label: 'shopper_2', color: '#6366f1', fill: 'rgba(99,102,241,0.28)', labelOffset: [-12, 46], pts: [[0.492,0.42],[0.518,0.42],[0.522,0.525],[0.492,0.525]] },
    { label: 'shopper_3', color: '#0ea5e9', fill: 'rgba(14,165,233,0.28)', labelOffset: [-62, 34], pts: [[0.385,0.485],[0.412,0.485],[0.415,0.58],[0.385,0.58]] },
    { label: 'shopper_4', color: '#059669', fill: 'rgba(5,150,105,0.26)', labelOffset: [8, -4], pts: [[0.556,0.365],[0.584,0.365],[0.586,0.46],[0.556,0.46]] },
  ];

  observeCanvas(document.getElementById('overlay-sample-3'), (ctx, w, h, t) => {
    const pulseA = 0.78 + Math.sin(t * 2.4) * 0.22;
    polys.forEach((p, idx) => {
      ctx.save();
      ctx.globalAlpha = idx === 0 ? 0.9 : pulseA;
      ctx.beginPath();
      p.pts.forEach(([px, py], i) => {
        i === 0 ? ctx.moveTo(px * w, py * h) : ctx.lineTo(px * w, py * h);
      });
      ctx.closePath();
      ctx.fillStyle = p.fill;
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.9;
      ctx.stroke();

      p.pts.forEach(([px, py]) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(px * w, py * h, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
      const [ox, oy] = p.labelOffset || [-6, -6];
      drawPill(ctx, p.label, p.pts[0][0] * w + ox, p.pts[0][1] * h + oy, p.color);
    });
  });
}
