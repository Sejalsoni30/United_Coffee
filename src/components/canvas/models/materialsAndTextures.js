import * as THREE from 'three';

let cachedBeanGeo = null;
let cachedCeramicRoughnessTex = null;
let cachedBrushedMetalTex = null;

/**
 * Sculpted Arabica coffee bean geometry with flat underside and central S-crease.
 */
export function getCoffeeBeanGeometry() {
  if (cachedBeanGeo) return cachedBeanGeo;

  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Elongate along Z, slightly widen along X, flatten along Y
    v.x *= 0.72;
    v.z *= 1.06;
    v.y *= 0.56;

    // Flatten the belly (y < 0)
    if (v.y < 0) {
      v.y *= 0.42;
      // Central S-shaped crease indentation on the flat belly
      const wave = Math.sin(v.z * 2.1) * 0.085;
      const distFromCrease = Math.abs(v.x - wave);
      if (distFromCrease < 0.22 && Math.abs(v.z) < 0.92) {
        const depth = (1 - distFromCrease / 0.22) * 0.24 * (1 - Math.pow(v.z / 0.95, 2));
        v.y += Math.max(0, depth);
      }
    } else {
      // Gentle ridge taper on dome
      v.x *= 1 - 0.08 * v.y;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  cachedBeanGeo = geo;
  return geo;
}

export function getCeramicRoughnessTexture() {
  if (cachedCeramicRoughnessTex) return cachedCeramicRoughnessTex;
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#999999';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const shade = 120 + Math.floor(Math.random() * 70);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  cachedCeramicRoughnessTex = tex;
  return tex;
}

export function getBrushedMetalTexture() {
  if (cachedBrushedMetalTex) return cachedBrushedMetalTex;
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 68 + Math.floor(Math.random() * 38);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  cachedBrushedMetalTex = tex;
  return tex;
}
