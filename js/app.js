import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  SHAPE_CATALOG,
  getShapeMeta,
  getStampGeometry,
  createBaseDiscGeometry,
  createRimRingGeometry,
  createScallopedRimGeometry,
  createKeychainLoopGeometry
} from './shapes.js';
import {
  PRESETS,
  FUN_FACTS,
  clonePreset,
  generateRandomPreset,
  makeStampId
} from './presets.js';
import { downloadSTL } from './stlExporter.js';
import { initInspirationModal } from './inspiration.js';

// ============================================================================
// Application State
// ============================================================================
const state = {
  presetKey: 'smile',
  base: {
    diameter: 70,
    thickness: 4.0,
    rimStyle: 'smooth',
    rimWidth: 5.0,
    rimHeight: 3.5,
    keychain: false
  },
  stamps: [],
  selectedId: null,
  spawnSymmetry: 'single',
  materialMode: 'giwa', // giwa | terracotta | celadon | filament
  filamentColor: '#3B82F6',
  showGrid: true,
  autoSpin: false,
  factIndex: 0
};

const history = {
  stack: [],
  index: -1
};

// ============================================================================
// Three.js Scene Setup
// ============================================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(38, 1, 1, 1000);
camera.position.set(0, 82, 82);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 3, 0);
controls.minDistance = 42;
controls.maxDistance = 220;
controls.maxPolarAngle = Math.PI * 0.485;

// Studio Lighting (warm key light + cool fill + soft rim for sculpted relief depth)
const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xc8c0b4, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.45);
keyLight.position.set(45, 95, 55);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 10;
keyLight.shadow.camera.far = 260;
const shadowBound = 65;
keyLight.shadow.camera.left = -shadowBound;
keyLight.shadow.camera.right = shadowBound;
keyLight.shadow.camera.top = shadowBound;
keyLight.shadow.camera.bottom = -shadowBound;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xd8e8ff, 0.55);
fillLight.position.set(-60, 45, -45);
scene.add(fillLight);

// Workplane Grid (Tinkercad 10mm grid feel)
const workplaneGroup = new THREE.Group();
scene.add(workplaneGroup);

const gridHelper = new THREE.GridHelper(160, 16, 0x89a8d0, 0xcfdce8);
gridHelper.position.y = -0.05;
workplaneGroup.add(gridHelper);

// Subtle shadow catcher plane
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.ShadowMaterial({ opacity: 0.14 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -0.02;
shadowPlane.receiveShadow = true;
workplaneGroup.add(shadowPlane);

// Main Sumaksae Tile Group (everything inside here is exported to STL unless exportable=false)
const tileGroup = new THREE.Group();
scene.add(tileGroup);

const baseGroup = new THREE.Group();
const stampsGroup = new THREE.Group();
const helperGroup = new THREE.Group();
tileGroup.add(baseGroup);
tileGroup.add(stampsGroup);
scene.add(helperGroup);

// Selection ring indicator (not exported)
const selectionRingGeo = new THREE.RingGeometry(0.54, 0.62, 40);
selectionRingGeo.rotateX(-Math.PI / 2);
const selectionRingMat = new THREE.MeshBasicMaterial({
  color: 0x2f80ed,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.85
});
const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
selectionRing.visible = false;
selectionRing.userData.exportable = false;
helperGroup.add(selectionRing);

// ============================================================================
// Materials
// ============================================================================
const MATERIALS_CONFIG = {
  giwa: { color: 0x5d626b, roughness: 0.78, metalness: 0.04 },
  terracotta: { color: 0xc96c4c, roughness: 0.82, metalness: 0.02 },
  celadon: { color: 0x6f9e8d, roughness: 0.36, metalness: 0.06 }
};

function makeMaterial(role, customHex = null, isSelected = false) {
  let colorHex = 0x5d626b;
  let roughness = 0.78;
  let metalness = 0.04;

  if (state.materialMode === 'filament') {
    roughness = 0.42;
    metalness = 0.05;
    colorHex = new THREE.Color(state.filamentColor).getHex();
  } else {
    const cfg = MATERIALS_CONFIG[state.materialMode] || MATERIALS_CONFIG.giwa;
    colorHex = cfg.color;
    roughness = cfg.roughness;
    metalness = cfg.metalness;
  }

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness,
    metalness,
    side: role === 'stamp' ? THREE.DoubleSide : THREE.FrontSide
  });

  if (isSelected) {
    mat.emissive = new THREE.Color(0x2f80ed);
    mat.emissiveIntensity = 0.28;
  }

  return mat;
}

