import * as THREE from 'three';

/**
 * Exports a THREE.Object3D (the Sumaksae tile group) to a binary STL ArrayBuffer.
 * Converts Three.js Y-up coordinates to Tinkercad / 3D-Slicer Z-up coordinates:
 *   (x, y, z) -> (x, -z, y)
 * Flat back sits cleanly at Z = 0, and negative-determinant (mirrored) meshes
 * automatically flip triangle winding so all normals point outward!
 */
export function exportGroupToBinarySTL(rootObject) {
  rootObject.updateMatrixWorld(true);

  const meshes = [];
  let totalTriangles = 0;

  rootObject.traverse((obj) => {
    if (!obj.isMesh || !obj.visible) return;
    if (obj.userData && obj.userData.exportable === false) return;
    const geo = obj.geometry;
    if (!geo || !geo.attributes || !geo.attributes.position) return;

    const triCount = geo.index
      ? geo.index.count / 3
      : geo.attributes.position.count / 3;

    if (triCount > 0) {
      meshes.push({ mesh: obj, triCount });
      totalTriangles += triCount;
    }
  });

  const bufferLength = 84 + totalTriangles * 50;
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  // 80-byte ASCII header
  const header = 'Sumaksae 3D Studio - Binary STL (units: mm, Z-up)';
  for (let i = 0; i < 80; i++) {
    view.setUint8(i, i < header.length ? header.charCodeAt(i) : 32);
  }
  view.setUint32(80, totalTriangles, true);

  let offset = 84;
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const cb = new THREE.Vector3();
  const ab = new THREE.Vector3();

  // Transform Three.js Y-up (x, y, z) -> CAD Z-up (x, -z, y)
  const toZUp = (v) => {
    const x = v.x;
    const y = -v.z;
    const z = v.y;
    v.set(x, y, z);
  };

  for (const { mesh, triCount } of meshes) {
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    const index = geo.index;
    const matrix = mesh.matrixWorld;
    const isMirrored = matrix.determinant() < 0;

    for (let t = 0; t < triCount; t++) {
      let i0, i1, i2;
      if (index) {
        i0 = index.getX(t * 3);
        i1 = index.getX(t * 3 + 1);
        i2 = index.getX(t * 3 + 2);
      } else {
        i0 = t * 3;
        i1 = t * 3 + 1;
        i2 = t * 3 + 2;
      }

      vA.fromBufferAttribute(pos, i0).applyMatrix4(matrix);
      vB.fromBufferAttribute(pos, i1).applyMatrix4(matrix);
      vC.fromBufferAttribute(pos, i2).applyMatrix4(matrix);

      if (isMirrored) {
        const tmpX = vB.x, tmpY = vB.y, tmpZ = vB.z;
        vB.copy(vC);
        vC.set(tmpX, tmpY, tmpZ);
      }

      toZUp(vA);
      toZUp(vB);
      toZUp(vC);

      cb.subVectors(vC, vB);
      ab.subVectors(vA, vB);
      cb.cross(ab).normalize();

      // Normal
      view.setFloat32(offset, cb.x, true); offset += 4;
      view.setFloat32(offset, cb.y, true); offset += 4;
      view.setFloat32(offset, cb.z, true); offset += 4;

      // Vertex A
      view.setFloat32(offset, vA.x, true); offset += 4;
      view.setFloat32(offset, vA.y, true); offset += 4;
      view.setFloat32(offset, vA.z, true); offset += 4;

      // Vertex B
      view.setFloat32(offset, vB.x, true); offset += 4;
      view.setFloat32(offset, vB.y, true); offset += 4;
      view.setFloat32(offset, vB.z, true); offset += 4;

      // Vertex C
      view.setFloat32(offset, vC.x, true); offset += 4;
      view.setFloat32(offset, vC.y, true); offset += 4;
      view.setFloat32(offset, vC.z, true); offset += 4;

      // Attribute byte count
      view.setUint16(offset, 0, true); offset += 2;
    }
  }

  return arrayBuffer;
}

export function downloadSTL(rootObject, filename = 'my-sumaksae.stl') {
  const buffer = exportGroupToBinarySTL(rootObject);
  const blob = new Blob([buffer], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
