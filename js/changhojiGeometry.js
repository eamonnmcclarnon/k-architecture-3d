import * as THREE from 'three';
import { getStampGeometry, mergeSimpleGeometries } from './shapes.js';

/**
 * Changhoji / Munsal (창호지 / 문살) 3D Geometry Engine.
 * All meshes sit flat on y = 0 (3D print bed) with relief rising in +Y.
 * X = horizontal width, Z = vertical window height (-Z is top / 12 o'clock).
 */

export const ORNAMENT_CATALOG = [
  { id: 'kkotFlower', name: 'Kkot-sal Lotus', ko: '꽃살 연꽃', category: 'floral', icon: '🌸', defaultSize: [16, 16], defaultHeight: 4.5 },
  { id: 'plumBlossom', name: 'Plum Blossom', ko: '매화', category: 'floral', icon: '🌺', defaultSize: [14, 14], defaultHeight: 4.5 },
  { id: 'taegeuk', name: 'Taegeuk', ko: '태극', category: 'floral', icon: '🇰🇷', defaultSize: [22, 22], defaultHeight: 4.8 },
  { id: 'cloud', name: 'Cloud', ko: '구름', category: 'floral', icon: '☁️', defaultSize: [16, 10], defaultHeight: 4.2 },
  { id: 'spiral', name: 'Swirl', ko: '소용돌이', category: 'floral', icon: '🌀', defaultSize: [12, 12], defaultHeight: 4.2 },
  { id: 'diamond', name: 'Diamond', ko: '마름모', category: 'geometric', icon: '🔶', defaultSize: [12, 16], defaultHeight: 4.2 },
  { id: 'ring', name: 'Circle Ring', ko: '원 고리', category: 'geometric', icon: '⭕', defaultSize: [16, 16], defaultHeight: 4.2 },
  { id: 'squareFrame', name: 'Square Frame', ko: '네모 틀', category: 'geometric', icon: '⬜', defaultSize: [16, 16], defaultHeight: 4.2 },
  { id: 'star', name: 'Star', ko: '별', category: 'geometric', icon: '⭐', defaultSize: [14, 14], defaultHeight: 4.4 },
  { id: 'heart', name: 'Heart', ko: '하트', category: 'geometric', icon: '❤️', defaultSize: [13, 13], defaultHeight: 4.4 },
  { id: 'barV', name: 'Vertical Bar', ko: '세로살', category: 'bars', icon: '│', defaultSize: [2.6, 26], defaultHeight: 3.8 },
  { id: 'barH', name: 'Horizontal Bar', ko: '가로살', category: 'bars', icon: '─', defaultSize: [26, 2.6], defaultHeight: 3.8 }
];

export function getOrnamentMeta(id) {
  return ORNAMENT_CATALOG.find((o) => o.id === id) || ORNAMENT_CATALOG[0];
}

const extraGeoCache = new Map();

function normalizeGeo(geo) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  geo.translate(-center.x, -box.min.y, -center.z);
  const sx = size.x > 1e-5 ? 1 / size.x : 1;
  const sy = size.y > 1e-5 ? 1 / size.y : 1;
  const sz = size.z > 1e-5 ? 1 / size.z : 1;
  geo.scale(sx, sy, sz);
  geo.computeVertexNormals();
  return geo;
}

function extrudeFlat(shape, bevelSize = 0.04, bevelThickness = 0.12) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 24
  });
  geo.rotateX(-Math.PI / 2);
  return normalizeGeo(geo);
}

/**
 * Returns normalized [X:-0.5..0.5, Z:-0.5..0.5, Y:0..1] geometry for any Changhoji ornament.
 */