// ============================================================================
// 3D Geometry Rebuilding
// ============================================================================
function disposeGroupChildren(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.geometry && !child.userData.sharedGeo) {
      child.geometry.dispose();
    }
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }
  }
}

function rebuildBase() {
  disposeGroupChildren(baseGroup);

  const { diameter, thickness, rimStyle, rimWidth, rimHeight, keychain } = state.base;
  const radius = diameter / 2;

  // 1. Flat circular base disc
  const baseGeo = createBaseDiscGeometry(diameter, thickness);
  const baseMat = makeMaterial('base');
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  baseGroup.add(baseMesh);

  // 2. Optional Keychain Loop at top (-Z)
  if (keychain) {
    const loopGeo = createKeychainLoopGeometry(diameter, thickness);
    const loopMat = makeMaterial('base');
    const loopMesh = new THREE.Mesh(loopGeo, loopMat);
    loopMesh.castShadow = true;
    loopMesh.receiveShadow = true;
    baseGroup.add(loopMesh);
  }

  // 3. Outer Rim
  if (rimStyle !== 'none') {
    const rimMat = makeMaterial('rim');

    if (rimStyle === 'smooth' || rimStyle === 'pearls') {
      const ringGeo = createRimRingGeometry(radius, rimWidth, rimHeight, thickness);
      const ringMesh = new THREE.Mesh(ringGeo, rimMat);
      ringMesh.castShadow = true;
      ringMesh.receiveShadow = true;
      baseGroup.add(ringMesh);
    }

    if (rimStyle === 'pearls') {
      // Traditional Yeonjumun (연주문) pearl dots ringing the inner edge of the rim
      const pearlCount = Math.round(diameter * 0.34);
      const pearlR = Math.max(1.3, Math.min(2.3, rimWidth * 0.34));
      const ringR = radius - rimWidth - pearlR * 1.15;
      const beadGeo = getStampGeometry('bead');
      const pearlMat = makeMaterial('rim');

      for (let i = 0; i < pearlCount; i++) {
        const a = (i / pearlCount) * Math.PI * 2;
        const m = new THREE.Mesh(beadGeo, pearlMat);
        m.userData.sharedGeo = true;
        m.scale.set(pearlR * 2, Math.min(rimHeight * 0.78, 2.6), pearlR * 2);
        m.position.set(Math.cos(a) * ringR, thickness - 0.35, Math.sin(a) * ringR);
        m.castShadow = true;
        m.receiveShadow = true;
        baseGroup.add(m);
      }
    }

    if (rimStyle === 'scalloped') {
      const scalGeo = createScallopedRimGeometry(radius, rimWidth, rimHeight, thickness, 16);
      const scalMesh = new THREE.Mesh(scalGeo, rimMat);
      scalMesh.castShadow = true;
      scalMesh.receiveShadow = true;
      baseGroup.add(scalMesh);
    }

    if (rimStyle === 'double') {
      const outerW = Math.max(2.0, rimWidth * 0.55);
      const outerGeo = createRimRingGeometry(radius, outerW, rimHeight, thickness);
      const outerMesh = new THREE.Mesh(outerGeo, rimMat);
      outerMesh.castShadow = true;
      outerMesh.receiveShadow = true;
      baseGroup.add(outerMesh);

      const innerRadius = radius - outerW - 2.0;
      const innerW = Math.max(1.8, rimWidth * 0.42);
      const innerGeo = createRimRingGeometry(innerRadius, innerW, rimHeight * 0.75, thickness);
      const innerMesh = new THREE.Mesh(innerGeo, makeMaterial('rim'));
      innerMesh.castShadow = true;
      innerMesh.receiveShadow = true;
      baseGroup.add(innerMesh);
    }
  }
}

