import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ORNAMENT_CATALOG,
  getOrnamentMeta,
  getOrnamentGeometry,
  createWindowFrameGeometry,
  createWindowLoopGeometry,
  createLatticeGeometry,
  createMedallionGeometry,
  createHanjiBackingGeometry
} from './changhojiGeometry.js';
import {
  CHANGHOJI_PRESETS,
  CHANGHOJI_FACTS,
  cloneChanghojiPreset,
  generateRandomChanghoji,
  makeOrnId
} from './changhojiPresets.js';
import { initChanghojiInspiration } from './changhojiInspiration.js';
import { initExportModal } from './exportModal.js';

// ============================================================================
// Application State
// ============================================================================
const state = {
  presetKey: 'kkotsal',
  frame: {
    width: 66,
    height: 94,
    borderWidth: 5.5,
    frameHeight: 4.6,
    rounded: false,
    loop: false,
    printableBacking: false
  },
  lattice: {
    pattern: 'diagonal',
    cols: 3,
    rows: 5,
    barWidth: 2.2,
    barHeight: 3.2,
    medallion: 'diamond'
  },
  ornaments: [],
  selectedId: null,
  spawnSymmetry: 'single',
  materialMode: 'pine', // pine | walnut | dancheong | celadon | filament
  filamentColor: '#3B82F6',
  showHanji: true,
  lanternGlow: false,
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
const viewportWrap = document.getElementById('viewport-wrap');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(38, 1, 1, 1000);
camera.position.set(0, 102, 96);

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
controls.target.set(0, 2, 0);
controls.minDistance = 48;
controls.maxDistance = 260;
controls.maxPolarAngle = Math.PI * 0.485;

// Lighting
const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xc8c0b4, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.4);
keyLight.position.set(50, 105, 60);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 10;
keyLight.shadow.camera.far = 280;
const sb = 80;
keyLight.shadow.camera.left = -sb;
keyLight.shadow.camera.right = sb;
keyLight.shadow.camera.top = sb;
keyLight.shadow.camera.bottom = -sb;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xd8e8ff, 0.52);
fillLight.position.set(-60, 45, -50);
scene.add(fillLight);

// Warm lantern point light underneath when Lantern Glow is enabled
const lanternLight = new THREE.PointLight(0xffae42, 0, 180, 1.5);
lanternLight.position.set(0, -14, 0);
scene.add(lanternLight);

// Workplane Grid
const gridHelper = new THREE.GridHelper(180, 18, 0x89a8d0, 0xcfdce8);
gridHelper.position.y = -0.05;
scene.add(gridHelper);

const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(280, 280),
  new THREE.ShadowMaterial({ opacity: 0.14 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -0.02;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// Main Exportable Screen Group
const screenGroup = new THREE.Group();
scene.add(screenGroup);

const frameGroup = new THREE.Group();
const latticeGroup = new THREE.Group();
const ornamentsGroup = new THREE.Group();
const paperGroup = new THREE.Group();
const helperGroup = new THREE.Group();

screenGroup.add(frameGroup);
screenGroup.add(latticeGroup);
screenGroup.add(ornamentsGroup);
screenGroup.add(paperGroup);
scene.add(helperGroup);

// Selection Indicator Ring
const selRingGeo = new THREE.RingGeometry(0.54, 0.62, 40);
selRingGeo.rotateX(-Math.PI / 2);
const selRingMat = new THREE.MeshBasicMaterial({
  color: 0x2f80ed,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.88
});
const selectionRing = new THREE.Mesh(selRingGeo, selRingMat);
selectionRing.visible = false;
selectionRing.userData.exportable = false;
helperGroup.add(selectionRing);

// ============================================================================
// Materials
// ============================================================================
const WOOD_MATERIALS = {
  pine: { color: 0xc58f59, roughness: 0.72, metalness: 0.02 },
  walnut: { color: 0x5c3d28, roughness: 0.68, metalness: 0.04 },
  dancheong: { color: 0xb94132, roughness: 0.56, metalness: 0.04 },
  celadon: { color: 0x6f9e8d, roughness: 0.36, metalness: 0.06 }
};

function makeWoodMaterial(isOrnament = false, isSelected = false) {
  let colorHex;
  let roughness;
  let metalness;

  if (state.materialMode === 'filament') {
    colorHex = new THREE.Color(state.filamentColor).getHex();
    roughness = 0.42;
    metalness = 0.05;
  } else {
    const cfg = WOOD_MATERIALS[state.materialMode] || WOOD_MATERIALS.pine;
    colorHex = cfg.color;
    roughness = cfg.roughness;
    metalness = cfg.metalness;
  }

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness,
    metalness,
    side: isOrnament ? THREE.DoubleSide : THREE.FrontSide
  });

  if (isSelected) {
    mat.emissive = new THREE.Color(0x2f80ed);
    mat.emissiveIntensity = 0.30;
  }
  return mat;
}

