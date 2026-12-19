/**
 * Short silent assembly videos of a part, shown as the last item of its picture gallery on the
 * part's own page only (pilot, owner 2026-12-19: "montaj videosunu set sayfasına pilot olarak
 * ekle"). Never autoplay, never in the list cards, no VideoObject: the still pictures stay first.
 * Files in the repo, served by Pages from `public/videos/parca/<base>.mp4` and `.jpg` (poster),
 * 1280x720, H.264 without sound, about 1 MB; a changed file gets the next `-NN` (cached
 * immutable, `_headers`). Keyed by the render's file stem (`saplama-takim-furukawa-hb15g`), so every
 * breaker listed on the same pictures gets it.
 */
import { assetUrl } from './asset-base.ts';

export interface RenderVideo {
  base: string;
  w: 1280;
  h: 720;
}

export const RENDER_VIDEO_DIR = '/videos/parca';

export const RENDER_VIDEOS: Readonly<Record<string, RenderVideo>> = {
  'saplama-takim-furukawa-hb15g': {
    base: 'saplama-takim-furukawa-hb15g-montaj-01',
    w: 1280,
    h: 720,
  },
};

/** The video of a render from its hero base (`/photos/parca/<stem>-vitrin-NN`), or none. */
export const renderVideo = (hero: string | undefined): RenderVideo | undefined => {
  const stem = hero?.match(/^\/photos\/parca\/(.+)-vitrin-\d\d$/)?.[1];
  return stem ? RENDER_VIDEOS[stem] : undefined;
};

export const renderVideoFiles = (v: RenderVideo) => ({
  mp4: `${RENDER_VIDEO_DIR}/${v.base}.mp4`,
  jpg: `${RENDER_VIDEO_DIR}/${v.base}.jpg`,
});

/** RenderGallery's `video` for a render on its own page, with URLs to load from; none, undefined. */
export const galleryVideo = (hero: string | undefined) => {
  const v = renderVideo(hero);
  if (!v) return undefined;
  const f = renderVideoFiles(v);
  return { mp4: assetUrl(f.mp4), poster: assetUrl(f.jpg), w: v.w, h: v.h };
};
