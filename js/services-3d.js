import * as THREE from 'https://esm.sh/three@0.170.0';
import { initThemeToggle } from './annotations.js';
import { SERVICES, buildCocoJson, buildYoloTxt } from './services-data.js';

// ==================== SHARED UTILITY: SCROLL PROGRESS ====================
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

// ==================== 1. HERO 3D HOLOGRAPHIC VISION LAYER STACK (THREE.JS) ====================
function initServicesHero3D() {
  const canvas = document.getElementById('svc-hero-3d');
  const shell = document.getElementById('svc-hero-shell');
  const modeText = document.getElementById('svc-3d-mode-text');
  if (!canvas || !shell) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (err) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 11, 0.1, 60);
  camera.position.set(0.25, 0.75, 8.6);
  camera.lookAt(0, -0.05, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(5, 8, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x0ea5e9, 0.9);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  // Subtle floor grid
  let grid = new THREE.GridHelper(16, 18, 0x0060f8, 0xd4e0f5);
  grid.position.y = -2.1;
  scene.add(grid);

  const rebuildGrid = (dark) => {
    scene.remove(grid);
    grid.geometry.dispose();
    grid = new THREE.GridHelper(16, 18, dark ? 0x38bdf8 : 0x0060f8, dark ? 0x1b376b : 0xd4e0f5);
    grid.position.y = -2.1;
    scene.add(grid);
  };
  if (document.documentElement.dataset.theme === 'dark') rebuildGrid(true);
  window.addEventListener('hv-theme-change', (e) => rebuildGrid(Boolean(e.detail?.dark)));

  // Create crisp procedural CanvasTexture for each of the 4 holographic CV planes!
  function makeLayerTexture(title, accentHex, drawContent) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = 'rgba(6, 18, 46, 0.72)';
    ctx.beginPath();
    ctx.roundRect(6, 6, 500, 308, 18);
    ctx.fill();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(6, 6, 500, 308, 18);
    ctx.stroke();

    // Subtle grid
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 40; x < 480; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, 300); ctx.stroke();
    }
    for (let y = 52; y < 300; y += 40) {
      ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(492, y); ctx.stroke();
    }

    // Header pill
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.roundRect(22, 18, 225, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillText(title, 34, 37);

    drawContent(ctx);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const stackGroup = new THREE.Group();
  stackGroup.rotation.y = -0.34;
  stackGroup.rotation.x = 0.18;
  scene.add(stackGroup);

  const layers = [
    {
      zExp: -1.65, zComp: -0.22, color: 0x64748b,
      tex: makeLayerTexture('01 · RAW SENSOR INPUT', '#475569', (ctx) => {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.fillRect(50, 145, 160, 95);
        ctx.fillRect(265, 120, 90, 130);
        ctx.fillRect(390, 155, 70, 80);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px "JetBrains Mono", monospace';
        ctx.fillText('1920x1080 · RGB / IR CCTV FRAME', 22, 286);
      }),
    },
    {
      zExp: -0.55, zComp: -0.07, color: 0x0060f8,
      tex: makeLayerTexture('02 · 2D BBOX & LPR OCR', '#0060f8', (ctx) => {
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
        ctx.strokeRect(50, 135, 165, 105);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(50, 112, 124, 22);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px monospace'; ctx.fillText('SUV · TOYOTA', 56, 127);

        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
        ctx.strokeRect(86, 206, 84, 24);
        ctx.fillStyle = '#10b981'; ctx.fillRect(86, 232, 92, 20);
        ctx.fillStyle = '#ffffff'; ctx.fillText('24-KZT-5', 94, 246);

        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.strokeRect(265, 112, 92, 142);
        ctx.fillStyle = '#0060f8'; ctx.fillRect(265, 90, 112, 22);
        ctx.fillStyle = '#ffffff'; ctx.fillText('PERSON 99.6%', 271, 105);
      }),
    },
    {
      zExp: 0.55, zComp: 0.08, color: 0x0ea5e9,
      tex: makeLayerTexture('03 · MASKS & KEYPOINTS', '#0ea5e9', (ctx) => {
        ctx.fillStyle = 'rgba(14, 165, 233, 0.34)';
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(55, 232); ctx.lineTo(66, 165); ctx.lineTo(110, 138);
        ctx.lineTo(175, 140); ctx.lineTo(208, 175); ctx.lineTo(212, 232);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Mini skeleton
        const pts = [[310,128],[310,152],[288,162],[332,162],[282,195],[338,195],[298,208],[322,208],[294,252],[326,252]];
        const edges = [[0,1],[1,2],[1,3],[2,4],[3,5],[1,6],[1,7],[6,8],[7,9]];
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
        edges.forEach(([a,b]) => { ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke(); });
        pts.forEach(([x,y]) => { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x,y,5,0,Math.PI*2); ctx.fill(); });
      }),
    },
    {
      zExp: 1.65, zComp: 0.24, color: 0x10b981,
      tex: makeLayerTexture('04 · VOXEL51 QA VERIFIED', '#10b981', (ctx) => {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.beginPath(); ctx.roundRect(38, 86, 434, 176, 14); ctx.fill();
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.font = 'bold 28px "Space Grotesk", sans-serif';
        ctx.fillText('99.6% mAP · PASSED ✓', 66, 146);
        ctx.fillStyle = '#e2eeff'; ctx.font = '15px "JetBrains Mono", monospace';
        ctx.fillText('• Ground Truth vs Predictions Audited', 66, 184);
        ctx.fillText('• YOLO .txt · COCO JSON · FiftyOne', 66, 212);
        ctx.fillText('• 0 Loose Boxes · 0 False Positives', 66, 240);
      }),
    },
  ];

  const planeGeo = new THREE.PlaneGeometry(4.5, 2.8);
  const layerMeshes = layers.map((l) => {
    const mat = new THREE.MeshBasicMaterial({ map: l.tex, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.position.z = l.zExp;
    stackGroup.add(mesh);
    return { ...l, mesh };
  });

  // Glowing optical laser scan plane
  const scanBar = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  scanBar.position.z = 1.95;
  stackGroup.add(scanBar);

  // Connecting corner rails
  const railMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  [[-2.25, 1.4], [2.25, 1.4], [-2.25, -1.4], [2.25, -1.4]].forEach(([rx, ry]) => {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(rx, ry, -1.65),
      new THREE.Vector3(rx, ry, 1.65),
    ]);
    stackGroup.add(new THREE.Line(g, railMat));
  });

  let stackMode = 'exploded';
  document.querySelectorAll('[data-stack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-stack]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      stackMode = btn.dataset.stack;
      const labels = {
        exploded: '3D PIPELINE: EXPLODED LAYERS',
        compact: '3D PIPELINE: FUSED PRODUCTION STACK',
        scan: '3D PIPELINE: ACTIVE OPTICAL SCAN',
      };
      if (modeText) modeText.textContent = labels[stackMode] || labels.exploded;
    });
  });

  let isDragging = false, prevX = 0, prevY = 0;
  let targetY = -0.36, targetX = 0.16;
  let curY = -0.36, curX = 0.16;
  let hoverX = 0, hoverY = 0;

  canvas.addEventListener('pointerdown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    hoverX = (e.clientX / window.innerWidth - 0.5) * 0.25;
    hoverY = (e.clientY / window.innerHeight - 0.5) * 0.14;
    if (isDragging) {
      targetY += (e.clientX - prevX) * 0.008;
      targetX = Math.max(-0.45, Math.min(0.65, targetX + (e.clientY - prevY) * 0.006));
      prevX = e.clientX; prevY = e.clientY;
    }
  }, { passive: true });

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 }).observe(shell);
  }

  function resize() {
    renderer.setSize(shell.clientWidth, shell.clientHeight, false);
    camera.aspect = shell.clientWidth / shell.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !visible) return;
    const t = clock.getElapsedTime();

    const wantY = (stackMode === 'scan' ? Math.sin(t * 0.7) * 0.55 : targetY) + hoverX;
    const wantX = targetX + hoverY;
    curY += (wantY - curY) * 0.08;
    curX += (wantX - curX) * 0.08;

    stackGroup.rotation.y = curY;
    stackGroup.rotation.x = curX;
    stackGroup.position.y = Math.sin(t * 1.2) * 0.1;

    layerMeshes.forEach((l, idx) => {
      const targetZ = stackMode === 'compact' ? l.zComp : l.zExp;
      l.mesh.position.z += (targetZ - l.mesh.position.z) * 0.09;
      l.mesh.material.opacity = stackMode === 'scan'
        ? (0.55 + 0.4 * Math.sin(t * 2.5 - idx * 1.1) * 0.5 + 0.2)
        : 0.92;
    });

    scanBar.visible = stackMode !== 'compact';
    scanBar.position.y = Math.sin(t * 2.1) * 1.3;
    scanBar.position.z = stackMode === 'scan' ? Math.cos(t * 1.5) * 1.7 : 1.85;

    renderer.render(scene, camera);
  }
  animate();
}