export function getOrnamentGeometry(id) {
  if (extraGeoCache.has(id)) return extraGeoCache.get(id);

  let geo;
  if (id === 'kkotFlower') {
    // 8-petal Korean temple Kkot-sal flower (꽃살 연꽃)
    const s = new THREE.Shape();
    const petals = 8;
    const steps = petals * 12;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const r = 0.30 + 0.20 * Math.pow(Math.abs(Math.cos((a * petals) / 2)), 0.7);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    const flowerBase = extrudeFlat(s, 0.03, 0.14);
    const centerDome = new THREE.CylinderGeometry(0.16, 0.18, 1.15, 20);
    centerDome.translate(0, 0.575, 0);
    geo = normalizeGeo(mergeSimpleGeometries([flowerBase, centerDome]));
  } else if (id === 'plumBlossom') {
    // 5-petal traditional Korean Maehwa (매화) plum blossom
    const s = new THREE.Shape();
    const petals = 5;
    const steps = petals * 16;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2 + Math.PI / 2;
      const r = 0.25 + 0.25 * Math.pow(Math.max(0, Math.cos((a * petals) / 2)), 0.65);
      // Smooth 5-lobe rose curve
      const r2 = 0.28 + 0.22 * Math.sin(a * petals) * 0.5 + 0.11;
      const rr = Math.max(0.22, 0.32 + 0.18 * Math.cos((a - Math.PI / 2) * petals));
      const x = Math.cos(a) * rr;
      const y = Math.sin(a) * rr;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    const base = extrudeFlat(s, 0.035, 0.14);
    const center = new THREE.CylinderGeometry(0.13, 0.15, 1.12, 18);
    center.translate(0, 0.56, 0);
    geo = normalizeGeo(mergeSimpleGeometries([base, center]));
  } else if (id === 'squareFrame') {
    const s = new THREE.Shape();
    s.moveTo(-0.5, -0.5);
    s.lineTo(0.5, -0.5);
    s.lineTo(0.5, 0.5);
    s.lineTo(-0.5, 0.5);
    s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-0.30, -0.30);
    hole.lineTo(-0.30, 0.30);
    hole.lineTo(0.30, 0.30);
    hole.lineTo(0.30, -0.30);
    hole.closePath();
    s.holes.push(hole);
    geo = extrudeFlat(s, 0.025, 0.10);
  } else if (id === 'barV' || id === 'barH') {
    geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
  } else {
    // Reuse shapes from Sumaksae catalog (taegeuk, cloud, spiral, diamond, ring, star, heart)
    return getStampGeometry(id);
  }

  extraGeoCache.set(id, geo);
  return geo;
}

/**
 * Helper: Liang-Barsky 2D line segment clipping against [minX, maxX] x [minZ, maxZ].
 * Returns clipped [x1, z1, x2, z2] or null if completely outside.
 */
function clipSegment(x1, z1, x2, z2, minX, maxX, minZ, maxZ) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const p = [-dx, dx, -dz, dz];
  const q = [x1 - minX, maxX - x1, z1 - minZ, maxZ - z1];

  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-8) {
      if (q[i] < 0) return null;
    } else {
      const r = q[i] / p[i];
      if (p[i] < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [x1 + t0 * dx, z1 + t0 * dz, x1 + t1 * dx, z1 + t1 * dz];
}

/**
 * Helper: build a flat-bottomed 3D bar geometry between (x1, z1) and (x2, z2).
 */
function makeBarSegmentGeo(x1, z1, x2, z2, barWidth, barHeight) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.8) return null;

  const geo = new THREE.BoxGeometry(len, barHeight, barWidth);
  const angle = Math.atan2(-dz, dx);
  geo.rotateY(angle);
  geo.translate((x1 + x2) / 2, barHeight / 2, (z1 + z2) / 2);
  return geo;
}

/**
 * Outer rectangular Hanok window frame (flat bottom at y = 0, top at y = frameHeight).
 */