function makeHanjiMaterial() {
  if (state.lanternGlow) {
    return new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: 0xffb347,
      emissiveIntensity: 0.85,
      roughness: 0.9,
      metalness: 0.0,
      transparent: !state.frame.printableBacking,
      opacity: state.frame.printableBacking ? 1.0 : 0.94
    });
  }
  return new THREE.MeshStandardMaterial({
    color: 0xfbf5e6,
    emissive: 0xfff4d6,
    emissiveIntensity: 0.08,
    roughness: 0.92,
    metalness: 0.0,
    transparent: !state.frame.printableBacking,
    opacity: state.frame.printableBacking ? 1.0 : 0.86
  });
}

// ============================================================================
// 3D Geometry Rebuilding
// ============================================================================
function disposeGroup(group) {
  while (group.children.length > 0) {
    const c = group.children[0];
    group.remove(c);
    if (c.geometry && !c.userData.sharedGeo) c.geometry.dispose();
    if (c.material) {
      if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
      else c.material.dispose();
    }
  }
}

function rebuildFrameAndLattice() {
  disposeGroup(frameGroup);
  disposeGroup(latticeGroup);
  disposeGroup(paperGroup);

  const f = state.frame;
  const l = state.lattice;
  const mat = makeWoodMaterial(false, false);

  // Outer frame
  const frameGeo = createWindowFrameGeometry(f.width, f.height, f.borderWidth, f.frameHeight, f.rounded);
  const frameMesh = new THREE.Mesh(frameGeo, mat);
  frameMesh.castShadow = true;
  frameMesh.receiveShadow = true;
  frameGroup.add(frameMesh);

  // Optional hanging loop
  if (f.loop) {
    const loopGeo = createWindowLoopGeometry(f.height, f.frameHeight);
    const loopMesh = new THREE.Mesh(loopGeo, makeWoodMaterial(false, false));
    loopMesh.castShadow = true;
    loopMesh.receiveShadow = true;
    frameGroup.add(loopMesh);
  }

  // Lattice bars
  const latGeo = createLatticeGeometry({
    width: f.width,
    height: f.height,
    borderWidth: f.borderWidth,
    pattern: l.pattern,
    cols: l.cols,
    rows: l.rows,
    barWidth: l.barWidth,
    barHeight: l.barHeight
  });
  if (latGeo) {
    const latMesh = new THREE.Mesh(latGeo, makeWoodMaterial(false, false));
    latMesh.castShadow = true;
    latMesh.receiveShadow = true;
    latticeGroup.add(latMesh);
  }

  // Optional Center Medallion
  const medGeo = createMedallionGeometry(l.medallion, f.width, f.height, l.barWidth, f.frameHeight);
  if (medGeo) {
    const medMesh = new THREE.Mesh(medGeo, makeWoodMaterial(false, false));
    medMesh.castShadow = true;
    medMesh.receiveShadow = true;
    latticeGroup.add(medMesh);
  }

  // Hanji Paper Preview OR Printable Thin 0.6mm Backing
  if (f.printableBacking) {
    const backGeo = createHanjiBackingGeometry(f.width, f.height, f.borderWidth, 0.6);
    const backMesh = new THREE.Mesh(backGeo, makeHanjiMaterial());
    backMesh.receiveShadow = true;
    backMesh.userData.exportable = true;
    paperGroup.add(backMesh);
  } else if (state.showHanji) {
    const paperGeo = createHanjiBackingGeometry(f.width, f.height, f.borderWidth, 0.35);
    const paperMesh = new THREE.Mesh(paperGeo, makeHanjiMaterial());
    paperMesh.receiveShadow = true;
    paperMesh.userData.exportable = false; // preview only!
    paperGroup.add(paperMesh);
  }
}

