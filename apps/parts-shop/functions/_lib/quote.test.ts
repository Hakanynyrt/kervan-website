import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  QUOTE_MAX_ITEMS,
  checkFileList,
  checkFiles,
  cleanItems,
  isQuoteEmail,
  itemsCsv,
  parseItemList,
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

test('list files (Excel, CSV) whose content matches pass', () => {
  const XLSX = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]);
  const XLS = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0]);
  const CSV = new TextEncoder().encode('model;parça;adet\n');
  assert.equal(
    checkFiles([
      { name: 'liste.xlsx', bytes: XLSX },
      { name: 'eski.XLS', bytes: XLS },
      { name: 'liste.csv', bytes: CSV },
    ]),
    null,
  );
});

test('a renamed file, another type, too many or too large files are refused', () => {
  assert.equal(checkFiles([{ name: 'a.jpg', bytes: PNG }]), 'type');
  assert.equal(checkFiles([{ name: 'a.exe', bytes: JPG }]), 'type');
  assert.equal(checkFiles([{ name: 'liste.xlsx', bytes: PDF }]), 'type');
  assert.equal(checkFiles([{ name: 'liste.csv', bytes: new Uint8Array([0x61, 0, 0x62]) }]), 'type');
  assert.equal(checkFiles(Array(6).fill({ name: 'a.jpg', bytes: JPG })), 'count');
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

test('a pasted Excel list becomes rows; a header line is skipped', () => {
  const rows = parseItemList(
    'Marka/Model\tParça\tAdet\nFurukawa HB 20G\tKeski uç\t2\n\nSoosan SB 50\tBurç\t1 adet\r\nMontabert V45\tAlt gövde\n',
  );
  assert.deepEqual(rows, [
    { breaker: 'Furukawa HB 20G', part: 'Keski uç', qty: '2' },
    { breaker: 'Soosan SB 50', part: 'Burç', qty: '1 adet' },
    { breaker: 'Montabert V45', part: 'Alt gövde', qty: '' },
  ]);
});

test('semicolons, two columns and single lines', () => {
  assert.deepEqual(parseItemList('"HB 20G";"Kama";3'), [
    { breaker: 'HB 20G', part: 'Kama', qty: '3' },
  ]);
  assert.deepEqual(parseItemList('HB 20G\t4'), [{ breaker: 'HB 20G', part: '', qty: '4' }]);
  assert.deepEqual(parseItemList('Furukawa F 22\nHB 20G keski x2\nSB 50 sivri 5 adet'), [
    { breaker: 'Furukawa F 22', part: '', qty: '' },
    { breaker: 'HB 20G keski', part: '', qty: '2' },
    { breaker: 'SB 50 sivri', part: '', qty: '5' },
  ]);
  assert.deepEqual(parseItemList('a\tb\tnot a number\textra'), [
    { breaker: 'a', part: 'b · not a number · extra', qty: '' },
  ]);
});

test('the server keeps clean, non-empty, capped rows', () => {
  assert.deepEqual(cleanItems('x'), []);
  assert.deepEqual(
    cleanItems([
      { breaker: ' HB\u0000 20G ', part: 'Uç', qty: 2 },
      { breaker: '', part: '', qty: '' },
      null,
    ]),
    [{ breaker: 'HB 20G', part: 'Uç', qty: '2' }],
  );
  const many = Array.from({ length: 500 }, (_, i) => ({ breaker: `M ${i}`, part: '', qty: '1' }));
  assert.equal(cleanItems(many).length, QUOTE_MAX_ITEMS);
  assert.equal(cleanItems([{ breaker: 'x'.repeat(400) }])[0].breaker.length, 150);
});

test('the CSV opens in Excel and never runs a formula', () => {
  const csv = itemsCsv([{ breaker: '=HYPERLINK("x")', part: 'Uç; "keski"', qty: '2' }]);
  assert.ok(csv.startsWith('\ufeff"Sıra";'));
  assert.ok(csv.endsWith(`"1";"'=HYPERLINK(""x"")";"Uç; ""keski""";"2"\r\n`));
});

test('the mail lists every row and names the first in the subject', () => {
  const { subject, text } = quoteMail(
    {
      name: 'Ali',
      company: 'ABC İnşaat',
      email: 'a@b.co',
      phone: '',
      message: 'Acil',
      page: 'https://kiriciparca.com/',
    },
    [
      { breaker: 'Montabert V45', part: 'Keski uç', qty: '2' },
      { breaker: 'HB 20G', part: 'Burç', qty: '' },
    ],
    ['uc.jpg'],
  );
  assert.equal(
    subject,
    '[Teklif · kiriciparca.com] ABC İnşaat — Montabert V45 Keski uç (+1 satır)',
  );
  assert.match(text, /WhatsApp: -/);
  assert.match(text, /1\. Montabert V45 \| Keski uç \| 2\n2\. HB 20G \| Burç \| -/);
  assert.match(text, /Ekler: uc\.jpg/);
  assert.doesNotMatch(text, /Telefon/);
});
