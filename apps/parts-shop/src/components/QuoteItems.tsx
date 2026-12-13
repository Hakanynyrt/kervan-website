import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import { fold } from '@kervan/tips';
import {
  ITEM_LIMITS,
  QUOTE_MAX_ITEMS,
  parseItemList,
  type QuoteItem,
} from '../../functions/_lib/quote';
import type { Dict } from '../lib/dict';
import { findModels, makesByModels, type MakeModels, type ModelRef } from '../lib/finder';
import { FOCUS } from './Layout';
import { loadIndex } from './BreakerSearch';

/**
 * The quote form's request list (owner, 2026-12-13: "one breaker, or 5, or 100"): one row per
 * breaker and part, with a quantity. The breaker field suggests the catalogue's makes and models
 * as the buyer types (the header search's names-only index, `loadIndex`), and its arrow lists the
 * makes without typing: a make opens its models. The part field suggests the shop's part groups.
 * Both take free text. A list copied from Excel and pasted into a breaker field (or the "paste"
 * box) becomes rows (`parseItemList`); a longer list than `QUOTE_MAX_ITEMS` goes as a file.
 */

export interface ItemRow extends QuoteItem {
  id: number;
}

type Index = readonly MakeModels<ModelRef>[];

interface Option {
  value: string;
  label: string;
  hint?: string;
  /** A make: picking it fills "Make " and lists its models. */
  more?: boolean;
}

/** Suggestions shown at once; the list scrolls. */
const SHOWN = 60;

const FIELD =
  'h-11 w-full min-w-0 rounded-[4px] border border-hair-strong bg-bg px-3 font-sans text-base text-ink placeholder:text-ink-soft focus-visible:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