export function createWindowFrameGeometry(width, height, borderWidth, frameHeight, rounded = false) {
  const hw = width / 2;
  const hh = height / 2;
  const s = new THREE.Shape();

  if (rounded) {
    const r = Math.min(6, borderWidth * 0.9);
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  } else {
    s.moveTo(-hw, -hh);
    s.lineTo(hw, -hh);
    s.lineTo(hw, hh);
    s.lineTo(-hw, hh);
    s.closePath();
  }

  const ihw = Math.max(4, hw - borderWidth);
  const ihh = Math.max(4, hh - borderWidth);
  const hole = new THREE.Path();
  hole.moveTo(-ihw, -ihh);
  hole.lineTo(-ihw, ihh);
  hole.lineTo(ihw, ihh);
  hole.lineTo(ihw, -ihh);
  hole.closePath();
  s.holes.push(hole);

  const bevel = Math.min(0.45, borderWidth * 0.12, frameHeight * 0.15);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.5, frameHeight - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0);
  return geo;
}

/**
 * Top suncatcher / keychain hanging loop at 12 o'clock (-Z).
 */
export function createWindowLoopGeometry(height, frameHeight) {
  const outerR = 6.2;
  const innerR = 3.0;
  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.min(frameHeight, 4.0),
    bevelEnabled: false,
    curveSegments: 28
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -(height / 2 + outerR - 2.4));
  return geo;
}

/**
 * Generates the traditional Korean lattice (문살) geometry clipped cleanly inside the window frame.
 */
export function createLatticeGeometry({
  width,
  height,
  borderWidth,
  pattern,
  cols,
  rows,
  barWidth,
  barHeight
}) {
  if (pattern === 'none') return null;

  // Overlap slightly into the outer frame by 1.2mm so every bar fuses solidly for 3D printing
  const overlap = Math.min(1.4, borderWidth * 0.45);
  const innerW = Math.max(8, width - borderWidth * 2);
  const innerH = Math.max(8, height - borderWidth * 2);
  const minX = -innerW / 2 - overlap;
  const maxX = innerW / 2 + overlap;
  const minZ = -innerH / 2 - overlap;
  const maxZ = innerH / 2 + overlap;

  const segments = [];
  const addClipped = (x1, z1, x2, z2) => {
    const c = clipSegment(x1, z1, x2, z2, minX, maxX, minZ, maxZ);
    if (c) segments.push(c);
  };

  if (pattern === 'grid' || pattern === 'combo') {
    // Even vertical & horizontal Jeongja-sal (정자살) bars
    for (let i = 1; i < cols; i++) {
      const x = -innerW / 2 + (innerW * i) / cols;
      addClipped(x, minZ, x, maxZ);
    }
    for (let j = 1; j < rows; j++) {
      const z = -innerH / 2 + (innerH * j) / rows;
      addClipped(minX, z, maxX, z);
    }
  }

  if (pattern === 'ttisal') {
    // Traditional Hanok Tti-sal (띠살): evenly spaced vertical bars + grouped horizontal bands at top, middle, bottom!
    for (let i = 1; i < cols; i++) {
      const x = -innerW / 2 + (innerW * i) / cols;
      addClipped(x, minZ, x, maxZ);
    }
    const bandGap = Math.max(barWidth * 2.1, innerH * 0.065);
    const bandCenters = [-innerH * 0.34, 0, innerH * 0.34];
    for (const cz of bandCenters) {
      addClipped(minX, cz - bandGap / 2, maxX, cz - bandGap / 2);
      addClipped(minX, cz + bandGap / 2, maxX, cz + bandGap / 2);
    }
    // Extra single horizontal bar if tall
    if (rows >= 6) {
      addClipped(minX, -innerH * 0.17, maxX, -innerH * 0.17);
      addClipped(minX, innerH * 0.17, maxX, innerH * 0.17);
    }
  }

  if (pattern === 'diagonal' || pattern === 'combo') {
    // Diagonal Bit-sal (빗살) diamond lattice
    const step = Math.max(8, innerW / Math.max(2, cols));
    const span = innerW + innerH;
    const count = Math.ceil(span / step) + 2;
    for (let k = -count; k <= count; k++) {
      const offset = k * step;
      // 45° / slope
      addClipped(-span, -span + offset, span, span + offset);
      // -45° \ slope
      addClipped(-span, span + offset, span, -span + offset);
    }
  }

  if (pattern === 'hex') {
    // Traditional Korean Gwigap-sal (귀갑살 / Turtle Shell Hexagonal Lattice)
    const R = Math.max(6, innerW / (cols * 1.45));
    const dx = R * 1.5;
    const dz = R * Math.sqrt(3);
    const nx = Math.ceil(innerW / dx) + 2;
    const nz = Math.ceil(innerH / dz) + 2;

    const edgeSet = new Set();
    const addEdge = (ax, az, bx, bz) => {
      const k1 = `${Math.round(ax * 10)},${Math.round(az * 10)}`;
      const k2 = `${Math.round(bx * 10)},${Math.round(bz * 10)}`;
      const key = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
      if (edgeSet.has(key)) return;
      edgeSet.add(key);
      addClipped(ax, az, bx, bz);
    };

    for (let ix = -nx; ix <= nx; ix++) {
      for (let iz = -nz; iz <= nz; iz++) {
        const cx = ix * dx;
        const cz = iz * dz + (Math.abs(ix) % 2 === 1 ? dz / 2 : 0);
        if (Math.abs(cx) > innerW / 2 + R * 1.6 || Math.abs(cz) > innerH / 2 + R * 1.6) continue;
        for (let e = 0; e < 6; e++) {
          const a1 = (e * Math.PI) / 3;
          const a2 = ((e + 1) * Math.PI) / 3;
          addEdge(
            cx + Math.cos(a1) * R,
            cz + Math.sin(a1) * R,
            cx + Math.cos(a2) * R,
            cz + Math.sin(a2) * R
          );
        }
      }
    }
  }

  const barGeos = [];
  for (const [x1, z1, x2, z2] of segments) {
    const g = makeBarSegmentGeo(x1, z1, x2, z2, barWidth, barHeight);
    if (g) barGeos.push(g);
  }

  if (barGeos.length === 0) return null;
  return mergeSimpleGeometries(barGeos);
}

