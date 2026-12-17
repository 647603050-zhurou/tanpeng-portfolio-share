import media from './media.json';

export const homeCover = 'projects/baobao-hero.webp';
export const homeAltCover = 'projects/mozuofang-hero.webp';
export const homeLuoCover = 'projects/luoxiaofen-hero.webp';
export const homeCoverSizes = '(max-width: 680px) 91vw, (max-width: 980px) 72vw, min(55vw, 78vh, 57rem)';
export const portrait = 'portrait.webp';
export const portraitSizes = '(max-width: 680px) clamp(128px, 33vw, 192px), 272px';
export const caseCoverSizes = '(min-width: 1100px) 1180px, 94vw';

export const caseCovers = {
  baobao: 'projects/baobao-space-1.webp',
  mozuofang: 'projects/mozuofang-space-02.webp',
  ningcaichen: 'ningcaichen/fluted-glass.webp',
  luoxiaofen: 'luoxiaofen/luoxiaofen-67.webp',
  commercial: 'commercial/drink-poster-cover.webp',
  sports: 'sports/portfolio-cover.webp',
  wanmotang: 'wanmotang/summer-panda.webp',
};

const images: Record<string, { width: number; height: number; widths: number[]; largeWidth?: number }> = media;
export const dimensions = (file: string) => images[file];

export function sources(file: string) {
  const { widths, largeWidth } = dimensions(file);
  const variants: [number, string][] = widths.map(width => [width, 'media/' + width + '/' + file]);
  if (largeWidth) variants.push([largeWidth, 'media/large/' + file]);
  return variants;
}
