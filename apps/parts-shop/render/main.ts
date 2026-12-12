// Build-time render page. scripts/render-tips.ts loads it in headless Chromium and calls
// window.renderTip(spec) once per SKU; the result is two transparent WebP data URLs. For the 3D
// viewer it calls window.tipMesh(spec): the same geometry as arrays (scripts/tip-glb.ts writes the GLB).
import * as THREE from 'three';
import type { TipSpec } from '@kervan/tips';
import { buildTip, MAT, maxRadius } from './tipgen';

/** Brand "Forge Ember" (tokens.css --color-brand); a render-only rim light colour. */
const EMBER = 0xe8431b;
export type View = 'hero' | 'side' | 'rear';
/** Output sizes per view: large (detail page) and small (cards, thumbnails). */
export const SIZES: Record<View, { large: [number, number]; small: [number, number] }> = {
  hero: { large: [1200, 800], small: [480, 320] },
  side: { large: [1200, 400], small: [600, 200] },
  rear: { large: [1200, 800], small: [480, 320] },
};

/** One tip's welded mesh for the 3D viewer (scripts/tip-glb.ts writes the GLB), base64 typed arrays. */
export interface TipMesh {
  /** Float32 xyz, millimetres: tool axis along +X, centred on the origin (PartViewer's frame). */
  position: string;
  /** Float32 xyz unit normals. */
  normal: string;
  /** Uint32 triangle indices per material slot (MAT: body, ground, machined, cone); empty ones left out. */
  parts: { mat: number; index: string }[];
}

declare global {
  interface Window {
    renderTip: (spec: TipSpec, view?: View) => Promise<{ large: string; small: string }>;
    tipMesh: (spec: TipSpec) => TipMesh;
    renderReady: boolean;
  }
}

let noise: THREE.CanvasTexture | null = null;
/** Turning rings along the axis plus soft mottling (forge scale). Deterministic. */
function noiseTexture(): THREE.CanvasTexture {
  if (noise) return noise;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d')!;
  const img = g.createImageData(256, 512);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = Array.from({ length: 512 }, () => rnd());
  const blobs = Array.from({ length: 40 }, () => [
    rnd() * 256,
    rnd() * 512,
    20 + rnd() * 60,
    rnd() - 0.5,
  ]);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 256; x++) {
      let m = 0;
      for (const [bx, by, br, bv] of blobs) {
        const dx = Math.min(Math.abs(x - bx), 256 - Math.abs(x - bx));
        const dy = Math.min(Math.abs(y - by), 512 - Math.abs(y - by));
        m += bv * Math.exp(-(dx * dx + dy * dy) / (br * br));
      }
      const v = Math.min(1, Math.max(0, 0.8 + 0.08 * rows[y] + 0.16 * m));
      const i = (y * 256 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(v * 255);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  noise = new THREE.CanvasTexture(c);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.repeat.set(4, 1.2);
  return noise;
}

function materials(): THREE.Material[] {
  const n = noiseTexture();
  return [
    new THREE.MeshPhysicalMaterial({
      color: 0x4f5359,
      metalness: 0.8,
      roughness: 0.55,
      roughnessMap: n,
      bumpMap: n,
      bumpScale: 0.3,
    }),
    new THREE.MeshPhysicalMaterial({ color: 0x9a9fa6, metalness: 0.9, roughness: 0.28 }),
    new THREE.MeshPhysicalMaterial({ color: 0xc3c8cf, metalness: 1, roughness: 0.3 }),
    // Moil cone (CONE): dark, matte, like the worn points in the photos.
    new THREE.MeshPhysicalMaterial({
      color: 0x5a5f65,
      metalness: 0.9,
      roughness: 0.58,
      roughnessMap: n,
    }),
  ];
}

function studioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene();
  s.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(120, 70, 120),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.022, 0.022, 0.025),
        side: THREE.BackSide,
      }),
    ),
  );
  const panel = (w: number, h: number, hex: number, k: number, p: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hex).multiplyScalar(k),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(60, 20, 0xffffff, 3.0, [0, 32, 6]);
  panel(18, 34, 0xfff2e6, 1.8, [-40, 10, 28]);
  panel(110, 30, 0xffffff, 0.45, [0, -4, 55]);
  panel(24, 40, 0xffffff, 0.9, [56, 8, 6]);
  panel(24, 40, 0xffffff, 0.5, [-56, 8, 6]);
  panel(110, 30, 0x9aa0a8, 0.25, [0, -30, 0]);
  panel(70, 18, 0xffffff, 1.4, [0, 24, -40]);
  panel(110, 26, 0x8c9096, 1.1, [0, -24, -44]);
  panel(110, 3, EMBER, 6.0, [0, 4, -52]);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return tex;
}

