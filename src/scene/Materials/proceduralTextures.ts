import * as THREE from 'three';

let cachedCarbonRoughness: THREE.CanvasTexture | null = null;
let cachedBasaltGrid: THREE.CanvasTexture | null = null;
let cachedBrushedMetal: THREE.CanvasTexture | null = null;
let cachedContactShadow: THREE.CanvasTexture | null = null;

/**
 * Generates a tileable carbon-fiber twill pattern for linear roughness / bump maps.
 */
export function getCarbonWeaveTexture(): THREE.CanvasTexture {
  if (cachedCarbonRoughness) {
    return cachedCarbonRoughness;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#242424';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        const offset = ((y / 8) % 2) * 4;
        ctx.fillStyle = '#3d3d3d';
        ctx.fillRect((x + offset) % 128, y, 4, 6);
        ctx.fillStyle = '#181818';
        ctx.fillRect((x + offset + 4) % 128, y + 2, 4, 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  cachedCarbonRoughness = tex;
  return tex;
}

/**
 * Generates an architectural basalt tile texture with subtle hairline expansion joints.
 */
export function getBasaltFloorTexture(): THREE.CanvasTexture {
  if (cachedBasaltGrid) {
    return cachedBasaltGrid;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle mineral grain
    for (let i = 0; i < 3200; i++) {
      const gx = (i * 73) % 512;
      const gy = (i * 137) % 512;
      const v = 18 + (i % 14);
      ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
      ctx.fillRect(gx, gy, 2, 2);
    }

    // Precision architectural slab seams
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let p = 0; p <= 512; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedBasaltGrid = tex;
  return tex;
}

/**
 * Generates directional brushed metal streaks for roughness variation.
 */
export function getBrushedMetalTexture(): THREE.CanvasTexture {
  if (cachedBrushedMetal) {
    return cachedBrushedMetal;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 70 + ((y * 19) % 45);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  cachedBrushedMetal = tex;
  return tex;
}

/**
 * Generates a soft radial contact shadow alpha gradient to ground vehicles and props.
 */
export function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedContactShadow) {
    return cachedContactShadow;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.44)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedContactShadow = tex;
  return tex;
}
