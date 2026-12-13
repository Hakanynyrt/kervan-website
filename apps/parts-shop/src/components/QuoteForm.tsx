import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput, type TextInputType } from '@astryxdesign/core/TextInput';
import {
  QUOTE_EXTENSIONS,
  QUOTE_LIMITS,
  checkFileList,
  isQuoteEmail,
  type FileProblem,
} from '../../functions/_lib/quote';
import { trackConversion } from '../lib/ads';
import type { Dict } from '../lib/dict';
import { legalPath } from '../lib/legal';
import { localePath } from '../lib/locale-path';
import type { Lang } from '../types';
import { SHOP_EMAIL } from '../lib/site';
import { FIELD_RING, FIELD_TEXT, FOCUS, WRAP, whatsappHref } from './Layout';
import { QuoteItems, filledItems, newRow, type ItemRow } from './QuoteItems';

const ACCEPT = QUOTE_EXTENSIONS.map((e) => `.${e}`).join(',');
const EMPTY = { name: '', company: '', email: '', phone: '', message: '' };
type Key = keyof typeof EMPTY;
type State = 'idle' | 'sending' | 'success' | 'error';

/**
 * "Teklif isteyin": the quote form at the foot of every page but the palet (owner, 2026-12-13:
 * kervanheat.com's form brings many requests). Contact is WhatsApp or e-mail only (owner,
 * 2026-12-13: no phone calls). The request list (`QuoteItems`) takes one row or hundreds. Posts same-origin to the shop's own function
 * (`functions/api/teklif.ts`), which e-mails the request to the shop's sales inbox. Success is
 * shown only when the server says the e-mail went out; it counts one `form` conversion.
 */