function fitCamera(
  box: THREE.Box3,
  dir: THREE.Vector3,
  aspect: number,
  fov = 24,
  margin = 0.08,
  up = new THREE.Vector3(0, 1, 0),
) {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 1, 1e5);
  cam.up.copy(up);
  const c = box.getCenter(new THREE.Vector3());
  const d = dir.clone().normalize();
  const corners: THREE.Vector3[] = [];
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z));
  let lo = 1;
  let hi = 1e5;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    cam.position.copy(c).addScaledVector(d, mid);
    cam.lookAt(c);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
    const ok = corners.every((p) => {
      const v = p.clone().project(cam);
      return Math.abs(v.x) <= 1 - margin && Math.abs(v.y) <= 1 - margin && v.z < 1;
    });
    if (ok) hi = mid;
    else lo = mid;
  }
  cam.position.copy(c).addScaledVector(d, hi);
  cam.lookAt(c);
  cam.near = hi / 20;
  cam.far = hi * 10;
  cam.updateProjectionMatrix();
  return cam;
}

const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(1200, 800);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const env = studioEnv(renderer);
const small = document.createElement('canvas');

/** Corners of the tool between y0 and y1 (local), in world space. */
function boxOf(mesh: THREE.Object3D, spec: TipSpec, y0: number, y1: number): THREE.Box3 {
  const box = new THREE.Box3();
  const r = maxRadius(spec);
  for (const y of [y0, y1])
    for (const x of [-r, r])
      for (const z of [-r, r])
        box.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(mesh.matrixWorld));
  return box;
}

window.renderTip = async (spec: TipSpec, view: View = 'hero') => {
  const [w, h] = SIZES[view].large;
  const [sw, shh] = SIZES[view].small;
  renderer.setSize(w, h);
  const mats = materials();
  const mesh = buildTip(spec, mats);
  const scene = new THREE.Scene();
  scene.environment = env;
  const key = new THREE.DirectionalLight(0xfff4ea, 1.4);
  key.position.set(-600, 900, 700);
  const rim = new THREE.DirectionalLight(EMBER, 5.0);
  rim.position.set(600, 120, -900);
  const rim2 = new THREE.DirectionalLight(EMBER, 2.5);
  rim2.position.set(-800, -60, -600);
  scene.add(key, rim, rim2, new THREE.HemisphereLight(0x30302e, 0x050505, 0.4));

  const pivot = new THREE.Group();
  mesh.rotation.z = -Math.PI / 2; // tool axis along +X, back end on the left
  mesh.position.x = -spec.L / 2;
  pivot.add(mesh);
  scene.add(pivot);
  let cam: THREE.PerspectiveCamera;
  if (view === 'side') {
    // Like the catalogue drawing: seen square-on, key slot on top.
    mesh.rotation.x = -Math.PI / 2;
    scene.updateMatrixWorld(true);
    cam = fitCamera(boxOf(mesh, spec, 0, spec.L), new THREE.Vector3(0, 0.1, 1), w / h, 8, 0.04);
  } else if (view === 'rear') {
    // Back end and key slot, three-quarter from behind and above.
    const end = Math.min(spec.L, spec.slot.start + spec.slot.len + 0.9 * spec.D);
    pivot.rotation.y = 0.35;
    scene.updateMatrixWorld(true);
    cam = fitCamera(boxOf(mesh, spec, 0, end), new THREE.Vector3(-0.55, 0.5, 1), w / h, 30, 0.06);
  } else {
    // Lying diagonally, working end to the lower right, key slot turned towards the viewer.
    pivot.rotation.y = -0.25;
    pivot.rotation.z = -0.42;
    scene.updateMatrixWorld(true);
    cam = fitCamera(boxOf(mesh, spec, 0, spec.L), new THREE.Vector3(0.12, 0.38, 1), w / h);
  }
  if (view !== 'hero') {
    // Square-on and close-up views: a soft light from the camera shows the slot faces.
    const fill = new THREE.DirectionalLight(0xfff4ea, view === 'rear' ? 1.1 : 0.7);
    fill.position.copy(cam.position);
    scene.add(fill);
    if (view === 'side') {
      // Ember rim from below, so the lower edge (second key slot) reads against the dark.
      const under = new THREE.DirectionalLight(EMBER, 3.0);
      under.position.set(0, -900, -300);
      scene.add(under);
    }
  }
  renderer.render(scene, cam);

  const large = canvas.toDataURL('image/webp', 0.82);
  small.width = sw;
  small.height = shh;
  const g = small.getContext('2d')!;
  g.clearRect(0, 0, sw, shh);
  g.imageSmoothingQuality = 'high';
  g.drawImage(canvas, 0, 0, sw, shh);
  const smallUrl = small.toDataURL('image/webp', 0.8);

  mesh.geometry.dispose();
  for (const m of mats) m.dispose();
  return { large, small: smallUrl };
};
const b64 = (a: ArrayBufferView): string => {
  const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};

