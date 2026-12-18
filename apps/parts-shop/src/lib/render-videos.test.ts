import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RENDER_VIDEOS, galleryVideo, renderVideo, renderVideoFiles } from './render-videos.ts';
import { ROD_SETS, SMALL_PARTS } from './small-parts.ts';

test('a render video is found from any version of its hero', () => {
  const v = RENDER_VIDEOS['saplama-takim-furukawa-hb15g'];
  assert.equal(renderVideo('/photos/parca/saplama-takim-furukawa-hb15g-vitrin-01'), v);
  assert.equal(renderVideo('/photos/parca/saplama-takim-furukawa-hb15g-vitrin-02'), v);
  assert.equal(renderVideo('/photos/parca/saplama-takim-furukawa-f22-vitrin-01'), undefined);
  assert.equal(renderVideo(undefined), undefined);
  assert.equal(galleryVideo(undefined), undefined);
});

test('every render video has its files, small enough for a part page', () => {
  const files = new Set([...ROD_SETS, ...Object.values(SMALL_PARTS).flat()].map((p) => p.file));
  for (const [stem, v] of Object.entries(RENDER_VIDEOS)) {
    assert.ok(files.has(stem), `${stem}: no render with this file`);
    assert.match(v.base, /-\d\d$/);
    const f = renderVideoFiles(v);
    for (const p of [f.mp4, f.jpg]) assert.ok(fs.existsSync(`public${p}`), `${p} missing`);
    // Pilot budget: about 1 MB, never over 2 MiB (owner's plan: 720p, ≤1–1.5 MB).
    assert.ok(fs.statSync(`public${f.mp4}`).size <= 2 * 1024 * 1024, `${f.mp4} over 2 MiB`);
  }
});
