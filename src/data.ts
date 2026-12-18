import content from './content.json';
import ningcaichen from './ningcaichen.json';
import wanmotang from './wanmotang.json';
import { caseCovers, dimensions, fronts, sources, type Slug } from './entry-media';

export type Artwork = { file: string; label: string; wide?: boolean };
type Chapter = { title: string; images: Artwork[] };
type Story = {
  title: string; en: string; thinking: { title: string; text: string }[]; chapters: Chapter[];
};
type Edition = {
  slug: Slug; year?: string; discipline: string; note?: string; intro?: string; preview: string;
  pair?: [Artwork, Artwork];
};
export type Project = Edition & Story & { cover: string; front: string };

const stories: Record<Slug, Story> = {
  baobao: content.projects[0], ningcaichen, mozuofang: content.projects[1],
  luoxiaofen: content.projects[2], sports: content.projects[4], wanmotang, commercial: content.projects[3],
};

const editions: Edition[] = [
  {
    slug: 'baobao', year: '2025', discipline: '品牌识别、包装、门店',
    preview: '鲍堡芝的黄色烘焙纸袋与餐盒',
    intro: '把一片吐司画成吉祥物，让它从面包袋一路走到店招上。',
    note: '外包设计项目，门店为应用效果图。',
  },
  {
    slug: 'ningcaichen', discipline: '品牌识别、体验物料、空间标识',
    preview: '长虹玻璃上的宁采臣金色人物标志',
    intro: '从宫廷建筑里借来一道拱门，框住人物标志，也串起了采耳体验馆的空间与器物。',
    note: '物料及门店为应用效果图。',
  },
  {
    slug: 'mozuofang', year: '2025', discipline: '品牌识别、包装、门店',
    preview: '嬷作坊蓝绿茶饮杯与吸管',
    pair: [
      { file: 'projects/mozuofang-keyvisual.webp', label: '阿嬷手作奶茶的品牌插画' },
      { file: 'projects/mozuofang-space-03.webp', label: '同一组插画在门店墙面的应用' },
    ],
    intro: '戴上圆眼镜，奶茶杯就像极了阿嬷。',
    note: '门店为应用效果图。',
  },
  {
    slug: 'luoxiaofen', year: '2020', discipline: '品牌识别、插画、包装',
    preview: '螺小粉生产队的包装与餐食',
    pair: [
      { file: 'luoxiaofen/luoxiaofen-16.webp', label: '螺小粉生产队人物插画' },
      { file: 'luoxiaofen/luoxiaofen-71.webp', label: '门店里的生产队人物墙绘' },
    ],
    intro: '选料、熬汤、烫粉、做卤味，四个角色组成了螺小粉的“生产队”。',
    note: '门店为应用效果图。',
  },
  {
    slug: 'sports', year: '2025—2026', discipline: '赛事海报、赛程、直播',
    preview: '夜场足球看台中央大屏上的《极速播报》主视觉',
    note: '封面为球场大屏应用效果图。',
  },
  {
    slug: 'wanmotang', discipline: '品牌识别、角色设计、门店',
    preview: '趴在丸摩堂黄色茶杯盖上的熊猫，杯旁放着西瓜和冰块',
    intro: '熊猫一犯困，杯盖就成了枕头。',
  },
  {
    slug: 'commercial', year: '2022—2025', discipline: '商业海报、数字视觉',
    preview: '芒果冰淇淋与草莓饮品海报的双联灯箱效果图',
    note: '封面为灯箱应用效果图。',
  },
];

export const projects: Project[] = editions.map(edition => {
  const slug = edition.slug;
  const story = stories[slug];
  const cover = caseCovers[slug];
  const chapters = story.chapters.map(chapter => ({
    ...chapter, images: chapter.images.filter(image => image.file !== cover),
  }));
  if (slug === 'ningcaichen') {
    chapters[0].images.unshift({ file: 'ningcaichen/ningcaichen-01.webp', label: '宁采臣品牌识别', wide: true });
  }
  return { ...story, ...edition, chapters, cover, front: fronts[slug] };
});

export const { experience } = content;
export const directions = [
  { title: '品牌识别', slug: 'ningcaichen' },
  { title: '包装与门店', slug: 'mozuofang' },
  { title: '角色与插画', slug: 'luoxiaofen' },
  { title: '赛事与直播', slug: 'sports' },
].map(({ title, slug }) => ({ title, project: projects.find(p => p.slug === slug)! }));
export const email = '993073358@qq.com';
export const phone = '+86 178 0780 9326';
const base = import.meta.env.BASE_URL;
export function imageRatio(file: string) {
  const { width, height } = dimensions(file);
  return width / height;
}
export function imageProps(file: string, sizes: string) {
  const { width, height } = dimensions(file);
  const variants = sources(file);
  return {
    width, height, sizes, src: base + variants[0][1],
    srcSet: variants.map(([w, path]) => base + path + ' ' + w + 'w').join(', '),
  };
}
export const detailUrl = (project: Project) => '?project=' + project.slug;
export const fullImage = (file: string) => base + 'media/large/' + file;