function getOrnamentCopies(orn) {
  const rad = (orn.rotation * Math.PI) / 180;
  const copies = [];
  if (orn.symmetry === 'single') {
    copies.push({ x: orn.x, z: orn.z, rotY: rad, sx: 1, sz: 1 });
  } else if (orn.symmetry === 'mirrorX') {
    copies.push({ x: orn.x, z: orn.z, rotY: rad, sx: 1, sz: 1 });
    if (Math.abs(orn.x) > 0.4) {
      copies.push({ x: -orn.x, z: orn.z, rotY: -rad, sx: -1, sz: 1 });
    }
  } else if (orn.symmetry === 'mirrorZ') {
    copies.push({ x: orn.x, z: orn.z, rotY: rad, sx: 1, sz: 1 });
    if (Math.abs(orn.z) > 0.4) {
      copies.push({ x: orn.x, z: -orn.z, rotY: -rad, sx: 1, sz: -1 });
    }
  } else if (orn.symmetry === 'corners4') {
    copies.push({ x: orn.x, z: orn.z, rotY: rad, sx: 1, sz: 1 });
    if (Math.abs(orn.x) > 0.4) {
      copies.push({ x: -orn.x, z: orn.z, rotY: -rad, sx: -1, sz: 1 });
    }
    if (Math.abs(orn.z) > 0.4) {
      copies.push({ x: orn.x, z: -orn.z, rotY: -rad, sx: 1, sz: -1 });
    }
    if (Math.abs(orn.x) > 0.4 && Math.abs(orn.z) > 0.4) {
      copies.push({ x: -orn.x, z: -orn.z, rotY: rad, sx: -1, sz: -1 });
    }
  }
  return copies;
}

function rebuildOrnaments() {
  disposeGroup(ornamentsGroup);

  for (const orn of state.ornaments) {
    const geo = getOrnamentGeometry(orn.shape);
    const isSelected = orn.id === state.selectedId;
    const mat = makeWoodMaterial(true, isSelected);
    const copies = getOrnamentCopies(orn);

    copies.forEach((copy) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.sharedGeo = true;
      mesh.userData.ornId = orn.id;
      mesh.userData.sx = copy.sx;
      mesh.userData.sz = copy.sz;

      mesh.position.set(copy.x, 0, copy.z);
      mesh.rotation.y = copy.rotY;
      mesh.scale.set(copy.sx * orn.sizeX, orn.height, copy.sz * orn.sizeZ);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      ornamentsGroup.add(mesh);
    });
  }

  updateSelectionRing();
  updatePrintBadge();
}

function updateSelectionRing() {
  const orn = state.ornaments.find((o) => o.id === state.selectedId);
  if (!orn) {
    selectionRing.visible = false;
    return;
  }
  selectionRing.visible = true;
  const r = Math.max(orn.sizeX, orn.sizeZ) * 1.18 + 2.5;
  selectionRing.scale.set(r, 1, r);
  selectionRing.position.set(orn.x, orn.height + 0.15, orn.z);
}

function rebuildAll3D() {
  rebuildFrameAndLattice();
  rebuildOrnaments();
}

function updatePrintBadge() {
  const f = state.frame;
  let maxH = Math.max(f.frameHeight, state.lattice.barHeight);
  for (const o of state.ornaments) {
    if (o.height > maxH) maxH = o.height;
  }
  const totalZ = f.loop ? f.height + 10 : f.height;
  document.getElementById('print-dims').textContent = `${f.width} × ${totalZ} × ${maxH.toFixed(1)} mm`;
}

function applyLanternGlowVisuals() {
  if (state.lanternGlow) {
    viewportWrap.style.background = 'radial-gradient(circle at 50% 48%, #3c3442 0%, #1d1a24 100%)';
    hemiLight.intensity = 0.42;
    keyLight.intensity = 0.55;
    lanternLight.intensity = 2.6;
    if (!state.showHanji && !state.frame.printableBacking) {
      state.showHanji = true;
      document.getElementById('inp-hanji').checked = true;
    }
  } else {
    viewportWrap.style.background = 'radial-gradient(circle at 50% 42%, #ffffff 0%, #eae6dc 100%)';
    hemiLight.intensity = 0.95;
    keyLight.intensity = 1.4;
    lanternLight.intensity = 0;
  }
  document.getElementById('inp-lantern').checked = state.lanternGlow;
  document.getElementById('cam-lantern').classList.toggle('active', state.lanternGlow);
  rebuildFrameAndLattice();
}