// ==================== 2. SHARED HIGH-DPI CANVAS ANNOTATION RENDERER ====================
function syncCanvas(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 800;
  const h = canvas.clientHeight || 450;
  const tw = Math.round(w * dpr);
  const th = Math.round(h * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

function drawCornerBrackets(ctx, x, y, bw, bh, color, lw = 2.4) {
  const len = Math.max(7, Math.min(18, Math.min(bw, bh) * 0.26));
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x + bw - len, y); ctx.lineTo(x + bw, y); ctx.lineTo(x + bw, y + len);
  ctx.moveTo(x, y + bh - len); ctx.lineTo(x, y + bh); ctx.lineTo(x + len, y + bh);
  ctx.moveTo(x + bw - len, y + bh); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x + bw, y + bh - len);
  ctx.stroke();
}

function drawTagPill(ctx, text, x, y, bg, wMax, compact = false) {
  const fs = compact ? 9 : 10.5;
  ctx.font = `700 ${fs}px "JetBrains Mono", monospace`;
  const padX = compact ? 5 : 7;
  const ph = compact ? 15 : 19;
  const pw = ctx.measureText(text).width + padX * 2;
  const cx = Math.max(4, Math.min(wMax - pw - 4, x));
  const cy = y - ph - 3 < 4 ? y + 3 : y - ph - 3;

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cx, cy, pw, ph, 5);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, cx + padX, cy + ph - (compact ? 4 : 5.5));
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// Draws BEFORE canvas (only populated for QA mode to show Draft Model Errors!)
export function renderBeforeAnnotations(canvas, svc, compact = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { w, h } = syncCanvas(canvas, ctx);
  ctx.clearRect(0, 0, w, h);
  if (!svc.isQA || !svc.beforeItems) return;

  svc.beforeItems.forEach((err) => {
    const [x1, y1, x2, y2] = err.box;
    const x = (x1 / 100) * w, y = (y1 / 100) * h;
    const bw = ((x2 - x1) / 100) * w, bh = ((y2 - y1) / 100) * h;

    ctx.save();
    ctx.fillStyle = hexToRgba(err.color, 0.14);
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = err.color;
    ctx.lineWidth = compact ? 1.8 : 2.3;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, bw, bh);
    ctx.setLineDash([]);
    drawTagPill(ctx, err.label, x, y, err.color, w, compact);
    ctx.restore();
  });
}

