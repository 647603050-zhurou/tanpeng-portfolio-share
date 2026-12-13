import media from './media.json';

export const portrait = 'portrait.webp';
export const homeCoverSizes = '(max-width: 700px) 100vw, (min-width: 1830px) 840px, 46vw';
export const caseCoverSizes = '(min-width: 1550px) 1440px, 94vw';

export const caseCovers = {
  baobao: 'projects/baobao-space-1.webp',
  ningcaichen: 'ningcaichen/space-interior.webp',
  mozuofang: 'projects/mozuofang-space-02.webp',
  luoxiaofen: 'luoxiaofen/luoxiaofen-67.webp',
  sports: 'sports/portfolio-cover.webp',
  wanmotang: 'wanmotang/portfolio-cover.webp',
  commercial: 'commercial/drink-poster-cover.webp',
} as const;

export type Slug = keyof typeof caseCovers;
export const fronts: Record<Slug, string> = {
  baobao: 'projects/baobao-hero.webp',
  ningcaichen: 'ningcaichen/space-entrance.webp',
  mozuofang: 'projects/mozuofang-hero.webp',
  luoxiaofen: 'projects/luoxiaofen-hero.webp',
  sports: caseCovers.sports,
  wanmotang: 'wanmotang/outdoor-mascot.webp',
  commercial: 'commercial/juice-organic.webp',
};

const images: Record<string, {width:number; height:number; widths:number[]; largeWidth?:number}> = media;
export function dimensions(file: string) {
  return images[file];
}
export function sources(file: string): [number, string][] {
  const { widths, largeWidth } = images[file];
  const files = widths.map<[number, string]>(w => [w, 'media/' + w + '/' + file]);
  if (largeWidth && largeWidth > widths[widths.length - 1]) {
    files.push([largeWidth, 'media/large/' + file]);
  }
  return files;
}
