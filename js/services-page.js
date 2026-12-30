import { initThemeToggle } from './annotations.js';
import { SERVICES, buildCocoJson, buildYoloTxt } from './services-data.js';

// Authentic Voxel51 FiftyOne Evaluation Patches data
const VOXEL51_PATCHES = [
  {
    id: 'p1', type: 'tp', badge: 'FIXED · TP', iou: 'IoU 0.61 → 0.98',
    img: 'assets/services/patches/patch_01_van_fixed.jpg',
    title: 'delivery_van (was car)',
    note: 'Relabeled wrong class & tightened loose model box',
  },
  {
    id: 'p2', type: 'tp', badge: 'TIGHTENED · TP', iou: 'IoU 0.72 → 0.98',
    img: 'assets/services/patches/patch_02_person_tight.jpg',
    title: 'person · margin fixed',
    note: 'Removed background padding from draft bounding box',
  },
  {
    id: 'p3', type: 'fp', badge: 'FALSE POSITIVE', iou: 'FP · REMOVED',
    img: 'assets/services/patches/patch_03_fp_sign.jpg',
    title: 'sign flagged as vehicle',
    note: 'Low-confidence false alarm purged during QA pass',
  },
  {
    id: 'p4', type: 'fn', badge: 'MISSED · FN', iou: 'FN · RECOVERED',
    img: 'assets/services/patches/patch_04_fn_cyclist.jpg',
    title: 'cyclist · occluded',
    note: 'Missed by model; recovered by human reviewer',
  },
  {
    id: 'p5', type: 'tp', badge: 'VERIFIED · TP', iou: 'IoU 0.96',
    img: 'assets/services/patches/patch_05_tp_sedan.jpg',
    title: 'sedan · ground truth',
    note: 'Tight pixel alignment verified against GT',
  },
  {
    id: 'p6', type: 'tp', badge: 'VERIFIED · TP', iou: 'IoU 0.98',
    img: 'assets/services/patches/patch_06_tp_suv.jpg',
    title: 'suv · ground truth',
    note: 'Confirmed class, orientation & clean box corners',
  },
];

// Detailed company deliverables per service
const SERVICE_BULLETS = {
  'image-annotation': [
    'Pixel-tight 2D bounding boxes for vehicles, people, cyclists, and signage',
    'Consistent handling of distant, crowded, and partially occluded targets',
    'Three-stage verification (Annotator → Reviewer → Voxel51 QA)',
    'Delivered ready to train in YOLO .txt, COCO JSON, or Pascal VOC',
  ],
  'vehicle-classification': [
    'Vehicle body classes: car, sedan, SUV, pickup, box truck, city bus, motorcycle',
    'Make and model tagging (Toyota, Ford, Honda, Chrysler, Isuzu, etc.)',
    'Exterior color, orientation, and lane metadata linked to each bounding box',
    'Built for toll gantries, highway analytics, and smart-city traffic models',
  ],
  'object-attributes': [
    'Upper clothing categories (jacket, coat, hoodie, shirt) with garment color',
    'Lower clothing classification (jeans, trousers, shorts, skirt) and footwear',
    'Accessories: handbags, backpacks, beanies, caps, sunglasses, and gloves',
    'Structured nested JSON schemas for retail and security video analytics',
  ],
  'face-annotation': [
    'Head pose classification across front, left profile, right profile, and top/rear views',
    'Masked vs unmasked face detection including mask-coverage regions',
    'Explicit tagging of blurry, motion-blurred, occluded, and low-resolution faces',
    'Optimized for access control, low-light security cameras, and biometric robustness',
  ],
  'lpr-annotation': [
    'Razor-tight bounding boxes around front, rear, and oblique license plates',
    'Character-by-character OCR plate transcription verified by human reviewers',
    'Vehicle-to-plate parent linkage with region, plate color, and legibility flags',
    'Handles multi-line motorcycle plates, glare, blur, and international formats',
  ],
  'qa-evaluation': [
    'Post-annotation dataset auditing using Voxel51 (FiftyOne) patch views',
    'Evaluation of new CV model predictions directly against verified ground truth',
    'Systematic triage of False Positives, False Negatives, loose boxes, and class swaps',
    'Batch-level Precision, Recall, IoU, and mAP error reports before training',
  ],
  'video-tracking': [
    'Persistent Track IDs maintained across continuous CCTV and traffic video frames',
    'Identity preservation through temporary occlusions, crossings, and motion blur',
    'Trajectory paths and temporal entry/exit events exported in MOT & CVAT formats',
    'Supports high-density crowds, parking lots, and highway surveillance streams',
  ],
  'segmentation': [
    'Sub-pixel polygon vertices for irregular objects where bounding boxes leak noise',
    'Both instance masks (vehicles, pedestrians, cyclists) and semantic zones (road, sidewalk)',
    'Clean non-overlapping boundaries verified for autonomous driving and retail shelves',
    'Delivered in COCO Polygons, YOLO-Seg, and indexed PNG mask formats',
  ],
  'keypoints-pose': [
    '14/17-point COCO anatomical body skeletons (head, shoulders, elbows, wrists, hips, knees, ankles)',
    'Per-joint visibility and occlusion flags for accurate pose-estimation training',
    'Action-state tagging for fall detection, ergonomics, retail behavior, and sports AI',
    'Exported cleanly in COCO Keypoints JSON and YOLO-Pose schemas',
  ],
  'ppe-safety': [
    'Hard hats, high-visibility reflective vests, safety glasses, and work gloves',
    'Explicit compliant vs missing-PPE violation tagging for industrial alerts',
    'Restricted-zone intrusion and forklift proximity annotation on factory floors',
    'High-precision recall tuned to minimize false safety alarms in warehouses',
  ],
};

