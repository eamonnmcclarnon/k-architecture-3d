import * as THREE from 'three';

/**
 * Shape catalog for Sumaksae 3D Studio.
 * Every geometry is normalized so:
 *   - X and Z span roughly [-0.5, 0.5] (1 mm nominal width/length)
 *   - Y spans [0, 1] (bottom at y=0, top at y=1, 1 mm nominal height)
 * This lets us scale directly in real-world millimeters!
 */

export const SHAPE_CATALOG = [
  // Traditional Korean Motifs
  {
    id: 'petal',
    name: 'Lotus Petal',
    ko: '연꽃잎',
    category: 'traditional',
    icon: '🪷',
    defaultSize: [9, 15],
    defaultHeight: 3.5,
    color: '#F26B5E',
    tinkercadTip: 'Stretched Half-Sphere or Roof/Wedge'
  },
  {
    id: 'bead',
    name: 'Bead Dome',
    ko: '구슬',
    category: 'traditional',
    icon: '⚪',
    defaultSize: [7, 7],
    defaultHeight: 3.5,
    color: '#F5B841',
    tinkercadTip: 'Half-Sphere (or Sphere sunk halfway into base)'
  },
  {
    id: 'cloud',
    name: 'Cloud',
    ko: '구름',
    category: 'traditional',
    icon: '☁️',
    defaultSize: [16, 10],
    defaultHeight: 3.0,
    color: '#5B9DF9',
    tinkercadTip: '3–4 overlapping Cylinders or Half-Spheres'
  },
  {
    id: 'arch',
    name: 'Wave Arch',
    ko: '물결',
    category: 'traditional',
    icon: '🌈',
    defaultSize: [14, 9],
    defaultHeight: 3.0,
    color: '#34B3A0',
    tinkercadTip: 'Tube cut in half with a Box Hole'
  },
  {
    id: 'teardrop',
    name: 'Teardrop',
    ko: '물방울',
    category: 'traditional',
    icon: '💧',
    defaultSize: [8, 13],
    defaultHeight: 3.2,
    color: '#4CC3D9',
    tinkercadTip: 'Cylinder + Cone merged together'
  },
  {
    id: 'flame',
    name: 'Flame / Mane',
    ko: '불꽃',
    category: 'traditional',
    icon: '🔥',
    defaultSize: [8, 14],
    defaultHeight: 3.4,
    color: '#FF6B4A',
    tinkercadTip: 'Curved Scribble shape or Cone + Sphere'
  },
  {
    id: 'spiral',
    name: 'Swirl',
    ko: '소용돌이',
    category: 'traditional',
    icon: '🌀',
    defaultSize: [11, 11],
    defaultHeight: 3.0,
    color: '#34B3A0',
    tinkercadTip: 'Scribble tool swirl or Tube + Sphere'
  },
  {
    id: 'diamond',
    name: 'Kite Diamond',
    ko: '마름모',
    category: 'traditional',
    icon: '🔶',
    defaultSize: [10, 14],
    defaultHeight: 3.2,
    color: '#F2B705'
  },

  // Taegeukgi (태극기) Shapes
  {
    id: 'taegeuk',
    name: 'Taegeuk',
    ko: '태극',
    category: 'taegeukgi',
    icon: '🇰🇷',
    defaultSize: [24, 24],
    defaultHeight: 4.0,
    color: '#E04848'
  },
  {
    id: 'trigramGeon',
    name: 'Geon (Heaven)',
    ko: '건 ☰',
    category: 'taegeukgi',
    icon: '☰',
    defaultSize: [12, 8.5],
    defaultHeight: 3.2,
    color: '#272522'
  },
  {
    id: 'trigramGon',
    name: 'Gon (Earth)',
    ko: '곤 ☷',
    category: 'taegeukgi',
    icon: '☷',
    defaultSize: [12, 8.5],
    defaultHeight: 3.2,
    color: '#272522'
  },
  {
    id: 'trigramGam',
    name: 'Gam (Water)',
    ko: '감 ☵',
    category: 'taegeukgi',
    icon: '☵',
    defaultSize: [12, 8.5],
    defaultHeight: 3.2,
    color: '#272522'
  },
  {
    id: 'trigramRi',
    name: 'Ri (Fire)',
    ko: '리 ☲',
    category: 'taegeukgi',
    icon: '☲',
    defaultSize: [12, 8.5],
    defaultHeight: 3.2,
    color: '#272522'
  },

  // Face & Character Parts (Silla Smile & Dokkaebi)
  {
    id: 'snarl',
    name: 'Dokkaebi Snarl',
    ko: '으르렁 입',
    category: 'face',
    icon: '👹',
    defaultSize: [28, 15],
    defaultHeight: 3.8,
    color: '#E04848',
    tinkercadTip: 'Stretched Tube + 4 small Cones/Pyramids for fangs'
  },
  {
    id: 'openMouth',
    name: 'Open Mouth',
    ko: '벌린 입',
    category: 'face',
    icon: '😮',
    defaultSize: [26, 14],
    defaultHeight: 3.5,
    color: '#FF7A59',
    tinkercadTip: 'Stretched Tube (hollow ring) for lips'
  },
  {
    id: 'brow',
    name: 'Fierce Brow',
    ko: '도깨비 눈썹',
    category: 'face',
    icon: '😠',
    defaultSize: [16, 7.5],
    defaultHeight: 3.6,
    color: '#9B51E0',
    tinkercadTip: 'Tilted Box or Scribble flame brow (use Mirror M!)'
  },
  {
    id: 'mustache',
    name: 'Swirl Whisker',
    ko: '수염',
    category: 'face',
    icon: '〰️',
    defaultSize: [15, 7],
    defaultHeight: 3.2,
    color: '#5B9DF9',
    tinkercadTip: 'Scribble curl or 2 curved Tubes (use Mirror M!)'
  },
  {
    id: 'smile',
    name: 'Smile Arc',
    ko: '미소',
    category: 'face',
    icon: '😊',
    defaultSize: [24, 11],
    defaultHeight: 3.2,
    color: '#FF7A59',
    tinkercadTip: 'Tube cut in half with a Box Hole'
  },
  {
    id: 'eye',
    name: 'Silla Eye',
    ko: '눈',
    category: 'face',
    icon: '👁️',
    defaultSize: [13, 6.5],
    defaultHeight: 3.0,
    color: '#6C63FF',
    tinkercadTip: 'Stretched Half-Sphere or Paraboloid'
  },
  {
    id: 'nose',
    name: 'Soft Nose',
    ko: '코',
    category: 'face',
    icon: '🔺',
    defaultSize: [8, 11],
    defaultHeight: 4.5,
    color: '#F2994A',
    tinkercadTip: 'Roof or Rounded Cone tilted slightly'
  },
  {
    id: 'horn',
    name: 'Horn / Fang',
    ko: '뿔',
    category: 'face',
    icon: '📐',
    defaultSize: [7, 13],
    defaultHeight: 4.0,
    color: '#EB5757',
    tinkercadTip: 'Cone or Pyramid laid flat'
  },

  // Tinkercad Basic Shapes
  {
    id: 'cylinder',
    name: 'Cylinder',
    ko: '원기둥',
    category: 'basic',
    icon: '🔵',
    defaultSize: [10, 10],
    defaultHeight: 3.5,
    color: '#2F80ED',
    tinkercadTip: 'Cylinder (Basic Shapes)'
  },
  {
    id: 'box',
    name: 'Block',
    ko: '상자',
    category: 'basic',
    icon: '🟧',
    defaultSize: [12, 6],
    defaultHeight: 3.0,
    color: '#F2994A',
    tinkercadTip: 'Box (Basic Shapes)'
  },
  {
    id: 'star',
    name: 'Star',
    ko: '별',
    category: 'basic',
    icon: '⭐',
    defaultSize: [13, 13],
    defaultHeight: 3.2,
    color: '#F2C94C',
    tinkercadTip: 'Star (Basic Shapes)'
  },
  {
    id: 'heart',
    name: 'Heart',
    ko: '하트',
    category: 'basic',
    icon: '❤️',
    defaultSize: [12, 12],
    defaultHeight: 3.2,
    color: '#E84393',
    tinkercadTip: 'Heart (Basic Shapes)'
  },
  {
    id: 'ring',
    name: 'Ring',
    ko: '고리',
    category: 'basic',
    icon: '⭕',
    defaultSize: [14, 14],
    defaultHeight: 3.0,
    color: '#9B51E0',
    tinkercadTip: 'Tube (Basic Shapes)'
  }
];

