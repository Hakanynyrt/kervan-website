/** The hero photo: our own big CNC lathe (1280×960 WebP; shown in a box capped at 1280 px, so
 *  it is never upscaled). Its alt text and caption are its workshop rail entry, which the rail
 *  leaves out. A changed picture gets a new file name. */
export const HERO_PHOTO = '/photos/atolye/puma-torna-02-w1280.webp';

/** A `-w1280.webp` photo's srcset with its `-w640.webp` copy for phones (every such photo the
 *  pages name has one, except the hero: home-photos.test.ts). Other files: undefined. */
export const photoSrcSet = (img: string): string | undefined =>
  img.endsWith('-w1280.webp')
    ? `${img.replace('-w1280.webp', '-w640.webp')} 640w, ${img} 1280w`
    : undefined;
