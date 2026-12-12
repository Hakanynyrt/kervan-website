// The 3D models (GLB) the site publishes carry no real size (owner, 2026-12-12: "Hepsini ölçüsüz
// yap"): a model in metres could be downloaded and measured to a fraction of a millimetre, which
// gives away the drawing. Every model is scaled so its largest extent is 1 (no unit); the viewer
// fits the camera to the model, so it looks the same. Only the scene's root transforms change
// (the meshopt-compressed, quantized vertex data stays as it is).
//   unitless(buf)   → the GLB with its largest extent set to 1
//   unitProblems(buf) → [] for a published-ready model, else what still carries a real unit
//   node apps/parts-shop/scripts/glb-units.mjs <file.glb>…   rewrites the files in place
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

/** { json, bin } of a GLB buffer. */
export function readGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB');
  let off = 12;
  let json;
  let bin = null;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off);
    const type = buf.readUInt32LE(off + 4);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === JSON_CHUNK) json = JSON.parse(data.toString('utf8'));
    else if (type === BIN_CHUNK) bin = data;
    off += 8 + len;
  }
  if (!json) throw new Error('GLB without JSON');
  return { json, bin };
}

/** A GLB buffer from { json, bin } (JSON padded with spaces, BIN with zeros, to 4 bytes). */
export function writeGlb({ json, bin }) {
  let text = Buffer.from(JSON.stringify(json), 'utf8');
  if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - (text.length % 4), 0x20)]);
  const parts = [chunk(text, JSON_CHUNK)];
  if (bin) {
    const b = bin.length % 4 ? Buffer.concat([bin, Buffer.alloc(4 - (bin.length % 4))]) : bin;
    parts.push(chunk(b, BIN_CHUNK));
  }
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + body.length, 8);
  return Buffer.concat([head, body]);
}

function chunk(data, type) {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(data.length, 0);
  h.writeUInt32LE(type, 4);
  return Buffer.concat([h, data]);
}

/** Divisor of a normalized integer accessor (KHR_mesh_quantization); 1 for floats. */
const NORM = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

/** Column-major 4×4 of a node's local transform. */
function local(n) {
  if (n.matrix) return n.matrix.slice();
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale ?? [1, 1, 1];
  const [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx,
    2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx,
    0,
    2 * (x * y - z * w) * sy,
    (1 - 2 * (x * x + z * z)) * sy,
    2 * (y * z + x * w) * sy,
    0,
    2 * (x * z + y * w) * sz,
    2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ];
}

function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** The scene's root node indices. */
const roots = (json) => json.scenes?.[json.scene ?? 0]?.nodes ?? [];

/** World-space bounding box [min, max] of every mesh in the scene, from the accessors' min/max. */
export function bounds(json) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  const visit = (i, parent) => {
    const n = json.nodes[i];
    const m = mul(parent, local(n));
    if (n.mesh !== undefined) {
      for (const p of json.meshes[n.mesh].primitives) {
        const a = json.accessors[p.attributes.POSITION];
        const d = a.normalized ? (NORM[a.componentType] ?? 1) : 1;
        const [x0, y0, z0] = a.min.map((v) => v / d);
        const [x1, y1, z1] = a.max.map((v) => v / d);
        for (const x of [x0, x1])
          for (const y of [y0, y1])
            for (const z of [z0, z1]) {
              const w = [
                m[0] * x + m[4] * y + m[8] * z + m[12],
                m[1] * x + m[5] * y + m[9] * z + m[13],
                m[2] * x + m[6] * y + m[10] * z + m[14],
              ];
              for (let k = 0; k < 3; k++) {
                lo[k] = Math.min(lo[k], w[k]);
                hi[k] = Math.max(hi[k], w[k]);
              }
            }
      }
    }
    for (const c of n.children ?? []) visit(c, m);
  };
  for (const r of roots(json)) visit(r, ID);
  return [lo, hi];
}

/** Largest side of the scene's bounding box. */
export const extent = (json) => {
  const [lo, hi] = bounds(json);
  return Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
};

/** The GLB scaled so its largest extent is 1: each root node's transform is scaled about the origin. */
export function unitless(buf) {
  const g = readGlb(buf);
  const k = 1 / extent(g.json);
  for (const r of roots(g.json)) {
    const n = g.json.nodes[r];
    if (n.matrix) {
      for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]) n.matrix[i] *= k;
    } else {
      n.scale = (n.scale ?? [1, 1, 1]).map((v) => v * k);
      if (n.translation) n.translation = n.translation.map((v) => v * k);
    }
  }
  return writeGlb(g);
}

/** What in this GLB still carries a real size; [] when it is ready to publish. */
export function unitProblems(buf) {
  const { json } = readGlb(buf);
  const out = [];
  const e = extent(json);
  if (!(Math.abs(e - 1) <= 0.01)) out.push(`largest extent ${e.toPrecision(4)}, not 1`);
  // Every stored number must be in model units (≤ 1): a child in millimetres under a parent
  // scaled by 0.001 · k, or float vertices in millimetres, would still give the size away.
  for (const n of json.nodes ?? []) {
    const vals = n.matrix ?? [...(n.scale ?? []), ...(n.translation ?? [])];
    if (vals.some((v) => Math.abs(v) > 1.01)) out.push(`node "${n.name ?? ''}" transform above 1`);
  }
  for (const a of json.accessors ?? []) {
    if (a.type !== 'VEC3' || a.normalized || a.componentType !== 5126 || !a.min) continue;
    if ([...a.min, ...a.max].some((v) => Math.abs(v) > 1.01))
      out.push('float vertices above 1 (a real unit)');
  }
  return [...new Set(out)];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0;
  for (const f of process.argv.slice(2)) {
    const out = unitless(fs.readFileSync(f));
    const bad = unitProblems(out);
    if (bad.length) throw new Error(`${f}: ${bad.join('; ')}`);
    fs.writeFileSync(f, out);
    n++;
  }
  process.stdout.write(`glb-units: ${n} models set to unit size\n`);
}