function getSymmetryCopies(stamp) {
  const rad = (stamp.rotation * Math.PI) / 180;
  const copies = [];

  if (stamp.symmetry === 'single') {
    copies.push({ x: stamp.x, z: stamp.z, rotY: rad, mirrorX: false, angle: 0 });
  } else if (stamp.symmetry === 'mirror') {
    copies.push({ x: stamp.x, z: stamp.z, rotY: rad, mirrorX: false, angle: 0 });
    if (Math.abs(stamp.x) > 0.35) {
      copies.push({ x: -stamp.x, z: stamp.z, rotY: -rad, mirrorX: true, angle: 0 });
    }
  } else {
    const countMap = { radial4: 4, radial6: 6, radial8: 8, radial12: 12 };
    const n = countMap[stamp.symmetry] || 6;
    for (let i = 0; i < n; i++) {
      const theta = (i / n) * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const cx = stamp.x * cos + stamp.z * sin;
      const cz = -stamp.x * sin + stamp.z * cos;
      copies.push({ x: cx, z: cz, rotY: rad + theta, mirrorX: false, angle: theta });
    }
  }
  return copies;
}

function rebuildStamps() {
  disposeGroupChildren(stampsGroup);

  const embed = 0.45;
  const baseTop = state.base.thickness;

  for (const stamp of state.stamps) {
    const geo = getStampGeometry(stamp.shape);
    const isSelected = stamp.id === state.selectedId;
    const mat = makeMaterial('stamp', stamp.color, isSelected);
    const copies = getSymmetryCopies(stamp);

    copies.forEach((copy, idx) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.sharedGeo = true;
      mesh.userData.stampId = stamp.id;
      mesh.userData.copyIndex = idx;
      mesh.userData.copyAngle = copy.angle;
      mesh.userData.isMirroredCopy = copy.mirrorX;

      mesh.position.set(copy.x, baseTop - embed, copy.z);
      mesh.rotation.y = copy.rotY;
      mesh.scale.set(
        copy.mirrorX ? -stamp.sizeX : stamp.sizeX,
        stamp.height + embed,
        stamp.sizeZ
      );

      mesh.castShadow = true;
      mesh.receiveShadow = true;
      stampsGroup.add(mesh);
    });
  }

  updateSelectionRing();
  updatePrintBadge();
}

function updateSelectionRing() {
  const stamp = state.stamps.find((s) => s.id === state.selectedId);
  if (!stamp) {
    selectionRing.visible = false;
    return;
  }
  selectionRing.visible = true;
  const ringScale = Math.max(stamp.sizeX, stamp.sizeZ) * 1.18 + 2.5;
  selectionRing.scale.set(ringScale, 1, ringScale);
  selectionRing.position.set(stamp.x, state.base.thickness + 0.12, stamp.z);
}

function rebuildAll3D() {
  rebuildBase();
  rebuildStamps();
}

function updatePrintBadge() {
  const { diameter, thickness, rimStyle, rimHeight, keychain } = state.base;
  let maxRelief = rimStyle === 'none' ? 0 : rimHeight;
  for (const s of state.stamps) {
    if (s.height > maxRelief) maxRelief = s.height;
  }
  const totalH = (thickness + maxRelief).toFixed(1);
  const lengthY = keychain ? diameter + 10 : diameter;
  document.getElementById('print-dims').textContent = `${diameter} × ${lengthY} × ${totalH} mm`;
}

// ============================================================================
// History (Undo / Redo)
// ============================================================================
function snapshotState() {
  return JSON.stringify({
    base: state.base,
    stamps: state.stamps
  });
}

function pushHistory() {
  const snap = snapshotState();
  if (history.stack[history.index] === snap) return;
  history.stack = history.stack.slice(0, history.index + 1);
  history.stack.push(snap);
  if (history.stack.length > 40) history.stack.shift();
  history.index = history.stack.length - 1;
  updateUndoRedoButtons();
}

function undo() {
  if (history.index <= 0) return;
  history.index--;
  restoreSnapshot(history.stack[history.index]);
}

function redo() {
  if (history.index >= history.stack.length - 1) return;
  history.index++;
  restoreSnapshot(history.stack[history.index]);
}