// ============================================================================
// History (Undo / Redo)
// ============================================================================
function snapshotState() {
  return JSON.stringify({
    frame: state.frame,
    lattice: state.lattice,
    ornaments: state.ornaments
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
  state.frame = parsed.frame;
  state.lattice = parsed.lattice;
  state.ornaments = parsed.ornaments;
  if (!state.ornaments.some((o) => o.id === state.selectedId)) {
    state.selectedId = null;
  }
  syncControlsUI();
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
// Direct 3D Selection & Dragging
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -2);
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

  const hits = raycaster.intersectObjects(ornamentsGroup.children, false);
  if (hits.length > 0) {
    const hitMesh = hits[0].object;
    const orn = state.ornaments.find((o) => o.id === hitMesh.userData.ornId);
    if (!orn) return;

    selectOrnament(orn.id);

    dragPlane.set(new THREE.Vector3(0, 1, 0), -orn.height * 0.5);
    if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
      controls.enabled = false;
      container.classList.add('dragging-shape');
      dragState = {
        orn,
        sx: hitMesh.userData.sx || 1,
        sz: hitMesh.userData.sz || 1,
        offsetX: hitMesh.position.x - planeHit.x,
        offsetZ: hitMesh.position.z - planeHit.z,
        moved: false
      };
    }
  } else {
    dragState = { pendingDeselect: true, startX: e.clientX, startY: e.clientY };
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointer, camera);

  if (dragState && dragState.orn) {
    if (raycaster.ray.intersectPlane(dragPlane, planeHit)) {
      let cx = planeHit.x + dragState.offsetX;
      let cz = planeHit.z + dragState.offsetZ;

      const maxX = Math.max(6, state.frame.width / 2 - state.frame.borderWidth);
      const maxZ = Math.max(6, state.frame.height / 2 - state.frame.borderWidth);
      cx = Math.max(-maxX, Math.min(maxX, cx));
      cz = Math.max(-maxZ, Math.min(maxZ, cz));

      let px = cx * dragState.sx;
      let pz = cz * dragState.sz;

      // Gentle center snap
      if (Math.abs(px) < 1.5) px = 0;
      if (Math.abs(pz) < 1.5) pz = 0;

      dragState.orn.x = Number(px.toFixed(1));
      dragState.orn.z = Number(pz.toFixed(1));
      dragState.moved = true;
      rebuildOrnaments();
    }
    return;
  }

  const hits = raycaster.intersectObjects(ornamentsGroup.children, false);
  container.classList.toggle('hovering-shape', hits.length > 0);
});

window.addEventListener('pointerup', (e) => {
  if (!dragState) return;
  if (dragState.orn) {
    controls.enabled = true;
    container.classList.remove('dragging-shape');
    if (dragState.moved) pushHistory();
  } else if (dragState.pendingDeselect) {
    const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
    if (dist < 4 && state.selectedId) selectOrnament(null);
  }
  dragState = null;
});

// ============================================================================
// Camera Presets
// ============================================================================
let cameraTween = null;

function animateCameraTo(pos, target = new THREE.Vector3(0, 2, 0)) {
  cameraTween = {
    startPos: camera.position.clone(),
    endPos: pos.clone(),
    startTarget: controls.target.clone(),
    endTarget: target.clone(),
    t: 0
  };
}

document.getElementById('cam-3d').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 102, 96));
});
document.getElementById('cam-top').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 148, 0.5));
});
document.getElementById('cam-side').addEventListener('click', () => {
  animateCameraTo(new THREE.Vector3(0, 28, 128));
});
document.getElementById('cam-lantern').addEventListener('click', () => {
  state.lanternGlow = !state.lanternGlow;
  applyLanternGlowVisuals();
});
document.getElementById('cam-spin').addEventListener('click', () => {
  state.autoSpin = !state.autoSpin;
  document.getElementById('cam-spin').classList.toggle('active', state.autoSpin);
});

