import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkFileList,
  checkFiles,
  isQuoteEmail,
  quoteMail,
  safeFileName,
  toBase64,
} from './quote.ts';

const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
const PDF = new TextEncoder().encode('%PDF-1.7\n');

test('photos and PDFs whose content matches pass', () => {
  assert.equal(
    checkFiles([
      { name: 'uc.JPG', bytes: JPG },
      { name: 'a.png', bytes: PNG },
      { name: 'cizim.pdf', bytes: PDF },
    ]),
    null,
  );
});

test('a renamed file, another type, too many or too large files are refused', () => {
  assert.equal(checkFiles([{ name: 'a.jpg', bytes: PNG }]), 'type');
  assert.equal(checkFiles([{ name: 'a.exe', bytes: JPG }]), 'type');
  assert.equal(checkFiles(Array(4).fill({ name: 'a.jpg', bytes: JPG })), 'count');
  assert.equal(checkFileList([{ name: 'a.jpg', size: 9 * 1024 * 1024 }]), 'size');
  assert.equal(checkFileList([{ name: 'noext', size: 1 }]), 'type');
});

test('e-mail rule and safe file names', () => {
  assert.equal(isQuoteEmail('a@b.co'), true);
  assert.equal(isQuoteEmail('a@b'), false);
  assert.equal(safeFileName('C:\\x\\<uç> foto.JPG', 0), 'uç_ foto.jpg');
  assert.equal(safeFileName('.jpg', 1), 'ek-2.jpg');
});

test('base64 matches the platform', () => {
  const bytes = new Uint8Array(70000).map((_, i) => i % 251);
  assert.equal(toBase64(bytes), Buffer.from(bytes).toString('base64'));
});

test('the mail names the company and breaker in the subject', () => {
  const { subject, text } = quoteMail(
    {
      name: 'Ali',
      company: 'ABC İnşaat',
      email: 'a@b.co',
      phone: '',
      breaker: 'Montabert V45',
      message: '2 adet keski uç',
      page: 'https://kiriciparca.com/',
    },
    ['uc.jpg'],
  );
  assert.equal(subject, '[Teklif · kiriciparca.com] ABC İnşaat — Montabert V45');
  assert.match(text, /Telefon: -/);
  assert.match(text, /Ekler: uc\.jpg/);
});