function restoreSnapshot(snap) {
  const parsed = JSON.parse(snap);
  state.base = parsed.base;
  state.stamps = parsed.stamps;
  if (!state.stamps.some((s) => s.id === state.selectedId)) {
    state.selectedId = null;
  }
  syncBaseUI();
  syncInspectorUI();
  renderPartsList();
  rebuildAll3D();
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  document.getElementById('btn-undo').disabled = history.index <= 0;
  document.getElementById('btn-redo').disabled = history.index >= history.stack.length - 1;
}

// ============================================================================
// Direct 3D Raycast Selection & Dragging
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const planeHit = new THREE.Vector3();

let dragState = null;

function setPointerFromEvent(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(stampsGroup.children, false);
  if (hits.length > 0) {
    const hitMesh = hits[0].object;
    const stampId = hitMesh.userData.stampId;
    const stamp = state.stamps.find((s) => s.id === stampId);
    if (!stamp) return;

    selectStamp(stampId);

    // Prepare plane dragging on the tile surface
    dragPlane.set(new THREE.Vector3(0, 1, 0), -state.base.thickness);
    if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
      controls.enabled = false;
      container.classList.add('dragging-shape');
      dragState = {
        stamp,
        copyAngle: hitMesh.userData.copyAngle || 0,
        isMirroredCopy: !!hitMesh.userData.isMirroredCopy,
        offsetX: hitMesh.position.x - planeHit.x,
        offsetZ: hitMesh.position.z - planeHit.z,
        moved: false
      };
    }
  } else {
    // Check if they clicked on the base disc vs background; deselect if click wasn't an orbit drag
    dragState = { pendingDeselect: true, startX: e.clientX, startY: e.clientY };
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointer, camera);

  if (dragState && dragState.stamp) {
    if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
      let cx = planeHit.x + dragState.offsetX;
      let cz = planeHit.z + dragState.offsetZ;

      // Clamp comfortably inside the tile face
      const maxR = Math.max(8, state.base.diameter / 2 - state.base.rimWidth * 0.65);
      const dist = Math.hypot(cx, cz);
      if (dist > maxR) {
        cx = (cx / dist) * maxR;
        cz = (cz / dist) * maxR;
      }

      // Map back from grabbed symmetry copy to primary stamp coordinates
      let px = cx;
      let pz = cz;
      if (dragState.isMirroredCopy) {
        px = -cx;
      } else if (dragState.copyAngle !== 0) {
        const theta = -dragState.copyAngle;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);
        px = cx * cos + cz * sin;
        pz = -cx * sin + cz * cos;
      }

      // Gentle snap to center (0, 0) when very close!
      if (Math.hypot(px, pz) < 1.6) {
        px = 0;
        pz = 0;
      }

      dragState.stamp.x = Number(px.toFixed(2));
      dragState.stamp.z = Number(pz.toFixed(2));
      dragState.moved = true;
      rebuildStamps();
    }
    return;
  }

  // Hover cursor feedback
  const hits = raycaster.intersectObjects(stampsGroup.children, false);
  container.classList.toggle('hovering-shape', hits.length > 0);
});

window.addEventListener('pointerup', (e) => {
  if (!dragState) return;
  if (dragState.stamp) {
    controls.enabled = true;
    container.classList.remove('dragging-shape');
    if (dragState.moved) {
      pushHistory();
    }
  } else if (dragState.pendingDeselect) {
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (dist < 4 && state.selectedId) {
      selectStamp(null);
    }
  }
  dragState = null;
});

// ============================================================================
// Camera Presets & Smooth Animation
// ============================================================================
let cameraTween = null;

function animateCameraTo(pos, target = new THREE.Vector3(0, 3, 0)) {
  cameraTween = {
    startPos: camera.position.clone(),
    endPos: pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: target.clone(),
    t: 0
  };
}

document.getElementById('cam-3d').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 82, 82));
});
document.getElementById('cam-top').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 118, 0.5));
});
document.getElementById('cam-side').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 26, 108));
});
document.getElementById('cam-spin').addEventListener('click', () => {
  state.autoSpin = !state.autoSpin;
  document.getElementById('inp-spin').checked = state.autoSpin;
  document.getElementById('cam-spin').classList.toggle('active', state.autoSpin);
});