export function QuoteForm({ t, lang }: { t: Dict; lang: Lang }) {
  const q = t.quoteForm;
  const [values, setValues] = useState(EMPTY);
  const [rows, setRows] = useState<ItemRow[]>(() => [newRow()]);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<FileProblem | null>(null);
  const [emailError, setEmailError] = useState(false);
  const [state, setState] = useState<State>('idle');
  const fileRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const set = (k: Key) => (v: string) =>
    setValues((s) => ({ ...s, [k]: v.slice(0, QUOTE_LIMITS[k]) }));

  function pickFiles(list: FileList | null) {
    const chosen = list ? Array.from(list) : [];
    const problem = checkFileList(chosen);
    setFileError(problem);
    setFiles(problem ? [] : chosen);
    if (problem && fileRef.current) fileRef.current.value = '';
  }

  function clearFiles() {
    setFiles([]);
    setFileError(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'sending') return;
    if (!isQuoteEmail(values.email.trim())) {
      setEmailError(true);
      emailRef.current?.focus();
      return;
    }
    setEmailError(false);
    setState('sending');
    const fd = new FormData();
    for (const k of Object.keys(EMPTY) as Key[]) fd.append(k, values[k]);
    fd.append('items', JSON.stringify(filledItems(rows)));
    fd.append('page', window.location.href.slice(0, QUOTE_LIMITS.page));
    const trap = (e.currentTarget.elements.namedItem('hp_ref') as HTMLInputElement | null)?.value;
    fd.append('hp_ref', trap ?? '');
    for (const f of files) fd.append('attachment', f, f.name);
    try {
      const r = await fetch('/api/teklif', { method: 'POST', body: fd });
      const j = (await r.json().catch(() => ({}))) as {
        delivered?: boolean;
        error?: string;
        reason?: FileProblem;
      };
      if (r.status === 422 && j.error === 'attachment' && j.reason) {
        setFileError(j.reason);
        setState('idle');
        return;
      }
      if (r.ok && j.delivered === true) {
        setState('success');
        setValues(EMPTY);
        setRows(() => [newRow()]);
        clearFiles();
        trackConversion('form');
      } else setState('error');
    } catch {
      setState('error');
    }
  }

  const input = (k: Exclude<Key, 'message'>, type: TextInputType = 'text', auto?: string) => (
    <TextInput
      id={`q-${k}`}
      ref={k === 'email' ? emailRef : undefined}
      label={q[k]}
      size="lg"
      type={type}
      autoComplete={auto}
      value={values[k]}
      onChange={set(k)}
      status={k === 'email' && emailError ? { type: 'error' } : undefined}
      aria-describedby={k === 'email' && emailError ? 'q-email-err' : undefined}
      containerClassName="[&_label]:font-medium"
      controlClassName={`px-3 ${FIELD_TEXT}`}
      {...(k === 'name' || k === 'email' ? { required: true, 'aria-required': true } : {})}
    />
  );

  return (
    <section aria-labelledby="teklif-formu" className="mt-12 border-t border-hair md:mt-24">
      <div
        className={`${WRAP} grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14`}
      >
        <div>
          <h2
            id="teklif-formu"
            className="m-0 font-sans text-2xl font-semibold text-ink md:text-3xl"
          >
            {q.title}
          </h2>
          <p className="m-0 mt-3 max-w-[46ch] font-sans text-base text-ink-mid">{q.lead}</p>
          <dl className="m-0 mt-6 grid max-w-[46ch] grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-hair pt-4 font-sans text-base">
            <dt className="text-ink-mid">{q.whatsappLabel}</dt>
            <dd className="m-0">
              <a
                href={whatsappHref(t.nav.quoteText)}
                className={`text-ink underline-offset-2 hover:underline ${FOCUS}`}
              >
                {q.whatsappLink}
              </a>
            </dd>
            <dt className="text-ink-mid">{q.emailLabel}</dt>
            <dd className="m-0">
              <a
                href={`mailto:${SHOP_EMAIL}`}
                className={`text-ink underline-offset-2 hover:underline ${FOCUS}`}
              >
                {SHOP_EMAIL}
              </a>
            </dd>
          </dl>
        </div>
        <form
          onSubmit={onSubmit}
          noValidate
          aria-labelledby="teklif-formu"
          className="grid grid-cols-1 gap-x-4 gap-y-3 border border-hair-strong bg-bg p-4 sm:grid-cols-2 md:p-6"
        >
          {/* Honeypot: hidden (not off-screen) so autofill skips it; see functions/api/teklif.ts. */}
          <div hidden aria-hidden="true">
            <input
              type="text"
              name="hp_ref"
              tabIndex={-1}
              autoComplete="off"
              data-1p-ignore
              data-lpignore="true"
            />
          </div>
          <p className="m-0 font-sans text-sm text-ink-mid sm:col-span-2">{q.required}</p>
          {input('name', 'text', 'name')}
          {input('company', 'text', 'organization')}
          <div>
            {input('email', 'email', 'email')}
            {emailError && (
              <p id="q-email-err" role="alert" className="m-0 mt-1 text-sm font-medium text-err">
                {q.emailError}
              </p>
            )}
          </div>
          {input('phone', 'tel', 'tel')}
          <QuoteItems t={t} rows={rows} setRows={setRows} />
          <TextArea
            id="q-message"
            label={q.message}
            rows={4}
            value={values.message}
            onChange={set('message')}
            containerClassName="sm:col-span-2 [&_label]:font-medium [&_textarea]:text-base"
            controlClassName={FIELD_RING}
          />
          <div className="sm:col-span-2">
            <span className="block font-sans text-sm font-medium text-ink">{q.files}</span>
            {/* The browser's own picker says "Choose Files" in its own language: the input is
                hidden visually and its label is the button, so the page's language is used. */}
            <input
              ref={fileRef}
              id="q-files"
              type="file"
              multiple
              accept={ACCEPT}
              aria-describedby="q-files-hint q-files-state"
              onChange={(e) => pickFiles(e.currentTarget.files)}
              className="peer sr-only"
            />
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <label
                htmlFor="q-files"
                className="inline-flex min-h-11 cursor-pointer items-center rounded-[4px] border border-hair-strong bg-bg-soft px-4 font-sans text-sm font-medium text-ink hover:border-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
              >
                {q.filesPick}
              </label>
              <span id="q-files-state" className="font-sans text-sm text-ink-mid">
                {files.length ? files.map((f) => f.name).join(', ') : q.filesNone}
              </span>
            </div>
            <p id="q-files-hint" className="m-0 mt-1 font-sans text-sm text-ink-mid">
              {q.filesHint}
            </p>
            {files.length > 0 && (
              <button
                type="button"
                onClick={clearFiles}
                className={`mt-1 cursor-pointer border-0 bg-transparent p-0 py-2 font-sans text-sm text-ink underline underline-offset-2 ${FOCUS}`}
              >
                {q.filesClear}
              </button>
            )}
            {fileError && (
              <p role="alert" className="m-0 mt-1 font-sans text-sm font-medium text-err">
                {q.fileError[fileError]}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 font-sans text-sm text-ink-mid">
              {q.privacy}
              <a
                href={localePath(legalPath('kvkk'), lang)}
                className={`text-ink underline underline-offset-2 ${FOCUS}`}
              >
                {q.privacyLink}
              </a>
            </p>
            <Button
              type="submit"
              label={state === 'sending' ? q.sending : q.submit}
              variant="primary"
              size="lg"
              isLoading={state === 'sending'}
              className="shrink-0 px-6"
            />
          </div>
          <div role="status" className="sm:col-span-2">
            {state === 'success' && (
              <p className="m-0 font-sans text-base font-semibold text-ink">{q.success}</p>
            )}
          </div>
          {state === 'error' && (
            <p
              role="alert"
              className="m-0 font-sans text-base font-semibold text-err sm:col-span-2"
            >
              {q.errorLead}
              <a
                href={whatsappHref(t.nav.quoteText)}
                className="whitespace-nowrap underline underline-offset-2"
              >
                WhatsApp
              </a>
              {q.errorOr}
              <a href={`mailto:${SHOP_EMAIL}`} className="underline underline-offset-2">
                {SHOP_EMAIL}
              </a>
              {q.errorTail}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
