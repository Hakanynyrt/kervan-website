import { PROCESS_PAGES } from './dict-processes';
import { pathForLang } from './use-lang';
import type { Lang } from '../types';

/** Slugs of the five process pages, in the services list's order (permanent once live). */
export const PROCESS_SLUGS: readonly string[] = PROCESS_PAGES.tr.pages.map((p) => p.slug);

/** Path of a process page: "/sertlestirme" (tr), "/en/sertlestirme" (en). No trailing slash:
 *  the prerender writes `<slug>.html`, which Pages serves at `/<slug>`. */
export function processPath(lang: Lang, slug: string): string {
  return `${pathForLang(lang)}${slug}`;
}

/** The process slug of a pathname, or undefined for the home page (and anything else). */
export function processFromPath(pathname: string): string | undefined {
  const last = pathname.replace(/\/+$/, '').split('/').pop() ?? '';
  return PROCESS_SLUGS.includes(last) ? last : undefined;
}