// ============================================================================
// UI Population & Bindings
// ============================================================================
function buildShapePalette() {
  const paletteEl = document.getElementById('shape-palette-container');
  const groups = [
    { key: 'traditional', label: 'Traditional Korean Motifs' },
    { key: 'taegeukgi', label: 'Taegeukgi (태극기)' },
    { key: 'face', label: 'Face & Character Parts' },
    { key: 'basic', label: 'Basic 3D Shapes' }
  ];

  paletteEl.innerHTML = '';
  for (const grp of groups) {
    const card = document.createElement('div');
    card.className = 'section-card';
    card.innerHTML = `<div class="shape-group-title">${grp.label}</div><div class="shape-grid"></div>`;
    const grid = card.querySelector('.shape-grid');

    for (const shape of SHAPE_CATALOG.filter((s) => s.category === grp.key)) {
      const btn = document.createElement('button');
      btn.className = 'shape-btn';
      btn.innerHTML = `
        <span class="shape-emoji">${shape.icon}</span>
        <div>
          <div class="shape-label-main">${shape.name}</div>
          <div class="shape-label-ko">${shape.ko}</div>
        </div>
      `;
      btn.addEventListener('click', () => spawnShape(shape.id));
      grid.appendChild(btn);
    }
    paletteEl.appendChild(card);
  }
}

function spawnShape(shapeId) {
  const meta = getShapeMeta(shapeId);
  const sym = state.spawnSymmetry;

  // Smart initial placement so radial/mirror shapes immediately look awesome!
  let x = 0;
  let z = 0;
  if (sym === 'mirror') {
    x = 12;
    z = -6;
  } else if (sym.startsWith('radial')) {
    x = 0;
    z = -17;
  } else {
    // Slight jitter if center already has a shape so new shape is visible
    const occupiedCenter = state.stamps.some((s) => Math.hypot(s.x, s.z) < 4);
    if (occupiedCenter) {
      x = (Math.random() - 0.5) * 14;
      z = (Math.random() - 0.5) * 14;
    }
  }

  const newStamp = {
    id: makeStampId(),
    shape: shapeId,
    x: Number(x.toFixed(1)),
    z: Number(z.toFixed(1)),
    sizeX: meta.defaultSize[0],
    sizeZ: meta.defaultSize[1],
    height: meta.defaultHeight,
    rotation: 0,
    symmetry: sym,
    color: meta.color
  };

  state.stamps.push(newStamp);
  selectStamp(newStamp.id);
  rebuildStamps();
  renderPartsList();
  pushHistory();
  showToast(`Added ${meta.icon} ${meta.name}! Drag it on the tile.`);
}

function selectStamp(id) {
  state.selectedId = id;
  syncInspectorUI();
  renderPartsList();
  rebuildStamps();
}

function syncInspectorUI() {
  const stamp = state.stamps.find((s) => s.id === state.selectedId);
  const card = document.getElementById('inspector-card');
  const empty = document.getElementById('inspector-empty');

  if (!stamp) {
    card.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  card.classList.remove('hidden');
  empty.classList.add('hidden');

  const meta = getShapeMeta(stamp.shape);
  document.getElementById('insp-icon').textContent = meta.icon;
  document.getElementById('insp-name').textContent = meta.name;
  document.getElementById('insp-ko').textContent = meta.ko;

  document.getElementById('inp-size-x').value = stamp.sizeX;
  document.getElementById('val-size-x').textContent = `${stamp.sizeX.toFixed(1)} mm`;

  document.getElementById('inp-size-z').value = stamp.sizeZ;
  document.getElementById('val-size-z').textContent = `${stamp.sizeZ.toFixed(1)} mm`;

  document.getElementById('inp-height').value = stamp.height;
  document.getElementById('val-height').textContent = `${stamp.height.toFixed(1)} mm`;

  document.getElementById('inp-rot').value = stamp.rotation;
  document.getElementById('val-rot').textContent = `${Math.round(stamp.rotation)}°`;

  document.querySelectorAll('#insp-symmetry-grid .sym-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sym === stamp.symmetry);
  });
}