/** A text field with a list of suggestions under it (ARIA 1.2 combobox, list autocomplete). */
function SuggestField({
  id,
  label,
  rowLabel,
  labelClassName,
  value,
  placeholder,
  maxLength,
  browse,
  options,
  onChange,
  onWarm,
  onPasteList,
}: {
  id: string;
  label: string;
  /** "Satır 3: ", read before the label (the row number is on screen). */
  rowLabel: string;
  labelClassName: string;
  value: string;
  placeholder: string;
  maxLength: number;
  browse: string;
  options: (value: string) => Option[];
  onChange: (v: string) => void;
  onWarm?: () => void;
  onPasteList?: (text: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = `${id}-list`;
  const list = useMemo(() => (open ? options(value).slice(0, SHOWN) : []), [open, options, value]);
  const shown = open && list.length > 0;

  useEffect(() => {
    if (!shown) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [shown]);

  useEffect(() => {
    if (active < 0) return;
    document.getElementById(`${id}-o${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, id]);

  const choose = (o: Option) => {
    onChange(o.value.slice(0, maxLength));
    setActive(-1);
    setOpen(Boolean(o.more));
    input.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      onWarm?.();
      if (!open) {
        setOpen(true);
        return;
      }
      const n = list.length;
      if (!n) return;
      setActive((i) => (e.key === 'ArrowDown' ? (i + 1) % n : i <= 0 ? n - 1 : i - 1));
    } else if (e.key === 'Enter') {
      // Never the form's submit from a list field: a half-typed row must not send the request.
      e.preventDefault();
      if (shown && active >= 0) choose(list[active]);
      else setOpen(false);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (onPasteList && /[\t\n\r]/.test(text.trim()) && onPasteList(text)) e.preventDefault();
  };

  return (
    <div ref={box} className="relative min-w-0">
      <label htmlFor={id} className={labelClassName}>
        <span className="sr-only">{rowLabel}</span>
        {label}
      </label>
      <div className="relative">
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown && active >= 0 ? `${id}-o${active}` : undefined}
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(e) => {
            onChange(e.currentTarget.value);
            setActive(-1);
            setOpen(true);
            onWarm?.();
          }}
          onFocus={onWarm}
          onClick={() => setOpen(true)}
          onKeyDown={onKey}
          onPaste={onPaste}
          onBlur={(e) => {
            if (!box.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
          }}
          className={`${FIELD} pr-10`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={browse}
          title={browse}
          onClick={() => {
            onWarm?.();
            setOpen((o) => !o);
            input.current?.focus();
          }}
          className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-ink-mid hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
            <path
              d="M5 7.5l5 5 5-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!shown}
        className="absolute inset-x-0 top-[calc(100%+4px)] z-30 m-0 max-h-72 list-none overflow-y-auto rounded-sm border border-hair-strong bg-bg p-0 shadow-[0_6px_18px_rgb(0_0_0/0.12)]"
      >
        {list.map((o, i) => (
          <li
            key={`${o.value}-${i}`}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={i === active}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(o)}
            className="flex min-h-11 cursor-pointer items-center justify-between gap-3 border-t border-hair px-3 font-sans text-[15px] text-ink first:border-t-0 hover:bg-bg-soft aria-selected:bg-bg-soft aria-selected:outline aria-selected:outline-2 aria-selected:-outline-offset-2 aria-selected:outline-brand"
          >
            <span className={o.more ? 'font-semibold' : ''}>{o.label}</span>
            {o.hint && (
              <span className="whitespace-nowrap text-[13px] text-ink-mid">{o.hint} →</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

let nextId = 1;
export const newRow = (x?: Partial<QuoteItem>): ItemRow => ({
  id: nextId++,
  breaker: x?.breaker ?? '',
  part: x?.part ?? '',
  qty: x?.qty ?? '',
});

const isEmpty = (r: QuoteItem) => !r.breaker.trim() && !r.part.trim() && !r.qty.trim();

/** The rows the request sends: trimmed, empty ones dropped. */
export const filledItems = (rows: readonly ItemRow[]): QuoteItem[] =>
  rows
    .map(({ breaker, part, qty }) => ({
      breaker: breaker.trim(),
      part: part.trim(),
      qty: qty.trim(),
    }))
    .filter((r) => !isEmpty(r));

export function QuoteItems({
  t,
  rows,
  setRows,
}: {
  t: Dict;
  rows: ItemRow[];
  setRows: (f: (rows: ItemRow[]) => ItemRow[]) => void;
}) {
  const q = t.quoteForm.items;
  const uid = useId();
  const [index, setIndex] = useState<Index | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [note, setNote] = useState('');
  const focusRow = useRef<number | null>(null);

  useEffect(() => {
    if (focusRow.current === null) return;
    document.getElementById(`${uid}-b${focusRow.current}`)?.focus();
    focusRow.current = null;
  }, [rows, uid]);

  const warm = () => {
    if (!index) loadIndex().then(setIndex, () => undefined);
  };

  const makes = useMemo(() => (index ? makesByModels(index) : []), [index]);
  const breakerOptions = useMemo(
    () =>
      (v: string): Option[] => {
        if (!index) return [];
        const text = v.trim();
        if (!text)
          return makes.map((m) => ({
            value: `${m.brand} `,
            label: m.brand,
            hint: q.models(m.models.length),
            more: true,
          }));
        return findModels(index, text).hits.map((h) => ({ value: h.name, label: h.name }));
      },
    [index, makes, q],
  );
  const partOptions = useMemo(
    () =>
      (v: string): Option[] => {
        const w = fold(v);
        return q.parts
          .filter((p) => !w || fold(p).includes(w))
          .map((p) => ({ value: p, label: p }));
      },
    [q],
  );

  const update = (id: number, k: keyof QuoteItem) => (v: string) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [k]: v.slice(0, ITEM_LIMITS[k]) } : r)));

  /** Pasted rows replace row `at` when it is empty, else follow it (`null`: the end, replacing
   *  a lone empty row); capped at `QUOTE_MAX_ITEMS`. */
  const insert = (text: string, at: number | null): boolean => {
    const parsed = parseItemList(text);
    if (!parsed.length) {
      setNote(q.pasteNone);
      return false;
    }
    const pos = at === null ? rows.length - 1 : rows.findIndex((r) => r.id === at);
    const target = rows[pos];
    const replace = target !== undefined && isEmpty(target) && (at !== null || rows.length === 1);
    const before = rows.slice(0, replace ? pos : pos + 1);
    const after = rows.slice(pos + 1);
    const room = QUOTE_MAX_ITEMS - before.length - after.length;
    const take = parsed.slice(0, Math.max(0, room)).map(newRow);
    setRows(() => [...before, ...take, ...after]);
    setNote(
      parsed.length > take.length
        ? `${q.pasted(take.length)} ${q.full(QUOTE_MAX_ITEMS)}`
        : q.pasted(take.length),
    );
    return true;
  };

  const addRow = () => {
    if (rows.length >= QUOTE_MAX_ITEMS) {
      setNote(q.full(QUOTE_MAX_ITEMS));
      return;
    }
    const r = newRow();
    focusRow.current = r.id;
    setRows(() => [...rows, r]);
  };

  const removeRow = (id: number) => {
    setNote('');
    const i = rows.findIndex((r) => r.id === id);
    const next = rows.filter((r) => r.id !== id);
    if (!next.length) next.push(newRow());
    focusRow.current = next[Math.min(i, next.length - 1)].id;
    setRows(() => next);
  };

  const filledCount = rows.filter((r) => !isEmpty(r)).length;
  const head = 'hidden font-sans text-sm font-medium text-ink sm:block';
  const cellLabel = 'mb-1 block font-sans text-sm font-medium text-ink sm:sr-only';
  const btn = `inline-flex min-h-11 cursor-pointer items-center rounded-[4px] border border-hair-strong bg-bg-soft px-4 font-sans text-sm font-medium text-ink hover:border-ink ${FOCUS}`;

  return (
    <fieldset className="m-0 min-w-0 border-0 p-0 sm:col-span-2">
      <legend className="m-0 p-0 font-sans text-base font-semibold text-ink">{q.title}</legend>
      <p id={`${uid}-hint`} className="m-0 mt-1 font-sans text-sm text-ink-mid">
        {q.hint}
      </p>
      <div className="mt-3 grid gap-x-2 gap-y-3 sm:grid-cols-[2rem_minmax(0,1.3fr)_minmax(0,1fr)_5.5rem_2.75rem] sm:gap-y-2">
        <span aria-hidden="true" className={head} />
        <span aria-hidden="true" className={head}>
          {q.breaker}
        </span>
        <span aria-hidden="true" className={head}>
          {q.part}
        </span>
        <span aria-hidden="true" className={head}>
          {q.qty}
        </span>
        <span aria-hidden="true" className={head} />
        {rows.map((r, i) => {
          const n = i + 1;
          return (
            <div
              key={r.id}
              className="grid grid-cols-[minmax(0,1fr)_5.5rem_2.75rem] items-end gap-2 border-t border-hair pt-3 sm:col-span-5 sm:grid-cols-subgrid sm:items-center sm:border-0 sm:pt-0"
            >
              <span className="col-span-3 font-sans text-sm font-semibold text-ink-mid tabular-nums sm:col-span-1 sm:text-right">
                {n}.
              </span>
              <div className="col-span-3 sm:col-span-1">
                <SuggestField
                  id={`${uid}-b${r.id}`}
                  label={q.breaker}
                  rowLabel={`${q.row(n)}: `}
                  labelClassName={cellLabel}
                  value={r.breaker}
                  placeholder={q.breakerPlaceholder}
                  maxLength={ITEM_LIMITS.breaker}
                  browse={q.browse}
                  options={breakerOptions}
                  onChange={update(r.id, 'breaker')}
                  onWarm={warm}
                  onPasteList={(text) => insert(text, r.id)}
                />
              </div>
              <SuggestField
                id={`${uid}-p${r.id}`}
                label={q.part}
                rowLabel={`${q.row(n)}: `}
                labelClassName={cellLabel}
                value={r.part}
                placeholder={q.partPlaceholder}
                maxLength={ITEM_LIMITS.part}
                browse={q.browse}
                options={partOptions}
                onChange={update(r.id, 'part')}
              />
              <div>
                <label htmlFor={`${uid}-q${r.id}`} className={cellLabel}>
                  <span className="sr-only">{q.row(n)}: </span>
                  {q.qty}
                </label>
                <input
                  id={`${uid}-q${r.id}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={r.qty}
                  maxLength={ITEM_LIMITS.qty}
                  onChange={(e) => update(r.id, 'qty')(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (r.id === rows[rows.length - 1].id && !isEmpty(r)) addRow();
                    }
                  }}
                  className={FIELD}
                />
              </div>
              <button
                type="button"
                aria-label={q.remove(n)}
                title={q.remove(n)}
                onClick={() => removeRow(r.id)}
                className={`flex size-11 cursor-pointer items-center justify-center rounded-[4px] border border-transparent bg-transparent p-0 text-ink-mid hover:border-hair-strong hover:text-ink ${FOCUS}`}
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" onClick={addRow} className={btn}>
          {q.add}
        </button>
        <button
          type="button"
          aria-expanded={pasteOpen}
          aria-controls={`${uid}-paste`}
          onClick={() => {
            setPasteOpen((o) => !o);
            setNote('');
          }}
          className={btn}
        >
          {q.paste}
        </button>
        <span className="font-sans text-sm text-ink-mid tabular-nums">{q.count(filledCount)}</span>
        {rows.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const r = newRow();
              focusRow.current = r.id;
              setRows(() => [r]);
              setNote('');
            }}
            className={`cursor-pointer border-0 bg-transparent p-0 py-2 font-sans text-sm text-ink underline underline-offset-2 ${FOCUS}`}
          >
            {q.clear}
          </button>
        )}
      </div>
      {pasteOpen && (
        <div id={`${uid}-paste`} className="mt-3 border border-hair p-3">
          <label
            htmlFor={`${uid}-pastebox`}
            className="block font-sans text-sm font-medium text-ink"
          >
            {q.pasteLabel}
          </label>
          <p id={`${uid}-pastehint`} className="m-0 mt-1 font-sans text-sm text-ink-mid">
            {q.pasteHint}
          </p>
          <textarea
            id={`${uid}-pastebox`}
            rows={5}
            value={pasteText}
            aria-describedby={`${uid}-pastehint`}
            onChange={(e) => setPasteText(e.currentTarget.value.slice(0, 200_000))}
            className={`${FIELD} mt-2 h-auto py-2`}
          />
          <div className="mt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (insert(pasteText, null)) {
                  setPasteText('');
                  setPasteOpen(false);
                }
              }}
              className={btn}
            >
              {q.pasteButton}
            </button>
            <button
              type="button"
              onClick={() => {
                setPasteOpen(false);
                setPasteText('');
              }}
              className={`cursor-pointer border-0 bg-transparent p-0 py-2 font-sans text-sm text-ink underline underline-offset-2 ${FOCUS}`}
            >
              {q.pasteCancel}
            </button>
          </div>
        </div>
      )}
      <p role="status" className="m-0 mt-2 font-sans text-sm text-ink-mid empty:hidden">
        {note}
      </p>
    </fieldset>
  );
}