// Reorder cleanly so the 6 user core services appear first, followed by Video Tracking + 3 expanded services
const ORDERED_IDS = [
  'image-annotation',
  'vehicle-classification',
  'object-attributes',
  'face-annotation',
  'lpr-annotation',
  'qa-evaluation',
  'video-tracking',
  'segmentation',
  'keypoints-pose',
  'ppe-safety',
];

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

// ==================== HIGH-DPI CANVAS ANNOTATION RENDERER ====================
function syncCanvas(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 720;
  const h = canvas.clientHeight || 405;
  const tw = Math.round(w * dpr);
  const th = Math.round(h * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function drawCornerBrackets(ctx, x, y, bw, bh, color, lw = 2.4) {
  const len = Math.max(7, Math.min(16, Math.min(bw, bh) * 0.25));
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
  const ph = compact ? 15 : 18;
  const pw = ctx.measureText(text).width + padX * 2;
  const cx = Math.max(4, Math.min(wMax - pw - 4, x));
  const cy = y - ph - 3 < 4 ? y + 3 : y - ph - 3;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cx, cy, pw, ph, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, cx + padX, cy + ph - (compact ? 4 : 5));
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

function drawServiceOverlay(canvas, svc) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { w, h } = syncCanvas(canvas, ctx);
  ctx.clearRect(0, 0, w, h);

  const compact = w < 460;
  const colorMap = {};
  svc.classes.forEach((c) => { colorMap[c.id] = c.color; });

  svc.items.forEach((item) => {
    const color = colorMap[item.cls] || '#0060f8';

    if (svc.renderType === 'polygon' && item.poly) {
      ctx.beginPath();
      item.poly.forEach(([px, py], i) => {
        const vx = (px / 100) * w, vy = (py / 100) * h;
        i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fillStyle = hexToRgba(color, 0.28);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = compact ? 1.6 : 2.2;
      ctx.stroke();
      const [lx, ly] = item.poly[1] || item.poly[0];
      drawTagPill(ctx, item.label, (lx / 100) * w, (ly / 100) * h, color, w, compact);
      return;
    }

    const [x1, y1, x2, y2] = item.box;
    const x = (x1 / 100) * w, y = (y1 / 100) * h;
    const bw = ((x2 - x1) / 100) * w, bh = ((y2 - y1) / 100) * h;

    if (svc.renderType === 'pose' && item.joints) {
      ctx.strokeStyle = hexToRgba(color, 0.45);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y, bw, bh);
      POSE_EDGES.forEach(([a, b, col]) => {
        const pa = item.joints[a], pb = item.joints[b];
        if (!pa || !pb) return;
        ctx.strokeStyle = col;
        ctx.lineWidth = compact ? 2 : 2.6;
        ctx.beginPath();
        ctx.moveTo((pa[0] / 100) * w, (pa[1] / 100) * h);
        ctx.lineTo((pb[0] / 100) * w, (pb[1] / 100) * h);
        ctx.stroke();
      });
      Object.values(item.joints).forEach(([jx, jy]) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0060f8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc((jx / 100) * w, (jy / 100) * h, compact ? 2.5 : 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      drawTagPill(ctx, item.label, x, y, '#0060f8', w, compact);
      return;
    }

    ctx.fillStyle = hexToRgba(color, 0.12);
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = hexToRgba(color, 0.72);
    ctx.lineWidth = compact ? 1.2 : 1.6;
    ctx.strokeRect(x, y, bw, bh);
    drawCornerBrackets(ctx, x, y, bw, bh, color, compact ? 2 : 2.6);
    drawTagPill(ctx, item.label, x, y, color, w, compact);
  });
}

// ==================== BUILD SIDE-BY-SIDE EDITORIAL SERVICE ROWS ====================
function buildVisualBlock(svc) {
  // 1) VOXEL51 / FIFTYONE EVALUATION PATCHES UI
  if (svc.id === 'qa-evaluation') {
    const patchesHtml = VOXEL51_PATCHES.map((p) => `
      <div class="v51-patch" data-ptype="${p.type}">
        <div class="v51-patch-img">
          <img src="${p.img}" alt="${p.title}" loading="lazy">
          <span class="v51-badge ${p.type}">${p.badge}</span>
          <span class="v51-iou">${p.iou}</span>
        </div>
        <div class="v51-patch-meta">
          <strong>${p.title}</strong>
          <span>${p.note}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="v51-board">
        <div class="v51-topbar">
          <span class="v51-title"><span class="v51-dot"></span>VOXEL51 FIFTYONE · EVALUATION PATCHES</span>
          <div class="v51-filters" role="group" aria-label="Filter QA patches">
            <button type="button" class="v51-filter-btn active" data-vfilter="all">All (6)</button>
            <button type="button" class="v51-filter-btn" data-vfilter="tp">TP (4)</button>
            <button type="button" class="v51-filter-btn" data-vfilter="fp">FP (1)</button>
            <button type="button" class="v51-filter-btn" data-vfilter="fn">FN (1)</button>
          </div>
        </div>
        <div class="v51-grid">${patchesHtml}</div>
        <div class="v51-metrics">
          <div class="v51-metric"><span>Draft Model mAP</span><strong class="warn">71.4%</strong></div>
          <div class="v51-metric"><span>Post-QA Verified mAP</span><strong>99.6%</strong></div>
          <div class="v51-metric"><span>Mean IoU Improvement</span><strong>+22.8%</strong></div>
        </div>
      </div>
    `;
  }

  // 2) LPR ANIMATED SCAN + ZOOMED OCR LOOP (Animated WebP)
  if (svc.id === 'lpr-annotation') {
    return `
      <div class="media-frame">
        <img src="assets/services/lpr-scan-loop.webp" alt="Animated ALPR license plate bounding box and OCR readout" loading="lazy">
        <span class="media-live-tag"><span class="dot"></span>ALPR OCR LOOP · 24-KZT-5 &amp; MZ-TL-78</span>
      </div>
    `;
  }

  // 3) REAL LOOPING LABELED TRACKING VIDEO (YOLO + ByteTrack MP4)
  if (svc.id === 'video-tracking') {
    return `
      <div class="media-frame">
        <video autoplay muted loop playsinline preload="metadata" poster="assets/services/08-video-tracking.jpg">
          <source src="assets/services/video-tracking-loop.mp4" type="video/mp4">
        </video>
        <span class="media-live-tag"><span class="dot"></span>MULTI-OBJECT TRACKING · PERSISTENT IDs</span>
      </div>
    `;
  }

  // 4) DEFAULT SILENT MOUSE-HOVER BEFORE / AFTER WIPE (Zero buttons/checkboxes!)
  return `
    <div class="wipe-frame" data-wipe-id="${svc.id}" aria-label="Move cursor across ${svc.title} sample to compare raw and labeled output">
      <img src="${svc.image}" alt="${svc.title} labeled example" loading="lazy">
      <div class="wipe-after-wrap" style="clip-path: inset(0 0 0 42%);">
        <canvas class="wipe-canvas"></canvas>
      </div>
      <div class="wipe-line" style="left: 42%;">
        <div class="wipe-knob" aria-hidden="true">◀▶</div>
      </div>
      <span class="wipe-pill raw">RAW</span>
      <span class="wipe-pill labeled">LABELED</span>
    </div>
  `;
}

function initServicesPage() {
  const container = document.getElementById('svc-rows');
  if (!container) return;

  const ordered = ORDERED_IDS
    .map((id) => SERVICES.find((s) => s.id === id))
    .filter(Boolean);

  const redrawCallbacks = [];

  ordered.forEach((svc, idx) => {
    const row = document.createElement('article');
    row.id = `svc-${svc.id}`;
    row.className = `svc-row${idx % 2 === 1 ? ' is-reversed' : ''}`;
    row.dataset.cat = svc.category;

    const bullets = SERVICE_BULLETS[svc.id] || svc.highlights;
    const colorMap = {};
    svc.classes.forEach((c) => { colorMap[c.id] = c.color; });

    const sampleChips = svc.items.slice(0, 5).map((item) => `
      <span class="sample-obj-chip">
        <span class="sw" style="background:${colorMap[item.cls] || '#0060f8'}"></span>
        ${item.label}
      </span>
    `).join('');

    row.innerHTML = `
      <div class="svc-visual-col">
        ${buildVisualBlock(svc)}
        ${svc.id !== 'qa-evaluation' ? `<div class="sample-tags-bar">${sampleChips}</div>` : ''}
      </div>

      <div class="svc-info-col">
        <div class="svc-top-meta">
          <span class="svc-cat-pill">${String(idx + 1).padStart(2, '0')} · ${svc.categoryLabel}</span>
          <span class="svc-sla-pill">✓ ${svc.sla}</span>
        </div>
        <h2>${svc.title}</h2>
        <p class="svc-desc">${svc.description}</p>

        <ul class="svc-checklist">
          ${bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>

        <div class="svc-formats-row">
          <span class="svc-fmt-label">Formats:</span>
          ${svc.formats.map((f) => `<span class="fmt-pill">${f}</span>`).join('')}
        </div>

        <div class="svc-actions">
          <a href="index.html#contact" class="btn">Request Pilot →</a>
          <button type="button" class="schema-toggle-btn" aria-expanded="false">Sample JSON / YOLO ▾</button>
        </div>

        <div class="schema-drawer">
          <div class="schema-drawer-bar">
            <div class="schema-fmt-tabs">
              <button type="button" class="schema-fmt-btn active" data-fmt="json">COCO JSON</button>
              <button type="button" class="schema-fmt-btn" data-fmt="yolo">YOLO .txt</button>
            </div>
            <button type="button" class="schema-copy-btn">Copy</button>
          </div>
          <pre class="schema-pre"></pre>
        </div>
      </div>
    `;

    container.appendChild(row);

    // Wire silent default mouse-hover wipe
    const wipeFrame = row.querySelector('.wipe-frame');
    if (wipeFrame) {
      const img = wipeFrame.querySelector('img');
      const canvas = wipeFrame.querySelector('.wipe-canvas');
      const afterWrap = wipeFrame.querySelector('.wipe-after-wrap');
      const line = wipeFrame.querySelector('.wipe-line');

      const setSplit = (pct) => {
        const clamped = Math.max(3, Math.min(97, pct));
        afterWrap.style.clipPath = `inset(0 0 0 ${clamped.toFixed(2)}%)`;
        line.style.left = `${clamped.toFixed(2)}%`;
      };

      const onMove = (e) => {
        const rect = wipeFrame.getBoundingClientRect();
        if (!rect.width) return;
        setSplit(((e.clientX - rect.left) / rect.width) * 100);
      };

      wipeFrame.addEventListener('pointermove', onMove);
      wipeFrame.addEventListener('pointerdown', onMove);

      const redraw = () => drawServiceOverlay(canvas, svc);
      img.addEventListener('load', redraw);
      redrawCallbacks.push(redraw);
    }

    // Wire Voxel51 patch filters
    const v51Board = row.querySelector('.v51-board');
    if (v51Board) {
      v51Board.querySelectorAll('.v51-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          v51Board.querySelectorAll('.v51-filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const mode = btn.dataset.vfilter;
          v51Board.querySelectorAll('.v51-patch').forEach((patch) => {
            patch.classList.toggle('is-hidden', mode !== 'all' && patch.dataset.ptype !== mode);
          });
        });
      });
    }

    // Wire collapsible Sample JSON / YOLO drawer
    const toggleBtn = row.querySelector('.schema-toggle-btn');
    const drawer = row.querySelector('.schema-drawer');
    const pre = row.querySelector('.schema-pre');
    const copyBtn = row.querySelector('.schema-copy-btn');
    let curFmt = 'json';

    const syncCode = () => {
      pre.textContent = curFmt === 'json' ? buildCocoJson(svc) : buildYoloTxt(svc);
    };

    toggleBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.textContent = open ? 'Hide Sample Output ▴' : 'Sample JSON / YOLO ▾';
      if (open) syncCode();
    });

    row.querySelectorAll('.schema-fmt-btn').forEach((fbtn) => {
      fbtn.addEventListener('click', () => {
        row.querySelectorAll('.schema-fmt-btn').forEach((b) => b.classList.remove('active'));
        fbtn.classList.add('active');
        curFmt = fbtn.dataset.fmt;
        syncCode();
      });
    });

    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(pre.textContent || '').catch(() => {});
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
    });
  });

  // Initial & resize canvas renders
  requestAnimationFrame(() => redrawCallbacks.forEach((fn) => fn()));
  window.addEventListener('resize', () => redrawCallbacks.forEach((fn) => fn()));

  // Category filter tabs
  document.querySelectorAll('#cat-tabs .cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#cat-tabs .cat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.cat;
      container.querySelectorAll('.svc-row').forEach((row) => {
        row.classList.toggle('is-hidden', cat !== 'all' && row.dataset.cat !== cat);
      });
      requestAnimationFrame(() => redrawCallbacks.forEach((fn) => fn()));
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  try { initThemeToggle(); } catch (e) {}
  try { initScrollProgress(); } catch (e) {}
  try { initServicesPage(); } catch (e) { console.error(e); }
});