function renderPartsList() {
  const list = document.getElementById('parts-list');
  document.getElementById('parts-count').textContent = state.stamps.length;

  if (state.stamps.length === 0) {
    list.innerHTML = `<div style="font-size:12px;color:#8c8578;text-align:center;padding:10px;">No shapes yet! Click a shape on the left to add one.</div>`;
    return;
  }

  const symLabels = {
    single: '1×',
    mirror: '2×',
    radial4: '4×',
    radial6: '6×',
    radial8: '8×',
    radial12: '12×'
  };

  list.innerHTML = '';
  state.stamps.forEach((stamp) => {
    const meta = getShapeMeta(stamp.shape);
    const row = document.createElement('div');
    row.className = `part-item ${stamp.id === state.selectedId ? 'active' : ''}`;
    row.innerHTML = `
      <div class="part-left">
        <span>${meta.icon}</span>
        <span>${meta.name}</span>
      </div>
      <span class="part-sym-tag">${symLabels[stamp.symmetry] || '1×'}</span>
    `;
    row.addEventListener('click', () => selectStamp(stamp.id));
    list.appendChild(row);
  });
}

function syncBaseUI() {
  const b = state.base;
  document.getElementById('inp-diameter').value = b.diameter;
  document.getElementById('val-diameter').textContent = `${b.diameter} mm`;

  document.getElementById('inp-thickness').value = b.thickness;
  document.getElementById('val-thickness').textContent = `${b.thickness.toFixed(1)} mm`;

  document.getElementById('inp-rim-width').value = b.rimWidth;
  document.getElementById('val-rim-width').textContent = `${b.rimWidth.toFixed(1)} mm`;

  document.getElementById('inp-rim-height').value = b.rimHeight;
  document.getElementById('val-rim-height').textContent = `${b.rimHeight.toFixed(1)} mm`;

  document.getElementById('inp-keychain').checked = !!b.keychain;

  document.querySelectorAll('#rim-style-grid .rim-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.rim === b.rimStyle);
  });
}

// Left Panel Tabs
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
  });
});

// Spawn Symmetry Buttons
const symFriendlyNames = {
  single: '1× Single',
  mirror: '2× Mirror',
  radial4: '4× Ring',
  radial6: '6× Ring',
  radial8: '8× Ring',
  radial12: '12× Ring'
};

document.querySelectorAll('#spawn-symmetry-grid .sym-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.spawnSymmetry = btn.dataset.sym;
    document.querySelectorAll('#spawn-symmetry-grid .sym-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('active-symmetry-label').textContent = symFriendlyNames[state.spawnSymmetry];
  });
});

// Base & Rim Sliders
function bindBaseSlider(inputId, prop, labelId, suffix, decimals = 0) {
  const el = document.getElementById(inputId);
  el.addEventListener('input', () => {
    state.base[prop] = parseFloat(el.value);
    document.getElementById(labelId).textContent = `${state.base[prop].toFixed(decimals)} ${suffix}`;
    rebuildAll3D();
  });
  el.addEventListener('change', () => pushHistory());
}

bindBaseSlider('inp-diameter', 'diameter', 'val-diameter', 'mm', 0);
bindBaseSlider('inp-thickness', 'thickness', 'val-thickness', 'mm', 1);
bindBaseSlider('inp-rim-width', 'rimWidth', 'val-rim-width', 'mm', 1);
bindBaseSlider('inp-rim-height', 'rimHeight', 'val-rim-height', 'mm', 1);

document.getElementById('inp-keychain').addEventListener('change', (e) => {
  state.base.keychain = e.target.checked;
  rebuildAll3D();
  pushHistory();
});

document.querySelectorAll('#rim-style-grid .rim-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.base.rimStyle = btn.dataset.rim;
    syncBaseUI();
    rebuildAll3D();
    pushHistory();
  });
});