export function getShapeMeta(id) {
  return SHAPE_CATALOG.find((s) => s.id === id) || SHAPE_CATALOG[0];
}

/**
 * Helper: normalize a BufferGeometry so its bounding box fits
 * X in [-0.5, 0.5], Z in [-0.5, 0.5], Y in [0, 1].
 */
function normalizeGeo(geo) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Translate so X & Z are centered at 0 and bottom Y is at 0
  geo.translate(-center.x, -box.min.y, -center.z);

  const sx = size.x > 1e-5 ? 1 / size.x : 1;
  const sy = size.y > 1e-5 ? 1 / size.y : 1;
  const sz = size.z > 1e-5 ? 1 / size.z : 1;
  geo.scale(sx, sy, sz);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper: extrude a 2D THREE.Shape in the XZ plane with relief rising in +Y.
 */
function extrudeFlatShape(shape, bevelSize = 0.06, bevelThickness = 0.14) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 24
  });
  // Rotate so extrusion depth (+Z) maps to +Y (upward relief),
  // and 2D +Y maps to -Z (upward / North on tile face)
  geo.rotateX(-Math.PI / 2);
  return normalizeGeo(geo);
}

/**
 * Helper: build one of the 4 Korean Taegeukgi trigrams (건·곤·감·리)
 * bars = [topSolid, midSolid, botSolid]
 */
