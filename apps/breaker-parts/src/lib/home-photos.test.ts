import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERO_PHOTO, photoSrcSet } from './home-photos.ts';

const SRC = new URL('..', import.meta.url).pathname;
const PUBLIC = new URL('../../public', import.meta.url).pathname;

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  );

test('every -w1280 photo the pages name has its -w640 phone copy (the hero excepted)', () => {
  const named = new Set(
    files(SRC).flatMap(
      (f) => readFileSync(f, 'utf8').match(/\/photos\/[\w/-]+-w1280\.webp/g) ?? [],
    ),
  );
  named.delete(HERO_PHOTO);
  // types.ts only names one in a comment.
  named.delete('/photos/uclar/uclar-yard-w1280.webp');
  assert.ok(named.size > 5);
  for (const img of named) {
    const set = photoSrcSet(img);
    assert.ok(set, img);
    for (const url of set.split(', ').map((s) => s.split(' ')[0])) {
      assert.ok(existsSync(join(PUBLIC, url)), `missing ${url}`);
    }
  }
});

test('other files get no srcset', () => {
  assert.equal(photoSrcSet('/photos/uclar/keski-detay-01-w1000.webp'), undefined);
});