// Inspector Controls
function bindInspectorSlider(inputId, prop, labelId, suffix, decimals = 1) {
  const el = document.getElementById(inputId);
  el.addEventListener('input', () => {
    const stamp = state.stamps.find((s) => s.id === state.selectedId);
    if (!stamp) return;
    stamp[prop] = parseFloat(el.value);
    document.getElementById(labelId).textContent = `${stamp[prop].toFixed(decimals)}${suffix}`;
    rebuildStamps();
  });
  el.addEventListener('change', () => pushHistory());
}

bindInspectorSlider('inp-size-x', 'sizeX', 'val-size-x', ' mm', 1);
bindInspectorSlider('inp-size-z', 'sizeZ', 'val-size-z', ' mm', 1);
bindInspectorSlider('inp-height', 'height', 'val-height', ' mm', 1);
bindInspectorSlider('inp-rot', 'rotation', 'val-rot', '°', 0);

document.querySelectorAll('#insp-symmetry-grid .sym-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const stamp = state.stamps.find((s) => s.id === state.selectedId);
    if (!stamp) return;
    stamp.symmetry = btn.dataset.sym;
    // If switching to mirror/radial while at exact (0,0), nudge slightly so user sees the symmetry!
    if (stamp.symmetry === 'mirror' && Math.abs(stamp.x) < 1) stamp.x = 11;
    if (stamp.symmetry.startsWith('radial') && Math.hypot(stamp.x, stamp.z) < 2) stamp.z = -16;
    syncInspectorUI();
    renderPartsList();
    rebuildStamps();
    pushHistory();
  });
});

document.getElementById('btn-center-stamp').addEventListener('click', () => {
  const stamp = state.stamps.find((s) => s.id === state.selectedId);
  if (!stamp) return;
  stamp.x = 0;
  stamp.z = 0;
  rebuildStamps();
  pushHistory();
});

document.getElementById('btn-rotate-45').addEventListener('click', () => {
  const stamp = state.stamps.find((s) => s.id === state.selectedId);
  if (!stamp) return;
  let r = stamp.rotation + 45;
  if (r > 180) r -= 360;
  stamp.rotation = r;
  syncInspectorUI();
  rebuildStamps();
  pushHistory();
});

document.getElementById('btn-dup-stamp').addEventListener('click', () => {
  const stamp = state.stamps.find((s) => s.id === state.selectedId);
  if (!stamp) return;
  const copy = {
    ...stamp,
    id: makeStampId(),
    x: Number((stamp.x + 4).toFixed(1)),
    z: Number((stamp.z + 4).toFixed(1))
  };
  state.stamps.push(copy);
  selectStamp(copy.id);
  renderPartsList();
  rebuildStamps();
  pushHistory();
  showToast('Duplicated shape!');
});

function deleteSelectedStamp() {
  if (!state.selectedId) return;
  state.stamps = state.stamps.filter((s) => s.id !== state.selectedId);
  state.selectedId = null;
  syncInspectorUI();
  renderPartsList();
  rebuildStamps();
  pushHistory();
}

document.getElementById('btn-delete-stamp').addEventListener('click', deleteSelectedStamp);

document.getElementById('btn-clear-stamps').addEventListener('click', () => {
  if (state.stamps.length === 0) return;
  state.stamps = [];
  state.selectedId = null;
  syncInspectorUI();
  renderPartsList();
  rebuildStamps();
  pushHistory();
  showToast('Cleared all shapes — ready to design!');
});

// Look & Material Controls
document.querySelectorAll('#material-grid .mat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.materialMode = btn.dataset.mat;
    document.querySelectorAll('#material-grid .mat-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('filament-picker').classList.toggle('hidden', state.materialMode !== 'filament');
    rebuildAll3D();
  });
});

document.querySelectorAll('#filament-colors .color-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    state.filamentColor = dot.dataset.color;
    document.getElementById('filament-preview-swatch').style.background = state.filamentColor;
    document.querySelectorAll('#filament-colors .color-dot').forEach((d) => d.classList.remove('active'));
    dot.classList.add('active');
    rebuildAll3D();
  });
});

document.getElementById('inp-grid').addEventListener('change', (e) => {
  state.showGrid = e.target.checked;
  gridHelper.visible = state.showGrid;
});

document.getElementById('inp-spin').addEventListener('change', (e) => {
  state.autoSpin = e.target.checked;
  document.getElementById('cam-spin').classList.toggle('active', state.autoSpin);
});

