/**
 * The shop's quote request (`functions/api/teklif.ts`, the form at the foot of the pages): pure
 * helpers, shared with the form (`src/components/QuoteForm.tsx`) so both check the same rules.
 * The shop's own function: kiriciparca.com sends its requests itself, from its own domain
 * (Brevo, domain authenticated), to the shop's sales inbox.
 */

export const QUOTE_MAX_FILES = 3;
export const QUOTE_MAX_BYTES = 8 * 1024 * 1024;
/** Photos of the part or its drawing; every one goes out as it is (no zip needed). */
export const QUOTE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf'] as const;
export type QuoteExt = (typeof QUOTE_EXTENSIONS)[number];

/** Field limits (characters); the form uses the same. */
export const QUOTE_LIMITS = {
  name: 100,
  company: 150,
  email: 200,
  phone: 30,
  breaker: 150,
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

export type QuoteRequest = Record<QuoteField, string>;

/** Subject and plain-text body of the e-mail the sales inbox gets. */
export function quoteMail(
  q: QuoteRequest,
  files: readonly string[],
): { subject: string; text: string } {
  const who = q.company || q.name;
  const subject = `[Teklif · kiriciparca.com] ${who}${q.breaker ? ` — ${q.breaker}` : ''}`;
  const text = [
    'kiriciparca.com teklif formu',
    '',
    `Ad soyad: ${q.name}`,
    `Firma: ${q.company || '-'}`,
    `E-posta: ${q.email}`,
    `Telefon: ${q.phone || '-'}`,
    `Kırıcı marka / model: ${q.breaker || '-'}`,
    '',
    'İhtiyaç:',
    q.message || '-',
    '',
    `Ekler: ${files.length ? files.join(', ') : 'yok'}`,
    `Gönderildiği sayfa: ${q.page || '-'}`,
    '',
    'Bu e-postayı yanıtladığınızda cevabınız müşteriye gider.',
  ].join('\n');
  return { subject, text };
}
