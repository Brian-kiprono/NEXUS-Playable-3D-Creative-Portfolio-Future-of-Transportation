import type { QualityMode } from '@/src/types';

export interface RenderingProfile {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  antialias: boolean;
  envResolution: number;
  particleCount: number;
  sphereSegments: number;
  waterSegments: number;
}

let cachedSoftwareGl: boolean | null = null;

/**
 * Detects software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the GPU renderer string
 * so headless browsers and software VMs receive paced rendering cost without altering scene layout.
 */
export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) {
    return cachedSoftwareGl;
  }
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererString = String(
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererString,
    );
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const supported = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    return supported;
  } catch {
    return false;
  }
}

export function getRenderingProfile(
  quality: QualityMode,
  isSoftwareGl: boolean,
): RenderingProfile {
  if (isSoftwareGl || quality === 'LOW') {
    return {
      dpr: [1, 1],
      shadows: !isSoftwareGl,
      shadowMapSize: 512,
      antialias: !isSoftwareGl,
      envResolution: 64,
      particleCount: 40,
      sphereSegments: 18,
      waterSegments: 16,
    };
  }
  if (quality === 'BALANCED') {
    return {
      dpr: [1, 1.5],
      shadows: true,
      shadowMapSize: 1024,
      antialias: true,
      envResolution: 128,
      particleCount: 90,
      sphereSegments: 28,
      waterSegments: 28,
    };
  }
  return {
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    antialias: true,
    envResolution: 256,
    particleCount: 150,
    sphereSegments: 36,
    waterSegments: 40,
  };
}