// ============================================================================
// UI Population & Bindings
// ============================================================================
function buildOrnamentPalette() {
  const el = document.getElementById('ornament-palette-container');
  const groups = [
    { key: 'floral', label: 'Korean Flowers & Symbols' },
    { key: 'geometric', label: 'Geometric Ornaments' },
    { key: 'bars', label: 'Custom Lattice Bars' }
  ];

  el.innerHTML = '';
  for (const grp of groups) {
    const card = document.createElement('div');
    card.className = 'section-card';
    card.innerHTML = `<div class="shape-group-title">${grp.label}</div><div class="shape-grid"></div>`;
    const grid = card.querySelector('.shape-grid');

    for (const item of ORNAMENT_CATALOG.filter((o) => o.category === grp.key)) {
      const btn = document.createElement('button');
      btn.className = 'shape-btn';
      btn.innerHTML = `
        <span class="shape-emoji">${item.icon}</span>
        <div>
          <div class="shape-label-main">${item.name}</div>
          <div class="shape-label-ko">${item.ko}</div>
        </div>
      `;
      btn.addEventListener('click', () => spawnOrnament(item.id));
      grid.appendChild(btn);
    }
    el.appendChild(card);
  }
}

function spawnOrnament(shapeId) {
  const meta = getOrnamentMeta(shapeId);
  const sym = state.spawnSymmetry;
  let x = 0;
  let z = 0;

  if (sym === 'mirrorX') {
    x = 14;
    z = 0;
  } else if (sym === 'mirrorZ') {
    x = 0;
    z = -24;
  } else if (sym === 'corners4') {
    x = 14;
    z = -25;
  } else {
    const occupied = state.ornaments.some((o) => Math.hypot(o.x, o.z) < 4);
    if (occupied) {
      x = (Math.random() - 0.5) * 16;
      z = (Math.random() - 0.5) * 24;
    }
  }

  const orn = {
    id: makeOrnId(),
    shape: shapeId,
    x: Number(x.toFixed(1)),
    z: Number(z.toFixed(1)),
    sizeX: meta.defaultSize[0],
    sizeZ: meta.defaultSize[1],
    height: meta.defaultHeight,
    rotation: 0,
    symmetry: sym
  };

  state.ornaments.push(orn);
  selectOrnament(orn.id);
  rebuildOrnaments();
  renderPartsList();
  pushHistory();
  showToast(`Added ${meta.icon} ${meta.name}! Drag it on the screen.`);
}

function selectOrnament(id) {
  state.selectedId = id;
  syncInspectorUI();
  renderPartsList();
  rebuildOrnaments();
}

function syncInspectorUI() {
  const orn = state.ornaments.find((o) => o.id === state.selectedId);
  const card = document.getElementById('inspector-card');
  const empty = document.getElementById('inspector-empty');

  if (!orn) {
    card.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  card.classList.remove('hidden');
  empty.classList.add('hidden');

  const meta = getOrnamentMeta(orn.shape);
  document.getElementById('insp-icon').textContent = meta.icon;
  document.getElementById('insp-name').textContent = meta.name;
  document.getElementById('insp-ko').textContent = meta.ko;

  document.getElementById('inp-size-x').value = orn.sizeX;
  document.getElementById('val-size-x').textContent = `${orn.sizeX.toFixed(1)} mm`;

  document.getElementById('inp-size-z').value = orn.sizeZ;
  document.getElementById('val-size-z').textContent = `${orn.sizeZ.toFixed(1)} mm`;

  document.getElementById('inp-height').value = orn.height;
  document.getElementById('val-height').textContent = `${orn.height.toFixed(1)} mm`;

  document.getElementById('inp-rot').value = orn.rotation;
  document.getElementById('val-rot').textContent = `${Math.round(orn.rotation)}°`;

  document.querySelectorAll('#insp-symmetry-grid .sym-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sym === orn.symmetry);
  });
}