const POSE_EDGES = [
  ['head', 'neck', '#38bdf8'],
  ['neck', 'lSh', '#0ea5e9'], ['neck', 'rSh', '#0ea5e9'],
  ['lSh', 'lEl', '#0060f8'], ['lEl', 'lWr', '#60a5fa'],
  ['rSh', 'rEl', '#6366f1'], ['rEl', 'rWr', '#818cf8'],
  ['lSh', 'lHip', '#10b981'], ['rSh', 'rHip', '#10b981'], ['lHip', 'rHip', '#10b981'],
  ['lHip', 'lKn', '#f59e0b'], ['lKn', 'lAn', '#fbbf24'],
  ['rHip', 'rKn', '#e11d48'], ['rKn', 'rAn', '#fb7185'],
];

// Draws AFTER (Human Vision Labeled) canvas with full support for BBox, LPR OCR Callouts, Polygons, MOT Trails, Pose Skeletons & Active Spotlight!
export function renderAfterAnnotations(canvas, svc, opts = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { w, h } = syncCanvas(canvas, ctx);
  ctx.clearRect(0, 0, w, h);

  const hiddenSet = opts.hiddenClasses || new Set();
  const activeId = opts.activeId || null;
  const compact = Boolean(opts.compact);

  const colorMap = {};
  svc.classes.forEach((c) => { colorMap[c.id] = c.color; });

  svc.items.forEach((item) => {
    if (hiddenSet.has(item.cls)) return;
    const color = colorMap[item.cls] || '#0060f8';
    const isAct = activeId === item.id;
    const dim = activeId && !isAct ? 0.35 : 1;

    ctx.save();
    ctx.globalAlpha = dim;

    // 1) POLYGON SEGMENTATION
    if (svc.renderType === 'polygon' && item.poly) {
      ctx.beginPath();
      item.poly.forEach(([px, py], idx) => {
        const vx = (px / 100) * w, vy = (py / 100) * h;
        idx === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, isAct ? 0.44 : 0.28);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = isAct ? 3.2 : (compact ? 1.8 : 2.3);
      ctx.stroke();

      // Vertices
      if (!compact) {
        item.poly.forEach(([px, py]) => {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc((px / 100) * w, (py / 100) * h, isAct ? 4.5 : 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }

      const [lx, ly] = item.poly[1] || item.poly[0];
      drawTagPill(ctx, item.label, (lx / 100) * w, (ly / 100) * h, color, w, compact);
      ctx.restore();
      return;
    }

    // Standard Box geometry
    const [x1, y1, x2, y2] = item.box;
    const x = (x1 / 100) * w, y = (y1 / 100) * h;
    const bw = ((x2 - x1) / 100) * w, bh = ((y2 - y1) / 100) * h;

    // 2) VIDEO OBJECT TRACKING TRAILS
    if (svc.renderType === 'tracking' && item.trail) {
      ctx.strokeStyle = color;
      ctx.lineWidth = compact ? 2 : 2.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      item.trail.forEach(([tx, ty], i) => {
        const px = (tx / 100) * w, py = (ty / 100) * h;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      // Center lock dot
      const last = item.trail[item.trail.length - 1];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc((last[0] / 100) * w, (last[1] / 100) * h, compact ? 3.5 : 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) KEYPOINTS & SKELETON POSE
    if (svc.renderType === 'pose' && item.joints) {
      // Subtle bounding box
      ctx.strokeStyle = hexToRgba(color, isAct ? 0.9 : 0.45);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, bw, bh);

      POSE_EDGES.forEach(([a, b, edgeCol]) => {
        const pa = item.joints[a], pb = item.joints[b];
        if (!pa || !pb) return;
        ctx.strokeStyle = edgeCol;
        ctx.lineWidth = isAct ? 3.4 : (compact ? 2 : 2.6);
        ctx.beginPath();
        ctx.moveTo((pa[0] / 100) * w, (pa[1] / 100) * h);
        ctx.lineTo((pb[0] / 100) * w, (pb[1] / 100) * h);
        ctx.stroke();
      });

      Object.values(item.joints).forEach(([jx, jy]) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0060f8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc((jx / 100) * w, (jy / 100) * h, compact ? 2.5 : (isAct ? 4.8 : 3.8), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      drawTagPill(ctx, item.label, x, y, '#0060f8', w, compact);
      ctx.restore();
      return;
    }

    // 4) BOUNDING BOX / LPR / QA VERIFIED RENDER
    ctx.fillStyle = hexToRgba(color, isAct ? 0.24 : 0.11);
    ctx.fillRect(x, y, bw, bh);

    ctx.strokeStyle = hexToRgba(color, isAct ? 1 : 0.72);
    ctx.lineWidth = isAct ? 2.6 : (compact ? 1.3 : 1.7);
    ctx.strokeRect(x, y, bw, bh);

    drawCornerBrackets(ctx, x, y, bw, bh, color, isAct ? 3.6 : (compact ? 2 : 2.8));

    // LPR High-Tech OCR Callout HUD (EpochFlux-inspired!)
    if (svc.renderType === 'lpr' && item.ocr && !compact) {
      const cx = (item.callout[0] / 100) * w;
      const cy = (item.callout[1] / 100) * h;
      const cardW = 148, cardH = 44;

      // Glowing leader line from box top-center to OCR HUD card
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + bw / 2, y);
      ctx.lineTo(cx + cardW / 2, cy + cardH);
      ctx.stroke();

      // OCR HUD Card
      ctx.fillStyle = 'rgba(4, 14, 38, 0.92)';
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 9);
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(`ALPR OCR · ${item.conf}%`, cx + 10, cy + 14);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText(item.ocr, cx + 10, cy + 35);
    } else {
      drawTagPill(ctx, item.label, x, y, color, w, compact);
    }

    ctx.restore();
  });
}

// ==================== 3. FLAGSHIP INTERACTIVE BEFORE / AFTER 3D STUDIO ====================
function initInteractiveStudio() {
  const selectorBar = document.getElementById('svc-selector-bar');
  const stage = document.getElementById('ba-stage');
  const imgEl = document.getElementById('ba-img');
  const beforeCanvas = document.getElementById('ba-canvas-before');
  const afterCanvas = document.getElementById('ba-canvas-after');
  const afterLayer = document.getElementById('ba-after-layer');
  const divider = document.getElementById('ba-divider');
  const lensRing = document.getElementById('ba-lens-ring');
  const tagBefore = document.getElementById('ba-tag-before');
  const tagAfter = document.getElementById('ba-tag-after');
  const qaBar = document.getElementById('qa-metrics-bar');
  const classFilterWrap = document.getElementById('class-filter-pills');
  const vpHint = document.getElementById('vp-hint');
  const mouseFollowChk = document.getElementById('mouse-follow-chk');
  const resetBtn = document.getElementById('vp-reset-btn');

  // Inspector elements
  const inspCat = document.getElementById('insp-cat');
  const inspSla = document.getElementById('insp-sla');
  const inspTitle = document.getElementById('insp-title');
  const inspDesc = document.getElementById('insp-desc');
  const inspCount = document.getElementById('insp-count');
  const inspBody = document.getElementById('insp-body');
  const inspFormats = document.getElementById('insp-formats');
  const inspCta = document.getElementById('insp-cta');

  if (!stage || !selectorBar) return;

  const state = {
    category: 'all',
    serviceId: SERVICES[0].id,
    viewMode: 'split', // 'split' | 'lens' | 'tilt'
    inspTab: 'objects', // 'objects' | 'json' | 'yolo'
    splitPct: 50,
    lensX: 50,
    lensY: 50,
    hiddenClasses: new Set(),
    activeItemId: null,
    dragging: false,
  };

  const getActiveService = () => SERVICES.find((s) => s.id === state.serviceId) || SERVICES[0];

  // Apply Split Wipe / X-Ray Lens / 3D Tilt clip & transform
  function updateViewportReveal() {
    stage.classList.remove('mode-split', 'mode-lens', 'mode-tilt');
    stage.classList.add(`mode-${state.viewMode}`);

    if (state.viewMode === 'split') {
      stage.style.transform = '';
      const pct = Math.max(2, Math.min(98, state.splitPct));
      beforeCanvas.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      afterLayer.style.clipPath = `inset(0 0 0 ${pct.toFixed(2)}%)`;
      divider.style.left = `${pct}%`;
      if (vpHint) {
        vpHint.textContent = mouseFollowChk?.checked
          ? 'Move cursor across frame (or drag) to compare Before / After'
          : 'Click & drag slider handle left or right to compare Before / After';
      }
    } else if (state.viewMode === 'lens') {
      stage.style.transform = '';
      const r = window.innerWidth < 640 ? 85 : 125;
      const rect = stage.getBoundingClientRect();
      const px = (state.lensX / 100) * rect.width;
      const py = (state.lensY / 100) * rect.height;
      beforeCanvas.style.clipPath = 'inset(0 100% 0 0)';
      afterLayer.style.clipPath = `circle(${r}px at ${px}px ${py}px)`;
      lensRing.style.left = `${px}px`;
      lensRing.style.top = `${py}px`;
      if (vpHint) vpHint.textContent = 'Move optical AI lens over raw frame to reveal hidden labels';
    } else if (state.viewMode === 'tilt') {
      beforeCanvas.style.clipPath = 'inset(0 100% 0 0)';
      afterLayer.style.clipPath = 'inset(0 0 0 0)';
      if (vpHint) vpHint.textContent = 'Move cursor to tilt 3D glass annotation depth layer';
    }
  }

  function redrawCanvases() {
    const svc = getActiveService();
    const isSmall = (stage.clientWidth || 800) < 520;
    renderBeforeAnnotations(beforeCanvas, svc, isSmall);
    renderAfterAnnotations(afterCanvas, svc, {
      hiddenClasses: state.hiddenClasses,
      activeId: state.activeItemId,
      compact: isSmall,
    });
  }

  function renderSelectorPills() {
    const list = state.category === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.category === state.category);

    selectorBar.innerHTML = '';
    list.forEach((svc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `svc-pill-btn${svc.id === state.serviceId ? ' active' : ''}`;
      btn.innerHTML = `
        <span class="svc-num">${svc.num}</span>
        <span>${svc.shortTitle}</span>
        <span class="svc-tier${svc.tier === 'EXPANDED' ? ' is-plus' : ''}">${svc.tier === 'CORE' ? 'Core' : '+Plus'}</span>
      `;
      btn.addEventListener('click', () => selectService(svc.id));
      selectorBar.appendChild(btn);
    });
  }

  function renderClassFilters() {
    const svc = getActiveService();
    classFilterWrap.innerHTML = '';
    svc.classes.forEach((c) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `cls-chip${state.hiddenClasses.has(c.id) ? ' is-off' : ''}`;
      chip.innerHTML = `<span class="swatch" style="background:${c.color}"></span>${c.label}`;
      chip.addEventListener('click', () => {
        if (state.hiddenClasses.has(c.id)) state.hiddenClasses.delete(c.id);
        else state.hiddenClasses.add(c.id);
        chip.classList.toggle('is-off');
        redrawCanvases();
      });
      classFilterWrap.appendChild(chip);
    });
  }

  function renderInspectorBody() {
    const svc = getActiveService();
    const colorMap = {};
    svc.classes.forEach((c) => { colorMap[c.id] = c.color; });

    if (state.inspTab === 'objects') {
      const list = document.createElement('div');
      list.className = 'obj-list';
      svc.items.forEach((item) => {
        const card = document.createElement('div');
        card.className = `obj-item${state.activeItemId === item.id ? ' is-active' : ''}`;
        card.dataset.itemId = item.id;

        const attrsHtml = Object.entries(item.attrs || {})
          .map(([k, v]) => `<span class="obj-attr-tag">${k}: <b>${v}</b></span>`)
          .join('');

        card.innerHTML = `
          <div class="obj-item-top">
            <span class="obj-title">
              <span class="obj-dot" style="background:${colorMap[item.cls] || '#0060f8'}"></span>
              ${item.label}
            </span>
            <span class="obj-conf">${item.conf}%</span>
          </div>
          <div class="obj-attrs">${attrsHtml}</div>
        `;
        card.addEventListener('mouseenter', () => {
          state.activeItemId = item.id;
          redrawCanvases();
        });
        card.addEventListener('mouseleave', () => {
          state.activeItemId = null;
          redrawCanvases();
        });
        card.addEventListener('click', () => {
          // Ensure the object is visible on the After side!
          const [x1] = item.box;
          if (state.viewMode === 'split' && state.splitPct > x1 - 4) {
            state.splitPct = Math.max(4, x1 - 6);
            updateViewportReveal();
          } else if (state.viewMode === 'lens') {
            state.lensX = (item.box[0] + item.box[2]) / 2;
            state.lensY = (item.box[1] + item.box[3]) / 2;
            updateViewportReveal();
          }
          state.activeItemId = state.activeItemId === item.id ? null : item.id;
          renderInspectorBody();
          redrawCanvases();
        });
        list.appendChild(card);
      });
      inspBody.innerHTML = '';
      inspBody.appendChild(list);
    } else {
      const code = state.inspTab === 'json' ? buildCocoJson(svc) : buildYoloTxt(svc);
      inspBody.innerHTML = `
        <div class="code-panel">
          <button type="button" class="code-copy-btn" id="copy-code-btn">Copy</button>
          <pre class="code-pre"></pre>
        </div>
      `;
      inspBody.querySelector('.code-pre').textContent = code;
      inspBody.querySelector('#copy-code-btn').addEventListener('click', (e) => {
        navigator.clipboard?.writeText(code).catch(() => {});
        e.target.textContent = 'Copied ✓';
        setTimeout(() => { e.target.textContent = 'Copy'; }, 1400);
      });
    }
  }

  function selectService(id) {
    state.serviceId = id;
    state.hiddenClasses.clear();
    state.activeItemId = null;
    const svc = getActiveService();

    // Update image + corner tags
    imgEl.src = svc.image;
    imgEl.alt = `${svc.title} — ${svc.tagline}`;
    tagBefore.textContent = svc.beforeLabel;
    tagAfter.textContent = svc.afterLabel;
    tagBefore.classList.toggle('is-qa-before', Boolean(svc.isQA));
    tagAfter.classList.toggle('is-qa-after', Boolean(svc.isQA));
    qaBar.classList.toggle('is-visible', Boolean(svc.isQA));

    // Update inspector metadata
    inspCat.textContent = `${svc.categoryLabel} · #${svc.num}`;
    inspSla.textContent = svc.sla;
    inspTitle.textContent = svc.title;
    inspDesc.textContent = svc.description;
    inspCount.textContent = String(svc.items.length);
    inspFormats.innerHTML = svc.formats.map((f) => `<span class="fmt-pill">${f}</span>`).join('');
    if (inspCta) {
      inspCta.href = `index.html#contact`;
    }

    renderSelectorPills();
    renderClassFilters();
    renderInspectorBody();
    updateViewportReveal();
    redrawCanvases();
  }

  // Category tab clicks (Studio)
  document.querySelectorAll('#studio-cat-tabs .cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#studio-cat-tabs .cat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.category = tab.dataset.cat;
      const matching = state.category === 'all'
        ? SERVICES
        : SERVICES.filter((s) => s.category === state.category);
      if (matching.length && !matching.some((s) => s.id === state.serviceId)) {
        selectService(matching[0].id);
      } else {
        renderSelectorPills();
      }
    });
  });

  // View Mode buttons (Split Wipe / X-Ray Lens / 3D Layer Tilt)
  document.querySelectorAll('.vp-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.vp-mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.viewMode = btn.dataset.vmode;
      updateViewportReveal();
    });
  });

  // Inspector Tabs (Objects / COCO JSON / YOLO)
  document.querySelectorAll('.insp-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.insp-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.inspTab = btn.dataset.itab;
      renderInspectorBody();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.splitPct = 50;
      state.lensX = 50;
      state.lensY = 50;
      stage.style.transform = '';
      updateViewportReveal();
    });
  }

  // Smooth Mouse & Touch Interaction on Stage
  function handlePointer(clientX, clientY, isDragOrHover) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    if (state.viewMode === 'split') {
      if (state.dragging || (isDragOrHover && mouseFollowChk?.checked)) {
        state.splitPct = relX * 100;
        updateViewportReveal();
      }
    } else if (state.viewMode === 'lens') {
      state.lensX = relX * 100;
      state.lensY = relY * 100;
      updateViewportReveal();
    } else if (state.viewMode === 'tilt') {
      const rx = (0.5 - relY) * 14;
      const ry = (relX - 0.5) * 18;
      stage.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.02)`;
    }
  }

  stage.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    stage.setPointerCapture?.(e.pointerId);
    handlePointer(e.clientX, e.clientY, true);
  });
  stage.addEventListener('pointermove', (e) => {
    handlePointer(e.clientX, e.clientY, true);
  });
  window.addEventListener('pointerup', () => { state.dragging = false; });
  stage.addEventListener('pointerleave', () => {
    if (state.viewMode === 'tilt') stage.style.transform = '';
  });

  imgEl.addEventListener('load', () => {
    redrawCanvases();
    updateViewportReveal();
  });
  window.addEventListener('resize', () => {
    redrawCanvases();
    updateViewportReveal();
  });

  // Expose launcher for catalog cards
  window.__hvLaunchService = (id) => {
    state.category = 'all';
    document.querySelectorAll('#studio-cat-tabs .cat-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.cat === 'all');
    });
    selectService(id);
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Boot initial service
  selectService(SERVICES[0].id);
}

// ==================== 4. ALL 10 CATEGORIZED SERVICES INTERACTIVE MINI BEFORE/AFTER CARDS ====================
function initCatalogGrid() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;

  const miniTasks = [];

  SERVICES.forEach((svc) => {
    const card = document.createElement('article');
    card.className = 'svc-card';
    card.dataset.cat = svc.category;

    card.innerHTML = `
      <div class="mini-ba" data-mini-id="${svc.id}" aria-label="Hover or drag to compare Before and After for ${svc.title}">
        <img src="${svc.image}" alt="${svc.title}" loading="lazy">
        <canvas class="mini-before-canvas"></canvas>
        <div class="mini-after-wrap" style="clip-path: inset(0 0 0 50%);">
          <canvas class="mini-after-canvas"></canvas>
        </div>
        <div class="mini-divider" style="left: 50%;"></div>
        <span class="mini-top-tag">${svc.num} · ${svc.tagline}</span>
        <span class="mini-badge-l">${svc.isQA ? 'DRAFT ERRORS' : 'RAW'}</span>
        <span class="mini-badge-r">${svc.isQA ? 'FIFTYONE QA' : 'LABELED'}</span>
      </div>
      <div class="svc-card-body">
        <div class="svc-card-meta">
          <span class="svc-card-cat">${svc.categoryLabel}</span>
          <span class="svc-card-tier${svc.tier === 'EXPANDED' ? ' is-expanded' : ''}">${svc.tier === 'CORE' ? 'Core Service' : 'Expanded Capability'}</span>
        </div>
        <h3>${svc.title}</h3>
        <p>${svc.description}</p>
        <div class="svc-card-highlights">
          ${svc.highlights.map((h) => `<span class="svc-hl">${h}</span>`).join('')}
        </div>
        <div class="svc-card-actions">
          <span class="svc-card-acc">✓ ${svc.sla}</span>
          <button type="button" class="launch-studio-btn" data-launch="${svc.id}">Inspect in Studio ↑</button>
        </div>
      </div>
    `;

    grid.appendChild(card);

    const miniStage = card.querySelector('.mini-ba');
    const cBefore = card.querySelector('.mini-before-canvas');
    const cAfter = card.querySelector('.mini-after-canvas');
    const afterWrap = card.querySelector('.mini-after-wrap');
    const divEl = card.querySelector('.mini-divider');
    const img = card.querySelector('img');

    const drawMini = () => {
      renderBeforeAnnotations(cBefore, svc, true);
      renderAfterAnnotations(cAfter, svc, { compact: true });
    };

    const setSplit = (pct) => {
      const clamped = Math.max(4, Math.min(96, pct));
      cBefore.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
      afterWrap.style.clipPath = `inset(0 0 0 ${clamped.toFixed(2)}%)`;
      divEl.style.left = `${clamped}%`;
    };
    setSplit(50);

    miniStage.addEventListener('pointermove', (e) => {
      const rect = miniStage.getBoundingClientRect();
      if (!rect.width) return;
      setSplit(((e.clientX - rect.left) / rect.width) * 100);
    });
    miniStage.addEventListener('pointerdown', (e) => {
      const rect = miniStage.getBoundingClientRect();
      if (!rect.width) return;
      setSplit(((e.clientX - rect.left) / rect.width) * 100);
    });

    img.addEventListener('load', drawMini);
    miniTasks.push(drawMini);

    card.querySelector('[data-launch]').addEventListener('click', () => {
      window.__hvLaunchService?.(svc.id);
    });
  });

  // Draw all mini canvases cleanly once layout settles & on resize
  requestAnimationFrame(() => miniTasks.forEach((fn) => fn()));
  window.addEventListener('resize', () => miniTasks.forEach((fn) => fn()));

  // Catalog Category Filtering
  document.querySelectorAll('#catalog-cat-tabs .cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#catalog-cat-tabs .cat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.cat;
      grid.querySelectorAll('.svc-card').forEach((card) => {
        card.classList.toggle('is-hidden', cat !== 'all' && card.dataset.cat !== cat);
      });
      requestAnimationFrame(() => miniTasks.forEach((fn) => fn()));
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const safe = (fn) => { try { fn(); } catch (e) { console.error('[HumanVision Services]', e); } };
  safe(initThemeToggle);
  safe(initScrollProgress);
  safe(initServicesHero3D);
  safe(initInteractiveStudio);
  safe(initCatalogGrid);
});
