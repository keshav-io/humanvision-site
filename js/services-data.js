// ==================== HUMAN VISION AI — VERIFIED SERVICES & PIXEL-EXACT ANNOTATIONS ====================
// All coordinates are normalized percentages (0..100) verified against 16:9 high-resolution imagery.

export const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'detection', label: 'Core Detection' },
  { id: 'mobility', label: 'Mobility & LPR' },
  { id: 'people', label: 'People & Safety' },
  { id: 'qa', label: 'QA & Evaluation' },
];

export const SERVICES = [
  {
    id: 'image-annotation',
    num: '01',
    tier: 'CORE',
    category: 'detection',
    categoryLabel: 'Core Detection',
    title: 'Image Annotation',
    shortTitle: 'Image Annotation',
    tagline: '2D Object Detection · Bounding Boxes',
    sla: '99.6% IoU SLA',
    image: 'assets/services/01-image-annotation.jpg',
    beforeLabel: 'BEFORE · RAW CCTV FRAME',
    afterLabel: 'AFTER · 2D BOUNDING BOXES',
    description:
      'We label raw images with precise bounding boxes, verify every annotation for accuracy, and deliver structured datasets in YOLO and JSON — giving your machine learning models clean, reliable data for automated object detection.',
    highlights: ['Tight 2D Bounding Boxes', 'Multi-Class Traffic & CCTV', 'Occlusion Handling', 'YOLO & COCO JSON'],
    formats: ['YOLO .txt', 'COCO JSON', 'Pascal VOC', 'CSV'],
    renderType: 'bbox',
    classes: [
      { id: 'vehicle', label: 'Vehicle', color: '#f59e0b' },
      { id: 'delivery_van', label: 'Delivery Van', color: '#0ea5e9' },
      { id: 'person', label: 'Person', color: '#0060f8' },
      { id: 'cyclist', label: 'Cyclist', color: '#10b981' },
      { id: 'traffic_light', label: 'Traffic Light', color: '#e11d48' },
    ],
    items: [
      { id: 'van_01', cls: 'delivery_van', label: 'delivery_van', conf: 99.7, box: [22.8, 22.3, 33.7, 39.2], attrs: { Type: 'Delivery Van', Lane: 'Inbound', Occlusion: 'None' } },
      { id: 'suv_02', cls: 'vehicle', label: 'vehicle · SUV', conf: 99.6, box: [44.8, 33.2, 59.1, 51.3], attrs: { Type: 'SUV', Color: 'Cobalt Blue', State: 'Moving' } },
      { id: 'sedan_03', cls: 'vehicle', label: 'vehicle · Sedan', conf: 99.5, box: [34.0, 40.9, 47.9, 59.4], attrs: { Type: 'Sedan', Color: 'Silver', State: 'Stopping' } },
      { id: 'cyc_04', cls: 'cyclist', label: 'cyclist', conf: 99.2, box: [28.1, 51.4, 32.6, 69.2], attrs: { Helmet: 'Yes', Lane: 'Bike Lane' } },
      { id: 'ped_05', cls: 'person', label: 'person', conf: 99.4, box: [50.6, 63.9, 54.8, 83.2], attrs: { Zone: 'Crosswalk', Direction: 'Northbound' } },
      { id: 'ped_06', cls: 'person', label: 'person', conf: 99.1, box: [63.9, 54.1, 67.6, 70.3], attrs: { Zone: 'Crosswalk', Pose: 'Walking' } },
      { id: 'ped_07', cls: 'person', label: 'person', conf: 98.9, box: [73.9, 48.2, 77.9, 62.6], attrs: { Zone: 'Crosswalk', Pose: 'Walking' } },
      { id: 'ped_08', cls: 'person', label: 'person', conf: 98.8, box: [80.1, 46.9, 83.3, 60.8], attrs: { Zone: 'Crosswalk', Pose: 'Walking' } },
      { id: 'sig_09', cls: 'traffic_light', label: 'traffic_light', conf: 99.3, box: [57.2, 2.2, 59.9, 13.7], attrs: { Mount: 'Gantry', State: 'Red' } },
      { id: 'sig_10', cls: 'traffic_light', label: 'ped_signal', conf: 98.5, box: [91.2, 24.9, 93.3, 28.8], attrs: { Type: 'Pedestrian', State: 'Stop' } },
    ],
  },

  {
    id: 'vehicle-classification',
    num: '02',
    tier: 'CORE',
    category: 'mobility',
    categoryLabel: 'Mobility & LPR',
    title: 'Vehicle Classification',
    shortTitle: 'Vehicle Classification',
    tagline: 'Type · Make · Model · Color',
    sla: '99.5% Class Acc',
    image: 'assets/services/02-vehicle-classification.jpg',
    beforeLabel: 'BEFORE · RAW HIGHWAY FEED',
    afterLabel: 'AFTER · MAKE, TYPE & COLOR',
    description:
      'Fine-grained vehicle annotation labeling vehicle types (car, SUV, truck, bus, bike), makes (Toyota, Ford, Honda, Chrysler, Isuzu), and body colors with crisp bounding boxes to train traffic intelligence and tolling models.',
    highlights: ['Car / SUV / Truck / Bus / Bike', 'Make & Model Tagging', 'Body Color Attributes', 'Multi-Lane Gantry Ready'],
    formats: ['COCO JSON', 'YOLO .txt', 'CSV Metadata', 'CVAT XML'],
    renderType: 'bbox',
    classes: [
      { id: 'sedan', label: 'Sedan', color: '#0060f8' },
      { id: 'suv', label: 'SUV / MPV', color: '#6366f1' },
      { id: 'pickup', label: 'Pickup', color: '#e11d48' },
      { id: 'truck', label: 'Truck', color: '#0ea5e9' },
      { id: 'bus', label: 'Bus', color: '#d97706' },
      { id: 'bike', label: 'Motorcycle', color: '#10b981' },
    ],
    items: [
      { id: 'veh_01', cls: 'sedan', label: 'Sedan · Toyota · Silver', conf: 99.8, box: [10.5, 61.3, 25.3, 78.6], attrs: { Type: 'Car / Sedan', Make: 'Toyota', Color: 'Silver', Lane: 'Lane 1' } },
      { id: 'veh_02', cls: 'suv', label: 'SUV · Chrysler · Navy', conf: 99.4, box: [34.8, 51.0, 42.8, 63.7], attrs: { Type: 'SUV / MPV', Make: 'Chrysler', Color: 'Dark Navy', Lane: 'Lane 2' } },
      { id: 'veh_03', cls: 'pickup', label: 'Pickup · Toyota · Red', conf: 99.3, box: [47.4, 47.3, 52.8, 57.1], attrs: { Type: 'Pickup / SUV', Make: 'Toyota', Color: 'Red', Lane: 'Lane 3' } },
      { id: 'veh_04', cls: 'truck', label: 'Truck · Isuzu · White', conf: 99.6, box: [53.9, 38.2, 60.4, 51.3], attrs: { Type: 'Box Truck', Make: 'Isuzu', Color: 'White', Lane: 'Lane 4' } },
      { id: 'veh_05', cls: 'bus', label: 'Bus · Transit · Yellow', conf: 99.7, box: [62.2, 41.6, 73.4, 56.5], attrs: { Type: 'City Bus', Make: 'New Flyer', Color: 'Yellow', Lane: 'Lane 5' } },
      { id: 'veh_06', cls: 'bike', label: 'Bike · Honda · Black', conf: 99.1, box: [79.2, 61.0, 84.8, 78.3], attrs: { Type: 'Motorcycle', Make: 'Honda', Color: 'Black', Rider: 'Helmeted' } },
    ],
  },

  {
    id: 'object-attributes',
    num: '03',
    tier: 'CORE',
    category: 'people',
    categoryLabel: 'People & Safety',
    title: 'Object Attributes',
    shortTitle: 'Object Attributes',
    tagline: 'Upper / Lower Clothing · Colors · Accessories',
    sla: '99.4% Attr Acc',
    image: 'assets/services/03-object-attributes.jpg',
    beforeLabel: 'BEFORE · RAW RETAIL & STREET',
    afterLabel: 'AFTER · CLOTHING & ACCESSORIES',
    description:
      'Detailed person attribute annotation capturing upper/lower clothing types, garment colors, and accessories (handbags, backpacks, sunglasses, gloves, beanies) with high accuracy to build structured datasets for retail AI and video analytics.',
    highlights: ['Upper & Lower Clothing', 'Color & Pattern Tags', 'Handbags, Backpacks & Glasses', 'Multi-Cam Retail Analytics'],
    formats: ['COCO JSON', 'Label Studio', 'Nested JSON', 'YOLO + Attrs'],
    renderType: 'bbox',
    classes: [
      { id: 'person', label: 'Person', color: '#0060f8' },
      { id: 'upper_clothing', label: 'Upper Clothing', color: '#6366f1' },
      { id: 'accessory', label: 'Accessories', color: '#10b981' },
    ],
    items: [
      { id: 'per_01', cls: 'person', label: 'person · Commuter', conf: 99.6, box: [5.3, 40.0, 29.3, 99.2], attrs: { Upper: 'Grey Puffer Jacket', Lower: 'Dark Jeans', Bag: 'Navy Backpack' } },
      { id: 'acc_01', cls: 'accessory', label: 'backpack · Navy', conf: 99.5, box: [12.0, 54.0, 24.1, 88.2], attrs: { Accessory: 'Backpack', Color: 'Navy Blue', Straps: 'Dual' } },
      { id: 'clo_01', cls: 'upper_clothing', label: 'jacket · Silver-Grey', conf: 99.3, box: [5.5, 50.2, 29.1, 95.5], attrs: { Type: 'Quilted Puffer', Color: 'Grey', Sleeve: 'Long' } },
      { id: 'per_02', cls: 'person', label: 'person · Shopper', conf: 99.7, box: [50.2, 15.6, 99.5, 99.5], attrs: { Upper: 'Maroon Coat', Lower: 'Charcoal Skirt', Eyewear: 'Sunglasses' } },
      { id: 'acc_02', cls: 'accessory', label: 'sunglasses · Dark', conf: 99.6, box: [67.5, 26.6, 79.8, 34.8], attrs: { Accessory: 'Sunglasses', Frame: 'Dark', Tint: 'Gradient' } },
      { id: 'clo_02', cls: 'upper_clothing', label: 'coat · Maroon', conf: 99.4, box: [50.3, 37.2, 97.5, 99.2], attrs: { Type: 'Wool Trench Coat', Color: 'Maroon', Collar: 'High' } },
      { id: 'acc_03', cls: 'accessory', label: 'gloves · Black', conf: 98.8, box: [50.1, 41.8, 53.6, 59.5], attrs: { Accessory: 'Leather Glove', Color: 'Black' } },
      { id: 'acc_04', cls: 'accessory', label: 'handbag · Retail Tote', conf: 98.9, box: [88.5, 65.2, 99.6, 99.4], attrs: { Accessory: 'Shopping Bag / Handbag', Color: 'Tan & Navy' } },
    ],
  },

  {
    id: 'face-annotation',
    num: '04',
    tier: 'CORE',
    category: 'people',
    categoryLabel: 'People & Safety',
    title: 'Face Data Annotation',
    shortTitle: 'Face Data',
    tagline: 'Head Pose · Masked · Blurry / Low-Quality',
    sla: '99.5% Pose Acc',
    image: 'assets/services/04-face-annotation.jpg',
    beforeLabel: 'BEFORE · MULTI-CAM RAW',
    afterLabel: 'AFTER · POSE, MASK & QUALITY',
    description:
      'Specialized face data annotation and classification labeling head poses (front, left, right, top/rear view), masked faces, occluded targets, and blurry/low-quality security faces to train robust facial recognition and access-control models.',
    highlights: ['Front / Left / Right / Top Pose', 'Masked vs Unmasked Tagging', 'Blurry & Low-Res Flagging', 'Low-Light CCTV Support'],
    formats: ['COCO JSON', 'YOLO .txt', 'WIDER Format', 'CSV'],
    renderType: 'bbox',
    classes: [
      { id: 'face_front', label: 'Front Pose', color: '#0060f8' },
      { id: 'face_profile', label: 'Profile / Occluded', color: '#f59e0b' },
      { id: 'face_masked', label: 'Masked Face', color: '#10b981' },
      { id: 'face_blurry', label: 'Blurry / Low-Qual', color: '#e11d48' },
    ],
    items: [
      { id: 'fac_01', cls: 'face_front', label: 'face · Front (-10°)', conf: 99.7, box: [33.2, 15.5, 45.2, 44.8], attrs: { HeadPose: 'Front / Slight Down', Mask: 'Unmasked', Quality: 'Sharp HD' } },
      { id: 'fac_02', cls: 'face_profile', label: 'face · Left Profile', conf: 98.6, box: [45.2, 28.5, 49.8, 66.5], attrs: { HeadPose: 'Left Profile', Occlusion: 'Partial', Eyewear: 'Glasses' } },
      { id: 'fac_03', cls: 'face_blurry', label: 'face · Top/Rear Cap', conf: 97.9, box: [12.0, 3.8, 22.8, 20.5], attrs: { HeadPose: 'Top / Rear View', Accessory: 'Cap', Quality: 'Blurry' } },
      { id: 'fac_04', cls: 'face_blurry', label: 'face · Low-Res BG', conf: 96.4, box: [6.2, 0.4, 12.6, 8.8], attrs: { HeadPose: 'Side Profile', Quality: 'Blurry / Low-Res', Distance: 'Far' } },
      { id: 'fac_05', cls: 'face_masked', label: 'face · Masked (+25°)', conf: 99.8, box: [67.5, 33.0, 79.4, 56.2], attrs: { HeadPose: 'Right 3/4 (+25°)', Mask: 'Surgical Mask', Lighting: 'Night Street' } },
      { id: 'fac_06', cls: 'face_masked', label: 'mask_region · Covered', conf: 99.6, box: [69.0, 41.2, 78.8, 56.0], attrs: { Type: 'Medical Face Mask', Coverage: 'Full Nose+Mouth' } },
    ],
  },

  {
    id: 'lpr-annotation',
    num: '05',
    tier: 'CORE',
    category: 'mobility',
    categoryLabel: 'Mobility & LPR',
    title: 'LPR Annotation (OCR)',
    shortTitle: 'LPR & OCR',
    tagline: 'Plate Bounding Boxes · OCR Transcription',
    sla: '99.8% OCR Acc',
    image: 'assets/services/05-lpr-annotation.jpg',
    beforeLabel: 'BEFORE · RAW ANPR CAPTURE',
    afterLabel: 'AFTER · PLATE BOX + OCR TEXT',
    description:
      'High-precision LPR (License Plate Recognition) annotation drawing pixel-tight bounding boxes around vehicle license plates and transcribing plate numbers character-by-character (OCR) — including oblique, distant, and multi-region formats.',
    highlights: ['Razor-Tight Plate Boxes', 'Character-Level OCR Text', 'Vehicle-to-Plate Linkage', 'Oblique & Multi-Country'],
    formats: ['JSON + OCR', 'YOLO + TXT', 'ALPR CSV', 'CVAT'],
    renderType: 'lpr',
    classes: [
      { id: 'license_plate', label: 'License Plate OCR', color: '#10b981' },
      { id: 'vehicle', label: 'Vehicle', color: '#0060f8' },
      { id: 'motorcycle', label: 'Motorcycle', color: '#f59e0b' },
      { id: 'anpr_camera', label: 'ANPR Unit', color: '#6366f1' },
    ],
    items: [
      {
        id: 'lpr_01', cls: 'license_plate', label: 'OCR: 24-KZT-5', ocr: '24-KZT-5', callout: [27.0, 48.0], conf: 99.9,
        box: [36.7, 60.8, 50.6, 68.0],
        attrs: { OCR: '24-KZT-5', Region: 'EU · NL', PlateColor: 'Yellow', Legibility: 'High' },
      },
      {
        id: 'lpr_02', cls: 'license_plate', label: 'OCR: MZ-TL-78', ocr: 'MZ-TL-78', callout: [77.5, 29.0], conf: 98.8,
        box: [95.0, 44.8, 97.9, 48.6],
        attrs: { OCR: 'MZ-TL-78', Region: 'EU · NL (2-Line)', Angle: 'Oblique', Legibility: 'Clear' },
      },
      { id: 'lpr_03', cls: 'vehicle', label: 'vehicle · Opel Zafira', conf: 99.7, box: [24.7, 15.2, 83.2, 92.2], attrs: { Make: 'Opel', Color: 'White', LinkedOCR: '24-KZT-5' } },
      { id: 'lpr_04', cls: 'motorcycle', label: 'motorcycle · Patrol', conf: 99.3, box: [82.9, 21.5, 99.6, 59.8], attrs: { Type: 'Motorcycle', LinkedOCR: 'MZ-TL-78' } },
      { id: 'lpr_05', cls: 'anpr_camera', label: 'anpr_camera', conf: 99.1, box: [12.1, 65.5, 21.6, 75.5], attrs: { Hardware: 'Roadside ANPR Unit', Mount: 'Tripod' } },
    ],
  },

  {
    id: 'qa-evaluation',
    num: '06',
    tier: 'CORE',
    category: 'qa',
    categoryLabel: 'QA & Evaluation',
    title: 'QA & Model Evaluation',
    shortTitle: 'Voxel51 QA',
    tagline: 'Voxel51 (FiftyOne) Audit · GT vs Predictions',
    sla: '99.6% Post-QA',
    image: 'assets/services/06-qa-evaluation.jpg',
    beforeLabel: 'BEFORE QA · RAW MODEL PREDICTIONS (4 ERRORS)',
    afterLabel: 'AFTER QA · FIFTYONE VERIFIED GT (99.6% mAP)',
    isQA: true,
    description:
      'Post-annotation QA using Voxel51 (FiftyOne) to audit bounding boxes, labels, and attributes — plus benchmarking new CV model predictions against verified ground truth to catch false positives, missed objects, loose boxes, and class confusion.',
    highlights: ['Voxel51 FiftyOne Audits', 'Model vs Ground Truth Eval', 'IoU / Precision / Recall / mAP', 'Error Triage & Relabeling'],
    formats: ['FiftyOne Dataset', 'COCO Eval JSON', 'Error CSV', 'QA Report PDF'],
    renderType: 'qa',
    classes: [
      { id: 'delivery_van', label: 'Delivery Van', color: '#10b981' },
      { id: 'person', label: 'Person', color: '#0060f8' },
      { id: 'backpack', label: 'Backpack', color: '#0ea5e9' },
      { id: 'car', label: 'Car / Taxi', color: '#f59e0b' },
      { id: 'cyclist', label: 'Cyclist (Recovered FN)', color: '#6366f1' },
    ],
    beforeItems: [
      { id: 'err_1', box: [71.2, 30.8, 99.5, 76.8], color: '#e11d48', status: 'WRONG CLASS + LOOSE', label: 'car · IoU 0.61 ✕' },
      { id: 'err_2', box: [9.6, 36.2, 39.2, 99.5], color: '#f59e0b', status: 'LOOSE BOX', label: 'person · IoU 0.72 ⚠' },
      { id: 'err_3', box: [26.2, 0.2, 34.4, 9.8], color: '#e11d48', status: 'FALSE POSITIVE', label: 'vehicle 0.41 · FP ✕' },
      { id: 'err_4', box: [36.8, 46.8, 41.2, 62.5], color: '#e11d48', status: 'MISSED (FN)', label: 'MISSED: cyclist ✕', dashed: true },
      { id: 'err_5', box: [48.9, 49.0, 61.1, 64.9], color: '#94a3b8', status: 'UNVERIFIED', label: 'car · 0.84' },
    ],
    items: [
      { id: 'qa_01', cls: 'delivery_van', label: 'delivery_van · FIXED ✓', conf: 99.8, box: [74.4, 34.4, 99.2, 71.8], attrs: { QA_Fix: 'Relabeled (was car) + Tightened', IoU_Gain: '0.61 → 0.98', Tool: 'Voxel51' } },
      { id: 'qa_02', cls: 'person', label: 'person · TIGHTENED ✓', conf: 99.7, box: [13.0, 40.0, 36.8, 99.5], attrs: { QA_Fix: 'Loose Margin Fixed', IoU_Gain: '0.72 → 0.98', Status: 'Verified GT' } },
      { id: 'qa_03', cls: 'backpack', label: 'backpack · ADDED ✓', conf: 99.5, box: [19.8, 54.0, 31.6, 88.8], attrs: { QA_Fix: 'Missing Attribute Added', Status: 'Verified GT' } },
      { id: 'qa_04', cls: 'cyclist', label: 'cyclist · FN RECOVERED ✓', conf: 99.2, box: [36.8, 46.8, 41.2, 62.5], attrs: { QA_Fix: 'Missed Detection Recovered', ErrorType: 'False Negative' } },
      { id: 'qa_05', cls: 'car', label: 'car · CONFIRMED TP ✓', conf: 99.4, box: [48.9, 49.0, 61.1, 64.9], attrs: { QA_Fix: 'Confirmed True Positive', IoU: '0.96' } },
      { id: 'qa_06', cls: 'car', label: 'taxi · VERIFIED ✓', conf: 99.1, box: [44.5, 50.0, 50.1, 62.5], attrs: { QA_Fix: 'Added Subclass Taxi', Status: 'Verified GT' } },
      { id: 'qa_07', cls: 'delivery_van', label: 'box_van · OCCLUDED ✓', conf: 99.0, box: [60.6, 39.0, 71.6, 61.2], attrs: { QA_Fix: 'Verified Occluded Vehicle', Status: 'Verified GT' } },
    ],
  },

  {
    id: 'segmentation',
    num: '07',
    tier: 'EXPANDED',
    category: 'detection',
    categoryLabel: 'Core Detection',
    title: 'Polygon Segmentation',
    shortTitle: 'Segmentation',
    tagline: 'Semantic & Instance Pixel Masks',
    sla: '99.5% Mask IoU',
    image: 'assets/services/07-segmentation.jpg',
    beforeLabel: 'BEFORE · RAW DASHCAM FRAME',
    afterLabel: 'AFTER · PIXEL-TIGHT POLYGONS',
    description:
      'Pixel-accurate polygon outlines and instance segmentation masks for autonomous driving, drivable road surfaces, irregular vehicles, cyclists, and sidewalks where rectangular bounding boxes leave too much background noise.',
    highlights: ['Instance & Semantic Masks', 'Drivable Road Polygons', 'Sub-Pixel Vertex Snapping', 'COCO Polygon & PNG'],
    formats: ['COCO Polygons', 'Mask PNG', 'YOLO-Seg', 'CVAT'],
    renderType: 'polygon',
    classes: [
      { id: 'drivable_road', label: 'Drivable Road', color: '#0ea5e9' },
      { id: 'vehicle_mask', label: 'Vehicle Mask', color: '#0060f8' },
      { id: 'cyclist_mask', label: 'Cyclist', color: '#f59e0b' },
      { id: 'person_mask', label: 'Pedestrian', color: '#10b981' },
      { id: 'sidewalk', label: 'Sidewalk', color: '#6366f1' },
    ],
    items: [
      { id: 'seg_01', cls: 'drivable_road', label: 'road_surface', conf: 99.7, box: [0, 51.6, 100, 100], poly: [[0,81],[35.5,55.5],[45.5,51.6],[56.8,51.6],[68.6,60.2],[100,82.5],[100,100],[0,100]], attrs: { Type: 'Semantic Mask', Surface: 'Asphalt Multi-Lane', Vertices: '8 pts' } },
      { id: 'seg_02', cls: 'vehicle_mask', label: 'ev_suv · mask', conf: 99.8, box: [56.8, 49.8, 69.0, 64.4], poly: [[56.8,56.2],[58.2,51.4],[60.2,49.8],[65.2,50.0],[67.4,52.2],[68.9,54.8],[69.0,60.0],[68.2,64.4],[58.8,64.4],[56.8,61.0]], attrs: { Type: 'Instance Mask', Class: 'White SUV', Vertices: '10 pts' } },
      { id: 'seg_03', cls: 'vehicle_mask', label: 'sedan · mask', conf: 99.5, box: [35.4, 50.8, 43.8, 60.4], poly: [[35.4,54.8],[36.3,52.0],[37.6,50.8],[41.7,50.8],[42.9,52.5],[43.8,54.5],[43.7,59.9],[42.4,60.4],[35.5,60.1]], attrs: { Type: 'Instance Mask', Class: 'Silver Sedan', Vertices: '9 pts' } },
      { id: 'seg_04', cls: 'cyclist_mask', label: 'cyclist · mask', conf: 99.2, box: [68.8, 49.5, 71.8, 61.5], poly: [[68.8,53.0],[69.7,49.5],[70.9,50.0],[71.8,54.8],[71.5,61.5],[69.2,61.2]], attrs: { Type: 'Instance Mask', Class: 'Cyclist', Lane: 'Bike Edge' } },
      { id: 'seg_05', cls: 'person_mask', label: 'pedestrian_1', conf: 99.1, box: [86.7, 49.2, 89.7, 60.9], poly: [[86.9,50.4],[88.5,49.2],[89.7,53.8],[89.5,60.9],[87.4,60.7],[86.7,54.5]], attrs: { Type: 'Instance Mask', Zone: 'Sidewalk' } },
      { id: 'seg_06', cls: 'person_mask', label: 'pedestrian_2', conf: 99.0, box: [90.0, 48.2, 92.8, 60.9], poly: [[90.1,48.2],[91.8,48.2],[92.8,52.8],[92.5,60.9],[90.3,60.9],[90.0,53.5]], attrs: { Type: 'Instance Mask', Zone: 'Sidewalk' } },
      { id: 'seg_07', cls: 'sidewalk', label: 'sidewalk · mask', conf: 99.3, box: [68.6, 57.8, 100, 72.8], poly: [[68.6,58.0],[75.5,57.8],[100,61.8],[100,72.8],[68.8,60.4]], attrs: { Type: 'Semantic Mask', Zone: 'Pedestrian Walkway' } },
    ],
  },

  {
    id: 'video-tracking',
    num: '08',
    tier: 'EXPANDED',
    category: 'detection',
    categoryLabel: 'Core Detection',
    title: 'Video Object Tracking',
    shortTitle: 'Video Tracking',
    tagline: 'Persistent MOT IDs · Motion Trajectories',
    sla: '99.4% ID Continuity',
    image: 'assets/services/08-video-tracking.jpg',
    beforeLabel: 'BEFORE · RAW OVERHEAD CCTV',
    afterLabel: 'AFTER · MOT IDs & TRAJECTORIES',
    description:
      'Frame-by-frame multi-object tracking (MOT) preserving persistent Track IDs across dense crowd, retail, and CCTV video sequences — maintaining unbroken identity through motion blur, crossing paths, and partial occlusions.',
    highlights: ['Persistent Track IDs (MOT)', 'Occlusion Re-Identification', 'Trajectory & Velocity Vectors', 'CVAT Video / MOTChallenge'],
    formats: ['MOT .txt', 'CVAT Video XML', 'COCO Video', 'JSON'],
    renderType: 'tracking',
    classes: [
      { id: 'track_moving', label: 'Active Moving Track', color: '#0060f8' },
      { id: 'track_fast', label: 'Fast / Motion-Blur Track', color: '#0ea5e9' },
      { id: 'track_slow', label: 'Slow / Dwelling Track', color: '#10b981' },
    ],
    items: [
      { id: 'trk_01', cls: 'track_slow', label: 'ID-01 · 1.2m/s', conf: 99.6, box: [36.8, 23.8, 45.4, 53.0], trail: [[30,45],[34,42],[38,40],[41.1,38.4]], attrs: { TrackID: 'ID-01', Speed: '1.2 m/s', Continuity: '142 frames' } },
      { id: 'trk_02', cls: 'track_moving', label: 'ID-02 · 1.4m/s', conf: 99.3, box: [43.4, 11.8, 50.6, 43.2], trail: [[53,16],[51,20],[49,24],[47.0,27.5]], attrs: { TrackID: 'ID-02', Speed: '1.4 m/s', Occlusion: 'Partial' } },
      { id: 'trk_03', cls: 'track_moving', label: 'ID-03 · 1.6m/s', conf: 99.7, box: [54.0, 46.8, 63.6, 71.2], trail: [[52,32],[55,40],[57,50],[58.8,59.0]], attrs: { TrackID: 'ID-03', Speed: '1.6 m/s', Heading: 'Southbound' } },
      { id: 'trk_04', cls: 'track_slow', label: 'ID-04 · 0.9m/s', conf: 99.4, box: [54.6, 72.2, 64.2, 92.2], trail: [[44,86],[49,85],[54,83],[59.4,82.2]], attrs: { TrackID: 'ID-04', Speed: '0.9 m/s', Continuity: '98 frames' } },
      { id: 'trk_05', cls: 'track_moving', label: 'ID-05 · 1.3m/s', conf: 99.5, box: [64.0, 15.0, 71.5, 45.8], trail: [[62,8],[64,15],[66,23],[67.8,30.4]], attrs: { TrackID: 'ID-05', Speed: '1.3 m/s', State: 'ID-Locked' } },
      { id: 'trk_06', cls: 'track_fast', label: 'ID-06 · 2.1m/s', conf: 98.9, box: [21.2, 31.5, 31.8, 63.4], trail: [[13,42],[18,44],[22,46],[26.5,47.5]], attrs: { TrackID: 'ID-06', Speed: '2.1 m/s', Blur: 'Tracked' } },
      { id: 'trk_07', cls: 'track_fast', label: 'ID-07 · 1.8m/s', conf: 99.1, box: [73.2, 10.6, 82.4, 39.8], trail: [[88,16],[84,19],[81,22],[77.8,25.2]], attrs: { TrackID: 'ID-07', Speed: '1.8 m/s', Heading: 'Southwest' } },
      { id: 'trk_08', cls: 'track_fast', label: 'ID-08 · 2.3m/s', conf: 98.8, box: [76.4, 34.8, 88.2, 64.2], trail: [[68,54],[73,52],[78,50],[82.3,49.5]], attrs: { TrackID: 'ID-08', Speed: '2.3 m/s', Heading: 'Eastbound' } },
      { id: 'trk_09', cls: 'track_fast', label: 'ID-09 · 2.4m/s', conf: 98.7, box: [12.8, 66.8, 27.2, 95.8], trail: [[6,72],[11,76],[16,79],[20.0,81.3]], attrs: { TrackID: 'ID-09', Speed: '2.4 m/s', Blur: 'Tracked' } },
    ],
  },

  {
    id: 'keypoints-pose',
    num: '09',
    tier: 'EXPANDED',
    category: 'people',
    categoryLabel: 'People & Safety',
    title: 'Keypoints & Pose',
    shortTitle: 'Keypoints & Pose',
    tagline: '14-Point Body Skeleton · Action States',
    sla: '99.3% Joint OKS',
    image: 'assets/services/09-keypoints-pose.jpg',
    beforeLabel: 'BEFORE · RAW ACTION FRAME',
    afterLabel: 'AFTER · SKELETON KEYPOINTS',
    description:
      'Anatomical skeleton keypoint annotation marking head, shoulders, elbows, wrists, hips, knees, and ankles — powering fall detection, ergonomics, sports biomechanics, retail gesture recognition, and crowd behavior AI.',
    highlights: ['14/17-Point COCO Skeleton', 'Visibility & Occlusion Flags', 'Sports & Safety Pose AI', 'COCO Keypoints JSON'],
    formats: ['COCO Keypoints', 'YOLO-Pose', 'JSON', 'CVAT'],
    renderType: 'pose',
    classes: [
      { id: 'athlete_pose', label: 'Full-Body Skeleton', color: '#0ea5e9' },
    ],
    items: [
      {
        id: 'pose_01', cls: 'athlete_pose', label: 'pose_01 · Running #25', conf: 99.6,
        box: [16.4, 5.5, 34.8, 98.2],
        joints: {
          head:[23.4,12.2], neck:[23.8,20.5], lSh:[19.4,24.5], rSh:[29.0,24.0],
          lEl:[17.6,35.5], rEl:[33.6,32.0], lWr:[18.6,38.8], rWr:[31.2,33.8],
          lHip:[21.2,53.0], rHip:[27.0,52.8], lKn:[23.5,70.5], rKn:[26.2,70.8],
          lAn:[22.4,90.2], rAn:[28.2,67.2],
        },
        attrs: { Action: 'Mid-Stride Sprint', Joints: '14/14 Visible', Bib: '#25' },
      },
      {
        id: 'pose_02', cls: 'athlete_pose', label: 'pose_02 · Running #15', conf: 99.5,
        box: [31.2, 15.2, 47.6, 95.2],
        joints: {
          head:[39.0,22.8], neck:[39.5,29.2], lSh:[35.2,31.8], rSh:[44.0,32.2],
          lEl:[32.4,41.2], rEl:[46.6,40.5], lWr:[36.0,36.2], rWr:[45.2,36.2],
          lHip:[36.5,56.0], rHip:[42.2,56.0], lKn:[39.0,72.5], rKn:[40.5,73.0],
          lAn:[37.2,89.2], rAn:[42.2,67.5],
        },
        attrs: { Action: 'Running Stride', Joints: '14/14 Visible', Bib: '#15' },
      },
      {
        id: 'pose_03', cls: 'athlete_pose', label: 'pose_03 · Running #16', conf: 99.4,
        box: [51.8, 14.0, 67.2, 91.5],
        joints: {
          head:[59.2,20.5], neck:[59.6,27.5], lSh:[55.2,30.0], rSh:[64.0,30.2],
          lEl:[52.8,39.2], rEl:[66.2,38.0], lWr:[57.2,34.5], rWr:[65.0,33.2],
          lHip:[57.2,53.2], rHip:[62.5,53.0], lKn:[60.2,69.2], rKn:[60.4,71.0],
          lAn:[58.8,84.5], rAn:[63.0,78.5],
        },
        attrs: { Action: 'Running Stride', Joints: '14/14 Visible', Bib: '#16' },
      },
      {
        id: 'pose_04', cls: 'athlete_pose', label: 'pose_04 · Runner Right', conf: 99.2,
        box: [73.6, 18.8, 89.6, 92.6],
        joints: {
          head:[81.0,24.5], neck:[81.4,30.8], lSh:[77.6,33.2], rSh:[86.0,33.5],
          lEl:[75.4,41.5], rEl:[88.8,41.8], lWr:[76.0,42.5], rWr:[82.2,38.5],
          lHip:[79.4,55.5], rHip:[84.8,55.5], lKn:[79.4,71.2], rKn:[84.5,72.5],
          lAn:[79.6,86.2], rAn:[87.5,68.5],
        },
        attrs: { Action: 'Running Stride', Joints: '14/14 Visible', State: 'Active' },
      },
    ],
  },

  {
    id: 'ppe-safety',
    num: '10',
    tier: 'EXPANDED',
    category: 'people',
    categoryLabel: 'People & Safety',
    title: 'Industrial Safety & PPE',
    shortTitle: 'Safety & PPE',
    tagline: 'Hard Hats · Hi-Vis Vests · Goggles · Gloves',
    sla: '99.7% Safety SLA',
    image: 'assets/services/10-ppe-safety.jpg',
    beforeLabel: 'BEFORE · RAW FACTORY & SITE',
    afterLabel: 'AFTER · PPE COMPLIANCE CHECK',
    description:
      'High-reliability workplace safety annotation tagging hard hats, high-visibility vests, safety glasses, protective gloves, and missing-PPE violations to train automated factory, warehouse, and construction-site compliance AI.',
    highlights: ['Hard Hat & Goggle Detection', 'Hi-Vis Vest & Gloves', 'Compliance Violation Flags', 'Factory & Warehouse CCTV'],
    formats: ['YOLO .txt', 'COCO JSON', 'Pascal VOC', 'Alert CSV'],
    renderType: 'bbox',
    classes: [
      { id: 'hard_hat', label: 'Hard Hat', color: '#f59e0b' },
      { id: 'hi_vis_vest', label: 'Hi-Vis Vest', color: '#10b981' },
      { id: 'safety_goggles', label: 'Safety Glasses', color: '#0ea5e9' },
      { id: 'safety_glove', label: 'Protective Glove', color: '#6366f1' },
    ],
    items: [
      { id: 'ppe_01', cls: 'hard_hat', label: 'hard_hat · COMPLIANT ✓', conf: 99.9, box: [18.0, 0.4, 43.8, 28.0], attrs: { Gear: 'Hard Hat', Color: 'White', Status: 'Compliant ✓' } },
      { id: 'ppe_02', cls: 'safety_goggles', label: 'safety_glasses ✓', conf: 99.6, box: [21.6, 26.2, 40.5, 34.8], attrs: { Gear: 'Protective Eyewear', Status: 'Compliant ✓' } },
      { id: 'ppe_03', cls: 'hi_vis_vest', label: 'hi_vis_vest · Neon ✓', conf: 99.8, box: [27.5, 40.5, 49.6, 99.2], attrs: { Gear: 'Reflective Vest', Color: 'Neon Yellow', Status: 'Compliant ✓' } },
      { id: 'ppe_04', cls: 'safety_glove', label: 'safety_glove ✓', conf: 98.9, box: [9.8, 60.5, 14.5, 79.8], attrs: { Gear: 'Work Glove', Color: 'Red/Black', Status: 'Compliant ✓' } },
      { id: 'ppe_05', cls: 'hard_hat', label: 'hard_hat · Site-02 ✓', conf: 99.4, box: [60.8, 67.2, 66.8, 80.2], attrs: { Gear: 'Hard Hat', Color: 'Yellow', Worker: 'Site-02' } },
      { id: 'ppe_06', cls: 'hi_vis_vest', label: 'hi_vis_vest · Orange ✓', conf: 99.5, box: [65.0, 71.8, 80.8, 91.5], attrs: { Gear: 'Safety Vest', Color: 'Orange', Worker: 'Site-02' } },
      { id: 'ppe_07', cls: 'hard_hat', label: 'hard_hat · Site-03 ✓', conf: 99.5, box: [78.6, 66.2, 84.4, 76.2], attrs: { Gear: 'Hard Hat', Color: 'Yellow', Worker: 'Site-03' } },
      { id: 'ppe_08', cls: 'hi_vis_vest', label: 'hi_vis_vest · Orange ✓', conf: 99.4, box: [84.0, 71.8, 95.0, 96.2], attrs: { Gear: 'Safety Vest', Color: 'Orange', Worker: 'Site-03' } },
    ],
  },
];

