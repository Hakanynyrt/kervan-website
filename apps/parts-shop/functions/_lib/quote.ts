/**
 * The shop's quote request (`functions/api/teklif.ts`, the form at the foot of the pages): pure
 * helpers, shared with the form (`src/components/QuoteForm.tsx`) so both check the same rules.
 * The shop's own function: kiriciparca.com sends its requests itself, from its own domain
 * (Brevo, domain authenticated), to the shop's sales inbox.
 */

export const QUOTE_MAX_FILES = 5;
export const QUOTE_MAX_BYTES = 8 * 1024 * 1024;
/** Photos of the part, its drawing, or the buyer's own list (Excel, CSV); every one goes out as
 *  it is (no zip needed). */
export const QUOTE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf', 'xlsx', 'xls', 'csv'] as const;
export type QuoteExt = (typeof QUOTE_EXTENSIONS)[number];

/** Field limits (characters); the form uses the same. */
export const QUOTE_LIMITS = {
  name: 100,
  company: 150,
  email: 200,
  phone: 30,
  message: 3000,
  page: 300,
} as const;
export type QuoteField = keyof typeof QUOTE_LIMITS;

export type FileProblem = 'count' | 'size' | 'type';

export const isQuoteEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

export function extensionOf(name: string): string {
  const m = /\.([A-Za-z0-9]{1,8})$/.exec(name.trim());
  return m ? m[1].toLowerCase() : '';
}

const isQuoteExt = (ext: string): ext is QuoteExt =>
  (QUOTE_EXTENSIONS as readonly string[]).includes(ext);

/** The check the form makes before sending (names and sizes only). */
export function checkFileList(
  files: readonly { name: string; size: number }[],
): FileProblem | null {
  if (files.length > QUOTE_MAX_FILES) return 'count';
  if (files.reduce((n, f) => n + f.size, 0) > QUOTE_MAX_BYTES) return 'size';
  if (files.some((f) => !isQuoteExt(extensionOf(f.name)))) return 'type';
  return null;
}

const startsWith = (bytes: Uint8Array, sig: number[]): boolean =>
  bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b);

/** Does the content look like what its extension says? (first bytes only) */
export function matchesSignature(ext: QuoteExt, bytes: Uint8Array): boolean {
  switch (ext) {
    case 'pdf': {
      let head = '';
      for (let i = 0; i < Math.min(bytes.length, 1024); i++) head += String.fromCharCode(bytes[i]);
      return head.includes('%PDF-');
    }
    case 'png':
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'jpg':
    case 'jpeg':
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
    case 'xlsx':
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]);
    case 'xls':
      return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case 'csv':
      // Text: no NUL byte in the first 4 KB.
      return bytes.length > 0 && !bytes.subarray(0, 4096).includes(0);
  }
}

/** The server's check: count, total size, extension and content. */
export function checkFiles(
  files: readonly { name: string; bytes: Uint8Array }[],
): FileProblem | null {
  const listed = checkFileList(files.map((f) => ({ name: f.name, size: f.bytes.length })));
  if (listed) return listed;
  for (const f of files) {
    const ext = extensionOf(f.name);
    if (!isQuoteExt(ext) || !matchesSignature(ext, f.bytes)) return 'type';
  }
  return null;
}

/** A file name safe for an attachment: no path or markup characters, at most 100 characters. */
export function safeFileName(raw: string, index: number): string {
  const ext = extensionOf(raw);
  const stem =
    raw
      .split(/[\\/]/)
      .pop()!
      .replace(/\.[A-Za-z0-9]{1,8}$/, '')
      .normalize('NFC')
      .replace(/[^\p{L}\p{N} ._()-]+/gu, '_')
      .replace(/\s+/g, ' ')
      .replace(/^[\s._-]+|[\s._-]+$/g, '')
      .slice(0, 90) || `ek-${index + 1}`;
  return ext ? `${stem}.${ext}` : stem;
}

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/* The request list: one row per breaker and part (owner, 2026-12-13: "one model, or 5, or 100").
   Rows are added in the form, pasted from Excel, or sent as a list file. */

/** Rows a request carries; a longer list goes as an Excel or CSV attachment. */
export const QUOTE_MAX_ITEMS = 300;
export const ITEM_LIMITS = { breaker: 150, part: 150, qty: 12 } as const;
export interface QuoteItem {
  breaker: string;
  part: string;
  qty: string;
}

const clip = (v: unknown, n: number): string =>
  (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
    .replace(/\p{Cc}+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, n);

const itemOf = (breaker: unknown, part: unknown, qty: unknown): QuoteItem => ({
  breaker: clip(breaker, ITEM_LIMITS.breaker),
  part: clip(part, ITEM_LIMITS.part),
  qty: clip(qty, ITEM_LIMITS.qty),
});

const filled = (x: QuoteItem): boolean => Boolean(x.breaker || x.part || x.qty);

/** The rows as the server takes them (the form's JSON): clipped, empty rows dropped, capped. */
export function cleanItems(raw: unknown): QuoteItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, QUOTE_MAX_ITEMS * 2)
    .map((r) => {
      const o = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
      return itemOf(o.breaker, o.part, o.qty);
    })
    .filter(filled)
    .slice(0, QUOTE_MAX_ITEMS);
}

