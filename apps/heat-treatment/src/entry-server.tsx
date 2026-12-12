/* Build-time entry (vite build --ssr → dist-ssr/, used by scripts/prerender.mjs).
   Renders each page in STATIC motion mode: final visual state, no intro, no
   hidden in-view styles. It never fetches /api/tech/* and never reads any
   secret; the owner-only section renders nothing without a client session. */
import type { ReactNode } from 'react';
import { renderToString as reactRenderToString } from 'react-dom/server';
import { stripImagePreloads } from '@kervan/seo/head';
import { MotionConfig } from 'framer-motion';
import { StaticMotionProvider } from '@kervan/motion';
import App from './App';
import NotFound from './components/NotFound';
import type { Lang } from './types';

/* React 19 adds image preload lines to the markup; each site sets its own in the head. */
const renderToString = (node: ReactNode) => stripImagePreloads(reactRenderToString(node));

export { buildHeadTags, injectHead, buildSitemapXml } from '@kervan/seo';
export {
  JS_ANIM_CLASS,
  JS_ANIM_INLINE_SCRIPT,
  JS_ANIM_ROOT_CSS,
  PRERENDERED_ATTR,
} from '@kervan/motion';
export {
  homeHead,
  notFoundHead,
  processHead,
  pageUrl,
  processUrl,
  processAlternates,
  ALTERNATES,
} from './lib/seo';
export { PROCESS_SLUGS } from './lib/processes';
export { pathForLang } from './lib/use-lang';

/** Must stay identical to the hydrate tree in main.tsx. */
export function renderPage(lang: Lang, page?: string): string {
  return renderToString(
    <StaticMotionProvider>
      <MotionConfig reducedMotion="user">
        <App lang={lang} page={page} />
      </MotionConfig>
    </StaticMotionProvider>,
  );
}

/** dist/404.html (tr) and dist/en/404.html (en) body (static, no client script). */
export function renderNotFound(lang: Lang = 'tr'): string {
  return renderToString(<NotFound lang={lang} />);
}