// ==================== LIVE EXPORT GENERATORS (REAL COCO JSON & YOLO TXT) ====================
export function buildCocoJson(svc) {
  const W = 1400, H = 788;
  const catMap = {};
  svc.classes.forEach((c, idx) => { catMap[c.id] = idx + 1; });
  const payload = {
    info: {
      provider: 'Human Vision AI',
      service: svc.title,
      qa_pipeline: '3-Stage + Voxel51 FiftyOne',
      sla: svc.sla,
    },
    image: { file_name: svc.image.split('/').pop(), width: W, height: H },
    annotations: svc.items.slice(0, 5).map((item, idx) => {
      const [x1, y1, x2, y2] = item.box;
      const px = Math.round((x1 / 100) * W);
      const py = Math.round((y1 / 100) * H);
      const pw = Math.round(((x2 - x1) / 100) * W);
      const ph = Math.round(((y2 - y1) / 100) * H);
      const rec = {
        id: idx + 1,
        category_id: catMap[item.cls] || 1,
        category: item.cls,
        bbox: [px, py, pw, ph],
        confidence: +(item.conf / 100).toFixed(3),
        attributes: item.attrs,
      };
      if (item.ocr) rec.ocr_text = item.ocr;
      if (item.poly) rec.segmentation_vertices = item.poly.length;
      if (item.joints) rec.keypoints_count = Object.keys(item.joints).length;
      return rec;
    }),
  };
  return JSON.stringify(payload, null, 2);
}

export function buildYoloTxt(svc) {
  const catMap = {};
  svc.classes.forEach((c, idx) => { catMap[c.id] = idx; });
  const header = `# YOLO format: <class_id> <x_center> <y_center> <width> <height>\n# Classes: ${svc.classes.map((c, i) => `${i}=${c.id}`).join(', ')}\n`;
  const rows = svc.items.map((item) => {
    const [x1, y1, x2, y2] = item.box;
    const xc = ((x1 + x2) / 200).toFixed(4);
    const yc = ((y1 + y2) / 200).toFixed(4);
    const bw = ((x2 - x1) / 100).toFixed(4);
    const bh = ((y2 - y1) / 100).toFixed(4);
    const comment = item.ocr ? `  # ${item.cls} (${item.ocr})` : `  # ${item.label}`;
    return `${catMap[item.cls] ?? 0} ${xc} ${yc} ${bw} ${bh}${comment}`;
  });
  return header + rows.join('\n');
}
