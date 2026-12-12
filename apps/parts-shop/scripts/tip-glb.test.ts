import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bounds, extent, readGlb, unitProblems } from './glb-units.mjs';
import { decodeTipMesh, TIP_MATERIALS, tipGlb, type TipMeshData } from './tip-glb.ts';

/** A 600 × 80 × 80 mm bar along x (like a tip in render/main.ts tipMesh's frame), flat-shaded: its
 *  end faces in the "ground" slot, the sides in "body". Each face has its own four vertices. */
function bar(): TipMeshData {
  const pos: number[] = [];
  const nor: number[] = [];
  const parts = new Map<number, number[]>();
  const h = [300, 40, 40];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const u = (axis + 1) % 3;
      const v = (axis + 2) % 3;
      const base = pos.length / 3;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const p = [0, 0, 0];
        p[axis] = sign * h[axis];
        p[u] = a * h[u];
        p[v] = b * h[v];
        pos.push(...p);
        const n = [0, 0, 0];
        n[axis] = sign;
        nor.push(...n);
      }
      const mat = axis === 0 ? 1 : 0;
      const idx = parts.get(mat) ?? [];
      parts.set(mat, idx);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  return {
    position: new Float32Array(pos),
    normal: new Float32Array(nor),
    parts: [...parts].map(([mat, index]) => ({ mat, index: new Uint32Array(index) })),
  };
}

test('a tip model is unit-size, quantized and meshopt-compressed, with named finishes', async () => {
  const glb = await tipGlb(bar());
  assert.deepEqual(unitProblems(glb), []);
  const { json } = readGlb(glb);
  assert.ok(Math.abs(extent(json) - 1) < 1e-3);
  assert.deepEqual([...(json.extensionsRequired as string[])].sort(), [
    'EXT_meshopt_compression',
    'KHR_mesh_quantization',
  ]);
  const names = (json.materials as { name: string }[]).map((m) => m.name).sort();
  assert.deepEqual(names, [TIP_MATERIALS[0][0], TIP_MATERIALS[1][0]].sort());
  // the proportions stay (600 : 80), the size does not: 1 long, centred
  const [lo, hi] = bounds(json);
  assert.ok(Math.abs(hi[0] - lo[0] - 1) < 1e-3);
  assert.ok(Math.abs(hi[1] - lo[1] - 80 / 600) < 1e-3);
  assert.ok(Math.abs(hi[0] + lo[0]) < 1e-3);
});

test('decodeTipMesh reads the render page base64 arrays', () => {
  const b64 = (a: ArrayBufferView) =>
    Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
  const m = bar();
  const d = decodeTipMesh({
    position: b64(m.position),
    normal: b64(m.normal),
    parts: m.parts.map((p) => ({ mat: p.mat, index: b64(p.index) })),
  });
  assert.deepEqual([...d.position], [...m.position]);
  assert.deepEqual(
    d.parts.map((p) => [...p.index]),
    m.parts.map((p) => [...p.index]),
  );
});
