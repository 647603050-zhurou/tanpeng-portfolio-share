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
  slug: Slug; year?: string; discipline: string; note?: string; intro: string; preview: string;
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
    intro: '阿嬷的笑脸藏在一杯奶茶里。鲜茶绿和自然蓝从杯套延伸到整面店墙。',
    note: '门店为应用效果图。',
  },
  {
    slug: 'luoxiaofen', year: '2020', discipline: '品牌识别、插画、包装',
    preview: '螺小粉生产队的包装与餐食',
    intro: '选料、熬汤、烫粉、做卤味，四个角色组成了螺小粉的“生产队”。',
    note: '门店为应用效果图。',
  },
  {
    slug: 'sports', year: '2025—2026', discipline: '赛事海报、赛程、直播',
    preview: '夜场足球看台中央大屏上的《极速播报》主视觉',
    note: '封面为球场大屏应用效果图。',
    intro: '赛前看对阵，赛后看结果。用球员、队色和大字，把每个时刻最重要的信息放在前面。',
  },
  {
    slug: 'wanmotang', discipline: '品牌识别、角色设计、门店',
    preview: '丸摩堂鲜果茶门店正面与发光熊猫招牌',
    intro: '黑白熊猫抱着一杯鲜果茶，走出平面标志，坐在了店门口。',
    note: '门店为空间效果图。',
  },
  {
    slug: 'commercial', year: '2022—2025', discipline: '商业海报、数字视觉',
    preview: '芒果冰淇淋与草莓饮品海报的双联灯箱效果图',
    note: '封面为灯箱应用效果图。',
    intro: '用鲜果的切面表现酸甜，用蒸汽和油光表现热度。这里也收录了电竞与美业的活动海报。',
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
