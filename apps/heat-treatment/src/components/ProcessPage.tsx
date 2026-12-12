import { Button } from '@astryxdesign/core/Button';
import type { DictBlock, Lang } from '../types';
import { pathForLang } from '../lib/use-lang';
import { processPath } from '../lib/processes';
import { ACTION, H2, SECTION, SPLIT, WRAP } from '../lib/ui';
import TechnicalCapacity from './TechnicalCapacity';
import Contact from './Contact';

interface Props {
  t: DictBlock;
  lang: Lang;
  slug: string;
}

const H1 =
  'm-0 font-sans font-bold text-ink text-[32px] min-[721px]:text-[48px] leading-[1.08] tracking-[-0.03em] text-balance';
const BODY = 'm-0 font-sans text-base min-[721px]:text-[17px] text-ink-mid max-w-[680px]';
const ROW = `grid grid-cols-1 gap-3 ${SPLIT} py-8 min-[721px]:py-10 border-b border-hair`;
const H2_ROW =
  'm-0 font-sans font-bold text-ink text-[22px] min-[721px]:text-[26px] leading-[1.15] tracking-[-0.02em]';

/**
 * One heat treatment process on its own page (/<slug>, /en/<slug>): what it does, which parts
 * need it, how we do it, the capacity table, the shared questions, links to the other four and
 * the quote form. Static (no motion), so the prerender and every visitor see the same page.
 */
export default function ProcessPage({ t, lang, slug }: Props) {
  const pp = t.processPages;
  const page = pp.pages.find((p) => p.slug === slug)!;
  const others = pp.pages.filter((p) => p.slug !== slug);
  return (
    <>
      <section className={`${SECTION} pb-10 min-[721px]:pb-14`}>
        <div className={WRAP}>
          <nav aria-label={pp.crumbLabel} className="mb-6 font-sans text-sm">
            <ol className="list-none m-0 p-0 flex flex-wrap items-center gap-x-2 text-ink-mid">
              <li>
                <a
                  href={pathForLang(lang)}
                  className="inline-flex items-center min-h-11 text-brand hover:underline underline-offset-2"
                >
                  {pp.crumbHome}
                </a>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink">
                {page.name}
              </li>
            </ol>
          </nav>
          <h1 className={H1}>{page.h1}</h1>
          <p className={`${BODY} mt-5`}>{page.lead}</p>
          <Button
            href="#contact"
            label={pp.cta}
            variant="primary"
            size="lg"
            className={`${ACTION} mt-8`}
          />
        </div>
      </section>

      <section aria-label={page.name} className="bg-bg-soft">
        <div className={`${WRAP} border-t border-hair-strong`}>
          <div className={ROW}>
            <h2 className={H2_ROW}>{pp.whatTitle}</h2>
            <p className={BODY}>{page.what}</p>
          </div>
          <div className={ROW}>
            <h2 className={H2_ROW}>{pp.whenTitle}</h2>
            <ul className="list-disc m-0 pl-5 font-sans text-base min-[721px]:text-[17px] text-ink-mid flex flex-col gap-2 max-w-[680px]">
              {page.when.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <div className={`${ROW} border-b-0`}>
            <h2 className={H2_ROW}>{pp.howTitle}</h2>
            <p className={BODY}>{page.how}</p>
          </div>
        </div>
      </section>

      <TechnicalCapacity t={t} />

      <section aria-labelledby="sss-title" className={SECTION}>
        <div className={WRAP}>
          <h2 id="sss-title" className={`${H2} mb-8`}>
            {pp.faqTitle}
          </h2>
          <dl className="m-0 border-t border-hair-strong">
            {pp.faq.map((f) => (
              <div
                key={f.q}
                className={`grid grid-cols-1 gap-2 ${SPLIT} py-6 border-b border-hair`}
              >
                <dt className="font-sans text-[17px] font-bold text-ink">{f.q}</dt>
                <dd className={`${BODY} m-0`}>{f.a}</dd>
              </div>
            ))}
          </dl>

          <h2 className={`${H2_ROW} mt-14 mb-4`}>{pp.otherTitle}</h2>
          <ul className="list-none m-0 p-0 border-t border-hair">
            {others.map((o) => (
              <li key={o.slug} className="border-b border-hair">
                <a
                  href={processPath(lang, o.slug)}
                  className="flex items-center justify-between gap-3 min-h-12 font-sans text-base font-semibold text-ink hover:text-brand"
                >
                  {o.name}
                  <span aria-hidden="true" className="text-brand">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Contact t={t} />
    </>
  );
}
