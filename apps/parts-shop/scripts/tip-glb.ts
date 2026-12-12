// A tip's 3D model (GLB) from the render page's mesh (render/main.ts `tipMesh`): the same geometry as
// the pictures, for the "3B incele" viewer (src/components/PartViewer.tsx).
//
// Simplified where it changes nothing visible (SIMPLIFY_ERROR: the cuts leave the flat slot faces
// in thousands of slivers), quantized (positions int16, normals int8, KHR_mesh_quantization),
// vertex order optimized and
// meshopt-compressed (EXT_meshopt_compression, decoded by the viewer's MeshoptDecoder), then made
// unit-size with glb-units.mjs: the largest extent is 1, so the file carries no real size (owner,
// 2026-12-12: "Hepsini ölçüsüz yap"). Throws if a real size is left.
import { Buffer } from 'node:buffer';
import { Document, NodeIO, type Material } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { unitless, unitProblems } from './glb-units.mjs';

export interface TipMeshData {
  /** xyz, tool axis along +X, centred (any length unit: the file ends up unit-size). */
  position: Float32Array;
  /** xyz unit normals. */
  normal: Float32Array;
  /** Triangle indices per material slot (render/tipgen.ts MAT order). */
  parts: { mat: number; index: Uint32Array }[];
}

/**
 * Material per MAT slot (body, ground, machined, cone): the pictures' steel (render/main.ts
 * `materials`, sRGB hex → linear), named so the viewer can retune a finish by name (FINISH).
 */
export const TIP_MATERIALS: [name: string, srgb: number, metalness: number, roughness: number][] = [
  ['tip-body', 0x4f5359, 0.8, 0.55],
  ['tip-ground', 0x9a9fa6, 0.9, 0.28],
  ['tip-machined', 0xc3c8cf, 1, 0.3],
  ['tip-cone', 0x5a5f65, 0.9, 0.58],
];

/**
 * Largest shape change the simplifier may make, relative to the whole tip (0.01 %: under 0.2 mm
 * on the longest tip). Borders stay put (LockBorder): every hard edge and every edge between two
 * finishes is a border here, so no crack can open along them.
 */
export const SIMPLIFY_ERROR = 1e-4;

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** The base64 typed arrays of render/main.ts `TipMesh` as arrays. */
export function decodeTipMesh(m: {
  position: string;
  normal: string;
  parts: { mat: number; index: string }[];
}): TipMeshData {
  const bytes = (s: string) => {
    const b = Buffer.from(s, 'base64');
    // copy: typed array views need an aligned offset
    return new Uint8Array(b).buffer;
  };
  return {
    position: new Float32Array(bytes(m.position)),
    normal: new Float32Array(bytes(m.normal)),
    parts: m.parts.map((p) => ({ mat: p.mat, index: new Uint32Array(bytes(p.index)) })),
  };
}

export async function tipGlb(m: TipMeshData): Promise<Buffer> {
  await MeshoptEncoder.ready;
  await MeshoptSimplifier.ready;
  const doc = new Document();
  const buffer = doc.createBuffer();
  // one scale for all axes keeps the proportions; positions use the full int16 range
  let s = 0;
  for (const v of m.position) s = Math.max(s, Math.abs(v));
  if (!(s > 0)) throw new Error('tip-glb: empty mesh');
  const mats = new Map<number, Material>();
  const material = (slot: number) => {
    let x = mats.get(slot);
    if (!x) {
      const [name, hex, metal, rough] = TIP_MATERIALS[slot] ?? TIP_MATERIALS[0];
      const rgb = [16, 8, 0].map((sh) => linear(((hex >> sh) & 255) / 255));
      x = doc
        .createMaterial(name)
        .setBaseColorFactor([rgb[0], rgb[1], rgb[2], 1])
        .setMetallicFactor(metal)
        .setRoughnessFactor(rough);
      mats.set(slot, x);
    }
    return x;
  };
  const mesh = doc.createMesh('tip');
  for (const part of m.parts) {
    // Each material part gets its own vertices (they meet at hard edges anyway), in the order
    // meshopt compresses best (vertex cache + fetch order).
    // reorderMesh reorders the triangles of `tri` in place and renumbers them to the new vertex
    // order; remap[old vertex] = new vertex (0xffffffff: not used by this part)
    // not 'Sparse': the error stays relative to the whole tip, not to this part's own size
    const [tri] = MeshoptSimplifier.simplify(part.index, m.position, 3, 0, SIMPLIFY_ERROR, [
      'LockBorder',
    ]);
    if (!tri.length) continue;
    const [remap, unique] = MeshoptEncoder.reorderMesh(tri, true, true);
    const pos = new Int16Array(unique * 3);
    const nor = new Int8Array(unique * 3);
    for (let src = 0; src < remap.length; src++) {
      const dst = remap[src];
      if (dst === 0xffffffff) continue;
      for (let c = 0; c < 3; c++) {
        pos[dst * 3 + c] = Math.round((m.position[src * 3 + c] / s) * 32767);
        nor[dst * 3 + c] = Math.max(-127, Math.min(127, Math.round(m.normal[src * 3 + c] * 127)));
      }
    }
    const index = unique < 65536 ? Uint16Array.from(tri) : tri;
    mesh.addPrimitive(
      doc
        .createPrimitive()
        .setAttribute(
          'POSITION',
          doc.createAccessor().setType('VEC3').setArray(pos).setNormalized(true).setBuffer(buffer),
        )
        .setAttribute(
          'NORMAL',
          doc.createAccessor().setType('VEC3').setArray(nor).setNormalized(true).setBuffer(buffer),
        )
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(index).setBuffer(buffer))
        .setMaterial(material(part.mat)),
    );
  }
  doc.createScene().addChild(doc.createNode('tip').setMesh(mesh).setScale([s, s, s]));
  doc.createExtension(KHRMeshQuantization).setRequired(true);
  doc
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const io = new NodeIO()
    .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const out = unitless(Buffer.from(await io.writeBinary(doc)));
  const bad = unitProblems(out);
  if (bad.length) throw new Error(`tip-glb: real size left (${bad.join('; ')})`);
  return out;
}