// Presets & Randomizer
function loadPreset(key) {
  const data = clonePreset(key);
  state.presetKey = key;
  state.base = data.base;
  state.stamps = data.stamps;
  state.selectedId = null;

  document.querySelectorAll('.preset-btn[data-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === key);
  });

  syncBaseUI();
  syncInspectorUI();
  renderPartsList();
  rebuildAll3D();
  pushHistory();
}

document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    loadPreset(btn.dataset.preset);
    showToast(`Loaded ${PRESETS[btn.dataset.preset].label} (${PRESETS[btn.dataset.preset].ko})!`);
  });
});

document.getElementById('btn-surprise').addEventListener('click', () => {
  const data = generateRandomPreset();
  state.presetKey = 'custom';
  state.base = data.base;
  state.stamps = data.stamps;
  state.selectedId = null;
  document.querySelectorAll('.preset-btn[data-preset]').forEach((b) => b.classList.remove('active'));
  syncBaseUI();
  syncInspectorUI();
  renderPartsList();
  rebuildAll3D();
  pushHistory();
  showToast(`🎲 Surprise: ${data.name || 'Custom Sumaksae'}! Tweak any shape you like.`);
});

// Undo / Redo & Keyboard Shortcuts
document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    redo();
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (state.selectedId) {
      e.preventDefault();
      deleteSelectedStamp();
    }
  } else if (e.key === 'Escape') {
    selectStamp(null);
  }
});

// Fun Facts Ticker
document.getElementById('btn-next-fact').addEventListener('click', () => {
  state.factIndex = (state.factIndex + 1) % FUN_FACTS.length;
  document.getElementById('fun-fact-text').textContent = FUN_FACTS[state.factIndex];
});

// ============================================================================
// Export STL & Snapshot
// ============================================================================
function triggerSTLExport() {
  const prevSel = state.selectedId;
  if (prevSel) {
    selectionRing.visible = false;
  }
  const filename = `sumaksae-${state.presetKey || 'design'}-${state.base.diameter}mm.stl`;
  downloadSTL(tileGroup, filename);
  if (prevSel) {
    selectionRing.visible = true;
  }
  showToast(`⬇️ Downloaded ${filename}! Ready for 3D printing.`);
}

document.getElementById('btn-export-stl').addEventListener('click', triggerSTLExport);

document.getElementById('btn-snapshot').addEventListener('click', () => {
  const prevVisible = selectionRing.visible;
  selectionRing.visible = false;
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  selectionRing.visible = prevVisible;

  const a = document.createElement('a');
  a.href = url;
  a.download = `sumaksae-${state.presetKey || 'design'}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('📸 Saved snapshot image!');
});

// Toast Helper
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}

// ============================================================================
// Resize & Animation Loop
// ============================================================================
function handleResize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

window.addEventListener('resize', handleResize);
new ResizeObserver(handleResize).observe(container);

function animate() {
  requestAnimationFrame(animate);

  if (cameraTween) {
    cameraTween.t = Math.min(1, cameraTween.t + 0.08);
    const ease = 1 - Math.pow(1 - cameraTween.t, 3);
    camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, ease);
    controls.target.lerpVectors(cameraTween.startTarget, cameraTween.endTarget, ease);
    if (cameraTween.t >= 1) cameraTween = null;
  }

  if (state.autoSpin && !dragState) {
    tileGroup.rotation.y += 0.008;
    helperGroup.rotation.y = tileGroup.rotation.y;
  } else if (tileGroup.rotation.y !== 0 && dragState && dragState.stamp) {
    // Reset turntable spin when user starts editing a shape
    tileGroup.rotation.y = 0;
    helperGroup.rotation.y = 0;
  }

  controls.update();
  renderer.render(scene, camera);
}

// ============================================================================
// Boot!
// ============================================================================
buildShapePalette();
loadPreset('smile');
initInspirationModal({
  onSelectPreset: (key) => {
    loadPreset(key);
    showToast(`Loaded ${PRESETS[key].label} (${PRESETS[key].ko})!`);
  },
  showToast
});
handleResize();
animate();