function renderPartsList() {
  const list = document.getElementById('parts-list');
  document.getElementById('parts-count').textContent = state.ornaments.length;

  if (state.ornaments.length === 0) {
    list.innerHTML = `<div style="font-size:12px;color:#8c8578;text-align:center;padding:10px;">No ornaments yet! Open the 🌸 Shapes tab to add flowers or symbols.</div>`;
    return;
  }

  const symLabels = { single: '1×', mirrorX: 'L/R', mirrorZ: 'T/B', corners4: '4×' };
  list.innerHTML = '';
  state.ornaments.forEach((orn) => {
    const meta = getOrnamentMeta(orn.shape);
    const row = document.createElement('div');
    row.className = `part-item ${orn.id === state.selectedId ? 'active' : ''}`;
    row.innerHTML = `
      <div class="part-left">
        <span>${meta.icon}</span>
        <span>${meta.name}</span>
      </div>
      <span class="part-sym-tag">${symLabels[orn.symmetry] || '1×'}</span>
    `;
    row.addEventListener('click', () => selectOrnament(orn.id));
    list.appendChild(row);
  });
}

function syncControlsUI() {
  const f = state.frame;
  const l = state.lattice;

  document.getElementById('inp-cols').value = l.cols;
  document.getElementById('val-cols').textContent = l.cols;
  document.getElementById('inp-rows').value = l.rows;
  document.getElementById('val-rows').textContent = l.rows;
  document.getElementById('inp-bar-w').value = l.barWidth;
  document.getElementById('val-bar-w').textContent = `${l.barWidth.toFixed(1)} mm`;
  document.getElementById('inp-bar-h').value = l.barHeight;
  document.getElementById('val-bar-h').textContent = `${l.barHeight.toFixed(1)} mm`;

  document.querySelectorAll('#lattice-style-grid .rim-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.pattern === l.pattern);
  });
  document.querySelectorAll('#medallion-grid .rim-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.medallion === l.medallion);
  });

  document.getElementById('inp-win-w').value = f.width;
  document.getElementById('val-win-w').textContent = `${f.width} mm`;
  document.getElementById('inp-win-h').value = f.height;
  document.getElementById('val-win-h').textContent = `${f.height} mm`;
  document.getElementById('inp-border-w').value = f.borderWidth;
  document.getElementById('val-border-w').textContent = `${f.borderWidth.toFixed(1)} mm`;
  document.getElementById('inp-frame-h').value = f.frameHeight;
  document.getElementById('val-frame-h').textContent = `${f.frameHeight.toFixed(1)} mm`;

  document.getElementById('inp-rounded').checked = !!f.rounded;
  document.getElementById('inp-loop').checked = !!f.loop;
  document.getElementById('inp-printable-back').checked = !!f.printableBacking;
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

// Lattice Controls
document.querySelectorAll('#lattice-style-grid .rim-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.lattice.pattern = btn.dataset.pattern;
    syncControlsUI();
    rebuildAll3D();
    pushHistory();
  });
});

document.querySelectorAll('#medallion-grid .rim-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.lattice.medallion = btn.dataset.medallion;
    syncControlsUI();
    rebuildAll3D();
    pushHistory();
  });
});

function bindSlider(inputId, targetObj, prop, labelId, suffix, decimals = 0) {
  const el = document.getElementById(inputId);
  el.addEventListener('input', () => {
    targetObj[prop] = parseFloat(el.value);
    document.getElementById(labelId).textContent = `${targetObj[prop].toFixed(decimals)}${suffix}`;
    rebuildAll3D();
  });
  el.addEventListener('change', () => pushHistory());
}

bindSlider('inp-cols', state.lattice, 'cols', 'val-cols', '', 0);
bindSlider('inp-rows', state.lattice, 'rows', 'val-rows', '', 0);
bindSlider('inp-bar-w', state.lattice, 'barWidth', 'val-bar-w', ' mm', 1);
bindSlider('inp-bar-h', state.lattice, 'barHeight', 'val-bar-h', ' mm', 1);

bindSlider('inp-win-w', state.frame, 'width', 'val-win-w', ' mm', 0);
bindSlider('inp-win-h', state.frame, 'height', 'val-win-h', ' mm', 0);
bindSlider('inp-border-w', state.frame, 'borderWidth', 'val-border-w', ' mm', 1);
bindSlider('inp-frame-h', state.frame, 'frameHeight', 'val-frame-h', ' mm', 1);