/**
 * Optional decorative center medallion ring (circle, diamond, or octagon) sitting in the lattice.
 */
export function createMedallionGeometry(style, width, height, barWidth, frameHeight) {
  if (!style || style === 'none') return null;
  const rOuter = Math.min(width, height) * 0.27;
  const rInner = Math.max(4, rOuter - Math.max(barWidth * 1.4, 3.2));

  const s = new THREE.Shape();
  const hole = new THREE.Path();

  if (style === 'circle') {
    s.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
    hole.absarc(0, 0, rInner, 0, Math.PI * 2, true);
  } else if (style === 'diamond') {
    s.moveTo(0, rOuter * 1.15);
    s.lineTo(rOuter * 1.15, 0);
    s.lineTo(0, -rOuter * 1.15);
    s.lineTo(-rOuter * 1.15, 0);
    s.closePath();

    hole.moveTo(0, rInner * 1.15);
    hole.lineTo(-rInner * 1.15, 0);
    hole.lineTo(0, -rInner * 1.15);
    hole.lineTo(rInner * 1.15, 0);
    hole.closePath();
  } else if (style === 'octagon') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const x = Math.cos(a) * rOuter;
      const y = Math.sin(a) * rOuter;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    for (let i = 7; i >= 0; i--) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const x = Math.cos(a) * rInner;
      const y = Math.sin(a) * rInner;
      if (i === 7) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
  } else {
    return null;
  }

  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(1.2, frameHeight * 0.92),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.25,
    bevelThickness: 0.25
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0);
  return geo;
}

/**
 * Thin 0.6mm printable backing sheet (optional) or visual Hanji paper plane.
 */
export function createHanjiBackingGeometry(width, height, borderWidth, thickness = 0.6) {
  const w = Math.max(10, width - borderWidth * 1.1);
  const h = Math.max(10, height - borderWidth * 1.1);
  const geo = new THREE.BoxGeometry(w, thickness, h);
  geo.translate(0, thickness / 2, 0);
  return geo;
}
