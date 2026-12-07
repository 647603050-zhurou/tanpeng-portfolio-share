import content from './content.json';
import media from './media.json';
import ningcaichen from './ningcaichen.json';
import wanmotang from './wanmotang.json';
import { caseCovers } from './entry-media';

export type Artwork = { file: string; label: string; description?: string; wide?: boolean };
export type GalleryStyle = { layout?: 'paired' | 'compact' | 'series'; columns?: 3 | 4; captions?: boolean };
type Chapter = { title: string; intro?: string; images: Artwork[] };
type SourceProject = {
  title: string; en: string; summary?: string; hero: string; intro?: string;
  thinking: { title: string; text: string }[]; chapters: Chapter[]; gallery: Artwork[];
};
type ProjectSlug = keyof typeof caseCovers;
type Presentation = {
  slug: ProjectSlug; year?: string; type: string; line: string; color: string;
  cover: string; details?: [string, string]; nature?: string; chapterNavigation?: boolean;
  galleries?: Record<string, GalleryStyle>;
};
const presentations: Presentation[] = [
  {
    slug: 'baobao', year: '2025', type: '品牌识别 · 包装 · 门店',
    line: '让学生路过时，一眼认出这家烘焙店。', color: '#ffd143',
    cover: caseCovers.baobao,
    details: ['projects/baobao-18.webp', 'projects/baobao-14.webp'],
    nature: '外包设计项目 · 门店图为应用效果图',
  },
  {
    slug: 'mozuofang', year: '2025', type: '品牌识别 · 包装 · 门店',
    line: '门头认店，杯套认品牌，小标签认品类。', color: '#8ed46a',
    cover: caseCovers.mozuofang,
    details: ['projects/mozuofang-cup-sleeves.webp', 'projects/mozuofang-keyvisual.webp'],
    chapterNavigation: false,
  },
  {
    slug: 'ningcaichen', type: '品牌识别 · 体验物料 · 门店标识',
    line: '把宫廷美学带入当代采耳体验。', color: '#ff9e52',
    cover: caseCovers.ningcaichen,
    details: ['ningcaichen/ningcaichen-21.webp', 'ningcaichen/ningcaichen-31.webp'],
    nature: '物料与门店图为应用效果图',
    chapterNavigation: false,
  },
  {
    slug: 'luoxiaofen', year: '2020', type: '餐饮品牌 · 角色 · 门店',
    line: '把螺蛳粉生产队的烟火气带到招牌、包装和餐桌。', color: '#ff8264',
    cover: caseCovers.luoxiaofen,
    details: ['luoxiaofen/luoxiaofen-16.webp', 'luoxiaofen/luoxiaofen-31.webp'],
    nature: '门店图为应用效果图',
    chapterNavigation: false,
  },
  {
    slug: 'wanmotang', type: '品牌识别 · 角色形象 · 门店应用',
    line: '从丸摩堂字标和熊猫角色，看到鲜果茶门店的视觉识别。', color: '#f5d442',
    cover: caseCovers.wanmotang,
    nature: '门店图为空间效果图',
  },
  {
    slug: 'commercial', year: '2022—2025', type: '商业海报 · 数字视觉',
    line: '把产品卖点、活动信息和视觉焦点放到同一张画面里。', color: '#a7adff',
    cover: caseCovers.commercial,
    galleries: {
      '果汁系列': { layout: 'series', columns: 3 },
      '饮品与甜品海报': { layout: 'series', columns: 4, captions: false },
      '螺城记与餐饮海报': { layout: 'series', columns: 3, captions: false },
      '壹号电竞海报与活动物料': { layout: 'series', columns: 3 },
      '美业活动与会员海报': { layout: 'series', columns: 4, captions: false },
    },
  },
  {
    slug: 'sports', year: '2025—2026', type: '赛事海报 · 赛程 · 直播',
    line: '从赛前预告到赛后结果，让信息更快被看见。', color: '#ffa084',
    cover: caseCovers.sports,
    galleries: {
      '赛事主视觉': { layout: 'paired' },
      '赛事节点海报': { layout: 'paired' },
      '赛程信息设计': { layout: 'compact', captions: false },
      '直播与解说内容': { captions: false },
    },
  },
];

const sourceProjects: Record<ProjectSlug, SourceProject> = {
  baobao: content.projects[0],
  mozuofang: content.projects[1],
  ningcaichen,
  luoxiaofen: content.projects[2],
  wanmotang,
  commercial: content.projects[3],
  sports: content.projects[4],
};

export type Project = SourceProject & Presentation;
export const projects: Project[] = presentations.map(presentation => ({
  ...sourceProjects[presentation.slug], ...presentation,
}));
export const projectsBySlug = Object.fromEntries(projects.map(project => [project.slug, project])) as Record<ProjectSlug, Project>;
export const { experience, intro } = content;
export const email = '993073358@qq.com';
export const phone = '+86 178 0780 9326';

type Media = { width: number; height: number; widths: number[] };
const images: Record<string, Media> = media;
const mediaRoot = import.meta.env.BASE_URL + 'media/';
export function imageRatio(file: string) {
  const { width, height } = images[file];
  return width / height;
}
export function imageProps(file: string, sizes: string) {
  const { width, height, widths } = images[file];
  const url = (size: number) => mediaRoot + size + '/' + file;
  return {
    src: url(widths[0]), srcSet: widths.map(size => url(size) + ' ' + size + 'w').join(', '),
    width, height, sizes,
  };
}
export const detailUrl = (project: Project) => '?project=' + project.slug;
export function fullImage(file: string) { return mediaRoot + 'large/' + file; }

export const specialties = [
  { title: '品牌识别', description: '从品牌定位提取视觉线索，用字标、色彩、角色和辅助图形建立一套可延展的识别。', project: projectsBySlug.baobao },
  { title: '包装与门店视觉', description: '按门头、点单、手提和标签等不同场景调整信息层级，把品牌视觉延伸到顾客看得见的地方。', project: projectsBySlug.mozuofang },
  { title: '商业海报与数字视觉', description: '围绕产品卖点和传播场景组织图像、字体与信息，结合素材合成、三维画面与 AI 辅助探索。', project: projectsBySlug.commercial },
  { title: '赛事与直播内容', description: '覆盖赛季开幕、赛前预告、赛事结果、赛程信息和直播封面，适配站内、公众号和社交平台的画幅。', project: projectsBySlug.sports },
];