/** A quantity cell: "2", "2 adet", "x2", "2,5". */
const QTY = /^(?:[x×]\s*)?\d{1,6}(?:[.,]\d{1,3})?\s*(?:adet|ad\.?|tane|pcs|pc|pieces?)?$/i;
/** A single-column line ending in a marked quantity: "HB 20G keski 2 adet", "HB 20G x2". A bare
 *  trailing number is part of the name ("F 22"). */
const TRAILING_QTY =
  /^(.*\S)\s+(?:[x×]\s*(\d{1,6})|(\d{1,6})\s*(?:adet|ad\.|tane|pcs|pc|pieces?))$/i;
const HEADER = /marka|model|kırıcı|kirici|parça|parca|adet|miktar|brand|breaker|part|qty|quantity/i;

/**
 * A list pasted from a spreadsheet or typed one row per line: tab, semicolon or "|" separated
 * columns read as breaker, part, quantity (more columns join the part). One column: the whole
 * line is the breaker, with a marked quantity at its end taken out. A first line of column
 * names is skipped.
 */
export function parseItemList(text: string): QuoteItem[] {
  const out: QuoteItem[] = [];
  const lines = text.split(/\r\n|\r|\n/);
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    const sep = line.includes('\t')
      ? '\t'
      : line.includes(';')
        ? ';'
        : line.includes('|')
          ? '|'
          : null;
    const cells = (sep ? line.split(sep) : [line]).map((c) =>
      c
        .trim()
        .replace(/^"(.*)"$/s, '$1')
        .replace(/""/g, '"')
        .trim(),
    );
    while (cells.length > 1 && !cells[cells.length - 1]) cells.pop();
    let row: QuoteItem;
    if (cells.length === 1) {
      const m = TRAILING_QTY.exec(cells[0]);
      row = m ? itemOf(m[1], '', m[2] ?? m[3]) : itemOf(cells[0], '', '');
    } else if (cells.length === 2) {
      row = QTY.test(cells[1]) ? itemOf(cells[0], '', cells[1]) : itemOf(cells[0], cells[1], '');
    } else {
      const [b, p, q, ...rest] = cells;
      row =
        QTY.test(q) || !q
          ? itemOf(b, [p, ...rest].filter(Boolean).join(' · '), q)
          : itemOf(b, [p, q, ...rest].filter(Boolean).join(' · '), '');
    }
    const isHeader =
      out.length === 0 &&
      i === lines.findIndex((l) => l.trim()) &&
      !/\d/.test(row.qty) &&
      HEADER.test(`${row.breaker} ${row.part} ${row.qty}`) &&
      cells.length > 1;
    if (!isHeader && filled(row)) out.push(row);
  });
  return out;
}

/** A spreadsheet cell: quoted, and never read as a formula when the file is opened. */
const csvCell = (v: string): string =>
  `"${(/^[=+\-@\t]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

/** The rows as a CSV the sales inbox opens in Excel (UTF-8 with BOM, semicolons as in TR Excel). */
export function itemsCsv(items: readonly QuoteItem[]): string {
  const rows = [['Sıra', 'Kırıcı marka / model', 'Ne lazım', 'Adet']].concat(
    items.map((x, i) => [String(i + 1), x.breaker, x.part, x.qty]),
  );
  return '\ufeff' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

/** Rows above this go out as a CSV attachment too. */
export const ITEMS_CSV_FROM = 6;

export type QuoteRequest = Record<QuoteField, string>;

/** Subject and plain-text body of the e-mail the sales inbox gets. */
export function quoteMail(
  q: QuoteRequest,
  items: readonly QuoteItem[],
  files: readonly string[],
): { subject: string; text: string } {
  const who = q.company || q.name;
  const first = items[0] ? [items[0].breaker, items[0].part].filter(Boolean).join(' ') : '';
  const more = items.length > 1 ? ` (+${items.length - 1} satır)` : '';
  const subject = `[Teklif · kiriciparca.com] ${who}${first ? ` — ${first}${more}` : ''}`;
  const list = items.length
    ? items.map((x, i) => `${i + 1}. ${x.breaker || '-'} | ${x.part || '-'} | ${x.qty || '-'}`)
    : ['-'];
  const text = [
    'kiriciparca.com teklif formu',
    '',
    `Ad soyad: ${q.name}`,
    `Firma: ${q.company || '-'}`,
    `E-posta: ${q.email}`,
    `WhatsApp: ${q.phone || '-'}`,
    '',
    `Talep listesi (${items.length} satır; kırıcı | ne lazım | adet):`,
    ...list,
    '',
    'Not:',
    q.message || '-',
    '',
    `Ekler: ${files.length ? files.join(', ') : 'yok'}`,
    `Gönderildiği sayfa: ${q.page || '-'}`,
    '',
    'Bu e-postayı yanıtladığınızda cevabınız müşteriye gider.',
  ].join('\n');
  return { subject, text };
}