document.getElementById('inp-rounded').addEventListener('change', (e) => {
  state.frame.rounded = e.target.checked;
  rebuildAll3D();
  pushHistory();
});
document.getElementById('inp-loop').addEventListener('change', (e) => {
  state.frame.loop = e.target.checked;
  rebuildAll3D();
  pushHistory();
});
document.getElementById('inp-printable-back').addEventListener('change', (e) => {
  state.frame.printableBacking = e.target.checked;
  rebuildAll3D();
  pushHistory();
  showToast(e.target.checked ? '🖨️ 0.6mm printable backing included in .STL!' : 'Hollow lattice frame — ready to glue real hanji paper!');
});

// Spawn Symmetry
const symNames = { single: '1× Single', mirrorX: '2× L/R', mirrorZ: '2× T/B', corners4: '4× Corners' };
document.querySelectorAll('#spawn-symmetry-grid .sym-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.spawnSymmetry = btn.dataset.sym;
    document.querySelectorAll('#spawn-symmetry-grid .sym-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('active-symmetry-label').textContent = symNames[state.spawnSymmetry];
  });
});

// Inspector Controls
function bindInspSlider(inputId, prop, labelId, suffix, decimals = 1) {
  const el = document.getElementById(inputId);
  el.addEventListener('input', () => {
    const orn = state.ornaments.find((o) => o.id === state.selectedId);
    if (!orn) return;
    orn[prop] = parseFloat(el.value);
    document.getElementById(labelId).textContent = `${orn[prop].toFixed(decimals)}${suffix}`;
    rebuildOrnaments();
  });
  el.addEventListener('change', () => pushHistory());
}

bindInspSlider('inp-size-x', 'sizeX', 'val-size-x', ' mm', 1);
bindInspSlider('inp-size-z', 'sizeZ', 'val-size-z', ' mm', 1);
bindInspSlider('inp-height', 'height', 'val-height', ' mm', 1);
bindInspSlider('inp-rot', 'rotation', 'val-rot', '°', 0);

document.querySelectorAll('#insp-symmetry-grid .sym-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const orn = state.ornaments.find((o) => o.id === state.selectedId);
    if (!orn) return;
    orn.symmetry = btn.dataset.sym;
    if ((orn.symmetry === 'mirrorX' || orn.symmetry === 'corners4') && Math.abs(orn.x) < 2) orn.x = 14;
    if ((orn.symmetry === 'mirrorZ' || orn.symmetry === 'corners4') && Math.abs(orn.z) < 2) orn.z = -24;
    syncInspectorUI();
    renderPartsList();
    rebuildOrnaments();
    pushHistory();
  });
});

document.getElementById('btn-center-orn').addEventListener('click', () => {
  const orn = state.ornaments.find((o) => o.id === state.selectedId);
  if (!orn) return;
  orn.x = 0;
  orn.z = 0;
  rebuildOrnaments();
  pushHistory();
});

document.getElementById('btn-rotate-45').addEventListener('click', () => {
  const orn = state.ornaments.find((o) => o.id === state.selectedId);
  if (!orn) return;
  let r = orn.rotation + 45;
  if (r > 180) r -= 360;
  orn.rotation = r;
  syncInspectorUI();
  rebuildOrnaments();
  pushHistory();
});

document.getElementById('btn-dup-orn').addEventListener('click', () => {
  const orn = state.ornaments.find((o) => o.id === state.selectedId);
  if (!orn) return;
  const copy = { ...orn, id: makeOrnId(), x: Number((orn.x + 5).toFixed(1)), z: Number((orn.z + 5).toFixed(1)) };
  state.ornaments.push(copy);
  selectOrnament(copy.id);
  renderPartsList();
  rebuildOrnaments();
  pushHistory();
  showToast('Copied ornament!');
});

function deleteSelectedOrn() {
  if (!state.selectedId) return;
  state.ornaments = state.ornaments.filter((o) => o.id !== state.selectedId);
  state.selectedId = null;
  syncInspectorUI();
  renderPartsList();
  rebuildOrnaments();
  pushHistory();
}

document.getElementById('btn-delete-orn').addEventListener('click', deleteSelectedOrn);
document.getElementById('btn-clear-orns').addEventListener('click', () => {
  if (state.ornaments.length === 0) return;
  state.ornaments = [];
  state.selectedId = null;
  syncInspectorUI();
  renderPartsList();
  rebuildOrnaments();
  pushHistory();
  showToast('Cleared all ornaments!');
});