/**
 * The same geometry as the pictures, for the 3D viewer, turned so the tool axis runs along +X and
 * centred. Positions are snapped to the grid the GLB stores them on (int16 over the largest
 * coordinate) and normals to int8: the cuts compute the same corner separately for each sliver
 * that meets there, a hair apart, and only welded do the slivers form a surface the simplifier can
 * merge (scripts/tip-glb.ts). Vertices are shared where position and normal agree, so hard edges
 * stay hard; triangles the snap collapses are dropped.
 */
window.tipMesh = (spec: TipSpec): TipMesh => {
  const mats = Object.values(MAT).map(() => new THREE.MeshBasicMaterial());
  const mesh = buildTip(spec, mats);
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const slotOf = (gr: { materialIndex?: number }) => {
    const m = ([] as THREE.Material[]).concat(mesh.material)[gr.materialIndex ?? 0];
    const i = mats.indexOf(m as THREE.MeshBasicMaterial);
    return i < 0 ? MAT.BODY : i;
  };
  // local (x, y, z) → viewer (y - L/2, -x, z): the renders' turn, axis along +X, centred
  const at = (i: number) => [p.getY(i) - spec.L / 2, -p.getX(i), p.getZ(i)];
  let lim = 0;
  for (let i = 0; i < p.count; i++) for (const c of at(i)) lim = Math.max(lim, Math.abs(c));
  const step = lim / 32767;
  const groups = g.groups.length ? g.groups : [{ start: 0, count: p.count, materialIndex: 0 }];
  const pos: number[] = [];
  const nor: number[] = [];
  const seen = new Map<string, number>();
  const parts = new Map<number, number[]>();
  for (const gr of groups) {
    const out = parts.get(slotOf(gr)) ?? [];
    parts.set(slotOf(gr), out);
    for (let t = gr.start; t + 2 < gr.start + gr.count; t += 3) {
      const tri: number[] = [];
      for (let i = t; i < t + 3; i++) {
        const q = at(i).map((c) => Math.round(c / step));
        const w = [n.getY(i), -n.getX(i), n.getZ(i)].map((c) => Math.round(c * 127));
        const k = `${q.join(',')}|${w.join(',')}`;
        let v = seen.get(k);
        if (v === undefined) {
          v = pos.length / 3;
          seen.set(k, v);
          pos.push(...q.map((c) => c * step));
          const l = Math.hypot(...w) || 1;
          nor.push(...w.map((c) => c / l));
        }
        tri.push(v);
      }
      // collapsed by the snap: two corners on one grid point
      if (new Set(tri).size === 3) out.push(...tri);
    }
  }
  mesh.geometry.dispose();
  if (g !== mesh.geometry) g.dispose();
  for (const m of mats) m.dispose();
  return {
    position: b64(new Float32Array(pos)),
    normal: b64(new Float32Array(nor)),
    parts: [...parts]
      .filter(([, idx]) => idx.length)
      .sort(([a], [b]) => a - b)
      .map(([mat, idx]) => ({ mat, index: b64(new Uint32Array(idx)) })),
  };
};
window.renderReady = true;
