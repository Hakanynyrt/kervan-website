import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extent, readGlb, unitless, unitProblems, writeGlb } from './glb-units.mjs';

/** A GLB like the shop's models: one quantized mesh node (int16, normalized) and a fitted part. */
const model = (scale: number, fittedAt: number) =>
  writeGlb({
    json: {
      asset: { version: '2.0' },
      scene: 0,
      scenes: [{ nodes: [0, 1] }],
      nodes: [
        { name: 'body', mesh: 0, scale: [scale, scale, scale] },
        {
          name: 'fitted',
          mesh: 0,
          scale: [scale / 4, scale / 4, scale / 4],
          translation: [fittedAt, 0, 0],
        },
      ],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      accessors: [
        {
          componentType: 5122,
          normalized: true,
          type: 'VEC3',
          count: 2,
          min: [-32767, -8000, -8000],
          max: [32767, 8000, 8000],
        },
      ],
    },
    bin: null,
  });

test('a model in metres is flagged; unitless sets its largest extent to 1 and keeps its shape', () => {
  const real = model(0.4, 0.1);
  assert.ok(unitProblems(real).length > 0);
  const u = unitless(real);
  assert.deepEqual(unitProblems(u), []);
  assert.ok(Math.abs(extent(readGlb(u).json) - 1) < 1e-9);
  const before = readGlb(real).json as { nodes: { scale: number[]; translation?: number[] }[] };
  const after = readGlb(u).json as { nodes: { scale: number[]; translation?: number[] }[] };
  // same proportions: every transform scaled by one factor
  const k = after.nodes[0].scale[0] / before.nodes[0].scale[0];
  assert.ok(Math.abs(after.nodes[1].translation![0] / before.nodes[1].translation![0] - k) < 1e-9);
});

test('a child in millimetres under a scaled parent still counts as a real size', () => {
  const g = readGlb(unitless(model(0.4, 0.1)));
  g.json.nodes![1].scale = [120, 120, 120];
  assert.ok(unitProblems(writeGlb(g)).some((p) => p.includes('transform above 1')));
});