// Materials & Paper Toggles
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

document.getElementById('inp-hanji').addEventListener('change', (e) => {
  state.showHanji = e.target.checked;
  rebuildFrameAndLattice();
});

document.getElementById('inp-lantern').addEventListener('change', (e) => {
  state.lanternGlow = e.target.checked;
  applyLanternGlowVisuals();
});

document.getElementById('inp-grid').addEventListener('change', (e) => {
  state.showGrid = e.target.checked;
  gridHelper.visible = state.showGrid;
});

// Presets & Surprise Me
function loadPreset(key) {
  const data = cloneChanghojiPreset(key);
  state.presetKey = key;
  state.frame = data.frame;
  state.lattice = data.lattice;
  state.ornaments = data.ornaments;
  state.selectedId = null;

  document.querySelectorAll('.preset-btn[data-preset]').forEach((b) => {
    b.classList.toggle('active', b.dataset.preset === key);
  });

  syncControlsUI();
  syncInspectorUI();
  renderPartsList();
  rebuildAll3D();
  pushHistory();
}

document.querySelectorAll('.preset-btn[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    loadPreset(btn.dataset.preset);
    showToast(`Loaded ${CHANGHOJI_PRESETS[btn.dataset.preset].label} (${CHANGHOJI_PRESETS[btn.dataset.preset].ko})!`);
  });
});

document.getElementById('btn-surprise').addEventListener('click', () => {
  const data = generateRandomChanghoji();
  state.presetKey = 'custom';
  state.frame = data.frame;
  state.lattice = data.lattice;
  state.ornaments = data.ornaments;
  state.selectedId = null;
  document.querySelectorAll('.preset-btn[data-preset]').forEach((b) => b.classList.remove('active'));
  syncControlsUI();
  syncInspectorUI();
  renderPartsList();
  rebuildAll3D();
  pushHistory();
  showToast(`🎲 Surprise: ${data.name}! Tweak the lattice or flowers.`);
});

// Undo/Redo & Keyboard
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
      deleteSelectedOrn();
    }
  } else if (e.key === 'Escape') {
    selectOrnament(null);
  }
});

// Fun Facts
document.getElementById('btn-next-fact').addEventListener('click', () => {
  state.factIndex = (state.factIndex + 1) % CHANGHOJI_FACTS.length;
  document.getElementById('fun-fact-text').textContent = CHANGHOJI_FACTS[state.factIndex];
});

// Export STL (Local Download & Teacher Upload) & Photo
let prevSelectionVis = false;
initExportModal({
  activity: 'changhoji',
  getRootGroup: () => screenGroup,
  getBaseSlug: () => `changhoji-${state.presetKey || 'design'}-${state.frame.width}x${state.frame.height}mm`,
  beforeExport: () => {
    prevSelectionVis = selectionRing.visible;
    selectionRing.visible = false;
  },
  afterExport: () => {
    selectionRing.visible = prevSelectionVis;
  },
  showToast
});

document.getElementById('btn-snapshot').addEventListener('click', () => {
  const prevVis = selectionRing.visible;
  selectionRing.visible = false;
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  selectionRing.visible = prevVis;

  const a = document.createElement('a');
  a.href = url;
  a.download = `changhoji-${state.presetKey || 'design'}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('📸 Saved snapshot image!');
});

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
    screenGroup.rotation.y += 0.008;
    helperGroup.rotation.y = screenGroup.rotation.y;
  } else if (screenGroup.rotation.y !== 0 && dragState && dragState.orn) {
    screenGroup.rotation.y = 0;
    helperGroup.rotation.y = 0;
  }

  controls.update();
  renderer.render(scene, camera);
}

// ============================================================================
// Boot!
// ============================================================================
buildOrnamentPalette();
loadPreset('kkotsal');
initChanghojiInspiration({
  onSelectPreset: (key) => {
    loadPreset(key);
    showToast(`Loaded ${CHANGHOJI_PRESETS[key].label} (${CHANGHOJI_PRESETS[key].ko})!`);
  },
  showToast
});
handleResize();
animate();
