/**
 * kiriciparca.com/api/teklif: the quote form at the foot of the shop's pages
 * (src/components/QuoteForm.tsx). The shop's own function, unrelated to the other two sites:
 * same-origin POST (multipart), honeypot, field and file checks (functions/_lib/quote.ts), then
 * the request list (rows of breaker, part, quantity; a long list also goes as a CSV), then
 * one e-mail through Brevo from the shop's own domain to the shop's sales inbox, with the
 * visitor as Reply-To. Nothing is stored and no field or file content is logged.
 *
 * Env (kervan-parts-shop Pages project, Production + Preview):
 *   BREVO_API_KEY   required; without it every request answers delivered: false
 *   QUOTE_MAIL_TO   inbox (default satis@kiriciparca.com)
 *   QUOTE_MAIL_FROM sender (default teklif@kiriciparca.com; the domain is authenticated in Brevo)
 *
 * Response: { ok, delivered, status } — `status` is a diagnostic (Brevo's HTTP status, 'error',
 * 'nokey' or 'honeypot'), never a body or key. The form shows success only when `delivered`.
 */
import {
  ITEMS_CSV_FROM,
  QUOTE_LIMITS,
  checkFiles,
  cleanItems,
  isQuoteEmail,
  itemsCsv,
  quoteMail,
  safeFileName,
  toBase64,
  type QuoteField,
  type QuoteRequest,
} from '../_lib/quote';

interface Env {
  BREVO_API_KEY?: string;
  QUOTE_MAIL_TO?: string;
  QUOTE_MAIL_FROM?: string;
}

interface Ctx {
  request: Request;
  env: Env;
}

const json = (body: unknown, status = 200): Response =>
  Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });

/** Only the shop's own pages post here: the browser's Origin must be the request's own. */
const sameOrigin = (request: Request): boolean =>
  request.headers.get('Origin') === new URL(request.url).origin;

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  if (!sameOrigin(request)) return json({ ok: false, error: 'origin' }, 403);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'parse' }, 400);
  }
  const q = Object.fromEntries(
    (Object.keys(QUOTE_LIMITS) as QuoteField[]).map((k) => [
      k,
      String(form.get(k) ?? '')
        .trim()
        .slice(0, QUOTE_LIMITS[k]),
    ]),
  ) as QuoteRequest;

  // Honeypot: hidden from people; autofill may copy the visitor's own data into it.
  const trap = String(form.get('hp_ref') ?? '').trim();
  if (trap && ![q.name, q.email, q.phone, q.company].includes(trap))
    return json({ ok: true, delivered: false, status: 'honeypot' });

  if (!q.name || !isQuoteEmail(q.email)) return json({ ok: false, error: 'validation' }, 422);

  let items: ReturnType<typeof cleanItems> = [];
  try {
    items = cleanItems(JSON.parse(String(form.get('items') ?? '[]').slice(0, 200_000)));
  } catch {
    items = [];
  }

  const uploads = form
    .getAll('attachment')
    .filter((v): v is File => typeof v !== 'string' && (v.size > 0 || v.name !== ''));
  const files = [];
  for (const f of uploads)
    files.push({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
  const problem = checkFiles(files);
  if (problem) return json({ ok: false, error: 'attachment', reason: problem }, 422);
  const attachment = files.map((f, i) => ({
    name: safeFileName(f.name, i),
    content: toBase64(f.bytes),
  }));

  if (items.length >= ITEMS_CSV_FROM)
    attachment.push({
      name: 'talep-listesi.csv',
      content: toBase64(new TextEncoder().encode(itemsCsv(items))),
    });

  if (!env.BREVO_API_KEY) return json({ ok: true, delivered: false, status: 'nokey' });
  const { subject, text } = quoteMail(
    q,
    items,
    attachment.map((a) => a.name),
  );
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { email: env.QUOTE_MAIL_FROM ?? 'teklif@kiriciparca.com', name: 'kiriciparca.com' },
        to: [{ email: env.QUOTE_MAIL_TO ?? 'satis@kiriciparca.com' }],
        replyTo: { email: q.email, name: q.name },
        subject,
        textContent: text,
        ...(attachment.length ? { attachment } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error('Brevo quote mail failed:', r.status);
    return json({ ok: true, delivered: r.ok, status: r.status });
  } catch {
    console.error('Brevo quote mail failed: error');
    return json({ ok: true, delivered: false, status: 'error' });
  }
};

export const onRequest = async (): Promise<Response> => json({ ok: false, error: 'method' }, 405);