function createTrigramGeometry(bars) {
  const barGeos = [];
  const yPositions = [0.34, 0, -0.34];
  const halfH = 0.10;
  const gapHalf = 0.075;

  const makeBarRect = (x0, x1, yc) => {
    const s = new THREE.Shape();
    const r = 0.02;
    const y0 = yc - halfH;
    const y1 = yc + halfH;
    s.moveTo(x0 + r, y0);
    s.lineTo(x1 - r, y0);
    s.quadraticCurveTo(x1, y0, x1, y0 + r);
    s.lineTo(x1, y1 - r);
    s.quadraticCurveTo(x1, y1, x1 - r, y1);
    s.lineTo(x0 + r, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.84,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.08
    });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  bars.forEach((isSolid, idx) => {
    const yc = yPositions[idx];
    if (isSolid) {
      barGeos.push(makeBarRect(-0.48, 0.48, yc));
    } else {
      barGeos.push(makeBarRect(-0.48, -gapHalf, yc));
      barGeos.push(makeBarRect(gapHalf, 0.48, yc));
    }
  });

  const merged = mergeSimpleGeometries(barGeos);
  return normalizeGeo(merged);
}

const geometryCache = new Map();

export function getStampGeometry(shapeId) {
  if (geometryCache.has(shapeId)) {
    return geometryCache.get(shapeId);
  }

  let geo;

  switch (shapeId) {
    case 'bead': {
      // Closed hemisphere dome
      const hemi = new THREE.SphereGeometry(0.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      // Cap the bottom so it's watertight
      const cap = new THREE.CircleGeometry(0.5, 24);
      cap.rotateX(Math.PI / 2);
      geo = mergeSimpleGeometries([hemi, cap]);
      geo = normalizeGeo(geo);
      break;
    }

    case 'petal': {
      // Traditional sculpted Korean lotus petal (pointed tip at -Z / top, rounded base at +Z)
      const s = new THREE.Shape();
      s.moveTo(0, -0.5);
      s.bezierCurveTo(0.46, -0.46, 0.52, 0.08, 0, 0.5);
      s.bezierCurveTo(-0.52, 0.08, -0.46, -0.46, 0, -0.5);
      geo = extrudeFlatShape(s, 0.08, 0.22);
      break;
    }

    case 'teardrop': {
      const s = new THREE.Shape();
      s.moveTo(0, 0.5);
      s.bezierCurveTo(0.18, 0.18, 0.48, -0.05, 0.42, -0.28);
      s.bezierCurveTo(0.36, -0.5, -0.36, -0.5, -0.42, -0.28);
      s.bezierCurveTo(-0.48, -0.05, -0.18, 0.18, 0, 0.5);
      geo = extrudeFlatShape(s, 0.07, 0.2);
      break;
    }

    case 'cloud': {
      // Friendly fluffy Korean cloud motif (3-lobe puff)
      const s = new THREE.Shape();
      s.moveTo(-0.42, -0.22);
      s.bezierCurveTo(-0.58, -0.22, -0.58, 0.12, -0.34, 0.14);
      s.bezierCurveTo(-0.28, 0.45, 0.28, 0.45, 0.34, 0.14);
      s.bezierCurveTo(0.58, 0.12, 0.58, -0.22, 0.42, -0.22);
      s.lineTo(-0.42, -0.22);
      geo = extrudeFlatShape(s, 0.06, 0.18);
      break;
    }

    case 'arch': {
      // Rainbow / Wave Arch (U-arch opening downward)
      const s = new THREE.Shape();
      const outerR = 0.5;
      const innerR = 0.26;
      s.absarc(0, 0, outerR, 0, Math.PI, false);
      s.lineTo(-innerR, 0);
      s.absarc(0, 0, innerR, Math.PI, 0, true);
      s.closePath();
      geo = extrudeFlatShape(s, 0.035, 0.14);
      break;
    }

    case 'smile': {
      // Happy Silla Smile arc (U-curve smiling upward)
      const s = new THREE.Shape();
      const outerR = 0.5;
      const innerR = 0.3;
      const startA = Math.PI * 1.08;
      const endA = Math.PI * 1.92;
      s.absarc(0, 0.15, outerR, startA, endA, false);
      s.absarc(0, 0.15, innerR, endA, startA, true);
      s.closePath();
      geo = extrudeFlatShape(s, 0.035, 0.16);
      break;
    }

    case 'eye': {
      // Gentle almond Silla eye
      const s = new THREE.Shape();
      s.moveTo(-0.5, 0);
      s.quadraticCurveTo(0, 0.45, 0.5, 0);
      s.quadraticCurveTo(0, -0.45, -0.5, 0);
      geo = extrudeFlatShape(s, 0.06, 0.22);
      break;
    }

    case 'nose': {
      // Soft rounded triangular nose
      const s = new THREE.Shape();
      s.moveTo(0, 0.5);
      s.quadraticCurveTo(0.18, 0.1, 0.44, -0.32);
      s.quadraticCurveTo(0.46, -0.48, 0.24, -0.48);
      s.lineTo(-0.24, -0.48);
      s.quadraticCurveTo(-0.46, -0.48, -0.44, -0.32);
      s.quadraticCurveTo(-0.18, 0.1, 0, 0.5);
      geo = extrudeFlatShape(s, 0.07, 0.22);
      break;
    }

    case 'horn': {
      // Slightly curved horn / fang
      const s = new THREE.Shape();
      s.moveTo(-0.34, -0.48);
      s.quadraticCurveTo(-0.18, 0.15, 0.12, 0.5);
      s.quadraticCurveTo(0.32, 0.05, 0.36, -0.48);
      s.closePath();
      geo = extrudeFlatShape(s, 0.05, 0.18);
      break;
    }

    case 'cylinder': {
      geo = new THREE.CylinderGeometry(0.48, 0.5, 1, 28);
      geo = normalizeGeo(geo);
      break;
    }

    case 'box': {
      // Slightly rounded block for nice specular highlights
      const s = new THREE.Shape();
      const r = 0.08;
      const w = 0.46;
      const h = 0.46;
      s.moveTo(-w + r, -h);
      s.lineTo(w - r, -h);
      s.quadraticCurveTo(w, -h, w, -h + r);
      s.lineTo(w, h - r);
      s.quadraticCurveTo(w, h, w - r, h);
      s.lineTo(-w + r, h);
      s.quadraticCurveTo(-w, h, -w, h - r);
      s.lineTo(-w, -h + r);
      s.quadraticCurveTo(-w, -h, -w + r, -h);
      geo = extrudeFlatShape(s, 0.04, 0.1);
      break;
    }

    case 'star': {
      const s = new THREE.Shape();
      const spikes = 5;
      const outer = 0.5;
      const inner = 0.22;
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / spikes + Math.PI / 2;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad;
        if (i === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      s.closePath();
      geo = extrudeFlatShape(s, 0.04, 0.15);
      break;
    }

    case 'heart': {
      const s = new THREE.Shape();
      s.moveTo(0, -0.42);
      s.bezierCurveTo(0.08, -0.35, 0.5, -0.05, 0.5, 0.22);
      s.bezierCurveTo(0.5, 0.48, 0.15, 0.52, 0, 0.28);
      s.bezierCurveTo(-0.15, 0.52, -0.5, 0.48, -0.5, 0.22);
      s.bezierCurveTo(-0.5, -0.05, -0.08, -0.35, 0, -0.42);
      geo = extrudeFlatShape(s, 0.05, 0.16);
      break;
    }

    case 'ring': {
      const s = new THREE.Shape();
      s.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, 0.28, 0, Math.PI * 2, true);
      s.holes.push(hole);
      geo = extrudeFlatShape(s, 0.03, 0.12);
      break;
    }

    case 'snarl': {
      // Iconic Korean Dokkaebi / Gwimyeonwa snarling open mouth with bold lips & interlocking fangs
      const s = new THREE.Shape();
      // Outer bold snarling lip (CCW)
      s.moveTo(-0.48, -0.02);
      s.bezierCurveTo(-0.42, -0.36, 0.42, -0.36, 0.48, -0.02);
      s.quadraticCurveTo(0.52, 0.18, 0.34, 0.28);
      s.bezierCurveTo(0.14, 0.38, -0.14, 0.38, -0.34, 0.28);
      s.quadraticCurveTo(-0.52, 0.18, -0.48, -0.02);

      // Inner open mouth hole with 2 sharp upper fangs & 2 lower fangs (CW)
      const hole = new THREE.Path();
      hole.moveTo(-0.32, 0.08);
      // Top inner lip + left upper fang
      hole.lineTo(-0.23, 0.15);
      hole.lineTo(-0.17, -0.05); // left upper fang tip
      hole.lineTo(-0.10, 0.17);
      // Center upper arch
      hole.quadraticCurveTo(0, 0.20, 0.10, 0.17);
      // Right upper fang
      hole.lineTo(0.17, -0.05); // right upper fang tip
      hole.lineTo(0.23, 0.15);
      hole.lineTo(0.32, 0.08);
      // Right inner corner down to bottom lip
      hole.quadraticCurveTo(0.36, -0.05, 0.24, -0.15);
      // Right lower fang (offset inward from upper fang)
      hole.lineTo(0.15, -0.19);
      hole.lineTo(0.09, -0.03); // right lower fang tip
      hole.lineTo(0.04, -0.20);
      // Center bottom
      hole.lineTo(-0.04, -0.20);
      // Left lower fang
      hole.lineTo(-0.09, -0.03); // left lower fang tip
      hole.lineTo(-0.15, -0.19);
      hole.lineTo(-0.24, -0.15);
      // Left inner corner back to start
      hole.quadraticCurveTo(-0.36, -0.05, -0.32, 0.08);
      s.holes.push(hole);

      geo = extrudeFlatShape(s, 0.02, 0.13);
      break;
    }

    case 'openMouth': {
      // Wide raised snarling/roaring mouth frame (hollow center for custom teeth or tongue)
      const s = new THREE.Shape();
      s.moveTo(-0.48, -0.02);
      s.bezierCurveTo(-0.42, -0.36, 0.42, -0.36, 0.48, -0.02);
      s.quadraticCurveTo(0.52, 0.18, 0.34, 0.28);
      s.bezierCurveTo(0.14, 0.38, -0.14, 0.38, -0.34, 0.28);
      s.quadraticCurveTo(-0.52, 0.18, -0.48, -0.02);

      const hole = new THREE.Path();
      hole.moveTo(-0.33, 0.02);
      hole.quadraticCurveTo(-0.28, 0.18, 0, 0.20);
      hole.quadraticCurveTo(0.28, 0.18, 0.33, 0.02);
      hole.bezierCurveTo(0.28, -0.21, -0.28, -0.21, -0.33, 0.02);
      s.holes.push(hole);

      geo = extrudeFlatShape(s, 0.03, 0.14);
      break;
    }

    case 'brow': {
      // Sweeping fierce Dokkaebi guardian eyebrow (thick inner edge, dramatic outer sweep)
      const s = new THREE.Shape();
      s.moveTo(-0.48, -0.28);
      s.quadraticCurveTo(-0.10, -0.02, 0.48, 0.26);
      s.quadraticCurveTo(0.12, 0.38, -0.34, 0.10);
      s.quadraticCurveTo(-0.52, -0.06, -0.48, -0.28);
      geo = extrudeFlatShape(s, 0.04, 0.16);
      break;
    }

    case 'mustache': {
      // Traditional curled Dokkaebi / dragon whisker half
      const s = new THREE.Shape();
      s.moveTo(-0.48, 0.12);
      s.bezierCurveTo(-0.18, 0.24, 0.16, -0.06, 0.38, 0.16);
      s.quadraticCurveTo(0.50, 0.28, 0.46, 0.02);
      s.bezierCurveTo(0.36, -0.32, -0.10, -0.28, -0.48, -0.08);
      s.closePath();
      geo = extrudeFlatShape(s, 0.035, 0.15);
      break;
    }

    case 'flame': {
      // Sculptural Korean flame / Dokkaebi mane tuft
      const s = new THREE.Shape();
      s.moveTo(0, -0.48);
      s.bezierCurveTo(0.42, -0.44, 0.44, -0.02, 0.16, 0.18);
      s.quadraticCurveTo(0.32, 0.34, 0.06, 0.50);
      s.bezierCurveTo(-0.08, 0.30, -0.02, 0.14, -0.20, 0.04);
      s.bezierCurveTo(-0.44, -0.10, -0.36, -0.46, 0, -0.48);
      geo = extrudeFlatShape(s, 0.045, 0.17);
      break;
    }

    case 'spiral': {
      // Bold traditional Korean comma / swirl (magatama / Taegeuk comma)
      const s = new THREE.Shape();
      s.moveTo(0, 0.46);
      s.bezierCurveTo(0.46, 0.46, 0.50, -0.16, 0.04, -0.46);
      s.quadraticCurveTo(-0.36, -0.46, -0.44, -0.16);
      s.bezierCurveTo(-0.22, -0.32, 0.10, -0.24, 0.12, -0.04);
      s.bezierCurveTo(0.14, 0.16, -0.16, 0.08, -0.24, 0.22);
      s.quadraticCurveTo(-0.26, 0.46, 0, 0.46);
      geo = extrudeFlatShape(s, 0.04, 0.16);
      break;
    }

    case 'diamond': {
      // Traditional faceted Korean kite / diamond motif
      const s = new THREE.Shape();
      s.moveTo(0, 0.5);
      s.lineTo(0.42, 0);
      s.lineTo(0, -0.5);
      s.lineTo(-0.42, 0);
      s.closePath();
      geo = extrudeFlatShape(s, 0.045, 0.18);
      break;
    }

    case 'taegeuk': {
      // Iconic Korean Taegeuk (태극): stepped Yang (top) & Yin (bottom) halves with crisp beveled S-groove
      const R = 0.48;
      const r = R / 2;
      const s = new THREE.Shape();
      const outerSteps = 36;
      const innerSteps = 22;

      // Top outer semicircle: (+R, 0) -> (0, +R) -> (-R, 0)
      for (let i = 0; i <= outerSteps; i++) {
        const a = (i / outerSteps) * Math.PI;
        const x = Math.cos(a) * R;
        const y = Math.sin(a) * R;
        if (i === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      // Left downward lobe: (-R, 0) -> (-r, -r) -> (0, 0)
      for (let i = 1; i <= innerSteps; i++) {
        const a = Math.PI + (i / innerSteps) * Math.PI;
        s.lineTo(-r + Math.cos(a) * r, Math.sin(a) * r);
      }
      // Right upward cutout: (0, 0) -> (+r, +r) -> (+R, 0)
      for (let i = 1; i < innerSteps; i++) {
        const a = Math.PI - (i / innerSteps) * Math.PI;
        s.lineTo(r + Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();

      const topGeo = new THREE.ExtrudeGeometry(s, {
        depth: 0.74,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.02,
        bevelThickness: 0.13
      });
      topGeo.rotateX(-Math.PI / 2);
      topGeo.computeBoundingBox();
      topGeo.translate(0, -topGeo.boundingBox.min.y, 0);
      const h = topGeo.boundingBox.max.y - topGeo.boundingBox.min.y;
      if (h > 1e-5) topGeo.scale(1, 1 / h, 1);

      const botGeo = topGeo.clone();
      botGeo.rotateY(Math.PI);
      botGeo.scale(1, 0.76, 1);

      geo = mergeSimpleGeometries([topGeo, botGeo]);
      geo = normalizeGeo(geo);
      break;
    }

    case 'trigramGeon':
      geo = createTrigramGeometry([true, true, true]);
      break;

    case 'trigramGon':
      geo = createTrigramGeometry([false, false, false]);
      break;

    case 'trigramGam':
      geo = createTrigramGeometry([false, true, false]);
      break;

    case 'trigramRi':
      geo = createTrigramGeometry([true, false, true]);
      break;

    default: {
      geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
      geo = normalizeGeo(geo);
    }
  }

  geometryCache.set(shapeId, geo);
  return geo;
}

/**
 * Simple non-indexed geometry merger for watertight primitives.
 */
export function mergeSimpleGeometries(geos) {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position.array;
    positions.set(pos, offset);
    offset += pos.length;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.computeVertexNormals();
  return merged;
}

/**
 * Build the circular Sumaksae base disc (flat bottom at y = 0, top at y = baseThickness).
 */
export function createBaseDiscGeometry(diameter, thickness) {
  const r = diameter / 2;
  const geo = new THREE.CylinderGeometry(r, r, thickness, 64);
  geo.translate(0, thickness / 2, 0);
  return geo;
}

/**
 * Build an extruded circular rim ring sitting slightly embedded into the base disc.
 */
export function createRimRingGeometry(outerRadius, width, height, baseThickness) {
  const innerRadius = Math.max(2, outerRadius - width);
  const s = new THREE.Shape();
  s.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  s.holes.push(hole);

  const embed = Math.min(0.8, baseThickness * 0.35);
  const bevel = Math.min(0.6, width * 0.18, height * 0.25);
  const totalDepth = Math.max(0.4, height + embed - bevel * 2);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: totalDepth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 64
  });

  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  // Place bottom embedded into the base so there is no gap
  geo.translate(0, baseThickness - embed - geo.boundingBox.min.y, 0);
  return geo;
}

/**
 * Build a scalloped outer rim (decorative wavy flower edge).
 */
export function createScallopedRimGeometry(outerRadius, width, height, baseThickness, scallops = 16) {
  const s = new THREE.Shape();
  const steps = scallops * 8;
  const amp = Math.min(1.8, width * 0.35);
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = outerRadius - amp * 0.5 + Math.sin(t * scallops) * amp * 0.5;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();

  const innerRadius = Math.max(2, outerRadius - width);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  s.holes.push(hole);

  const embed = Math.min(0.8, baseThickness * 0.35);
  const bevel = Math.min(0.5, width * 0.15, height * 0.22);
  const totalDepth = Math.max(0.4, height + embed - bevel * 2);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: totalDepth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 48
  });

  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, baseThickness - embed - geo.boundingBox.min.y, 0);
  return geo;
}

/**
 * Build a sturdy 3D-printable keychain loop at the top (-Z) of the tile.
 */
export function createKeychainLoopGeometry(diameter, baseThickness) {
  const outerR = 6.5;
  const innerR = 3.2;
  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: baseThickness,
    bevelEnabled: false,
    curveSegments: 32
  });
  geo.rotateX(-Math.PI / 2);
  // Position at 12 o'clock (-Z), overlapping the disc edge by 2.5mm for strength
  geo.translate(0, 0, -(diameter / 2 + outerR - 2.8));
  return geo;
}
