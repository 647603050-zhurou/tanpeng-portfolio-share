import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = path.join(root, 'dist');
const data = JSON.parse(await fs.readFile(path.join(root, 'content.json'), 'utf8'));
const media = JSON.parse(await fs.readFile(path.join(root, 'media-manifest.json'), 'utf8'));
const name = '谭鹏';
const email = '993073358@qq.com';
const phone = '178 0780 9326';
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));

const cases = {
  '鲍堡芝': {
    slug: 'baobao', type: '校园烘焙品牌', theme: 'yellow',
    subtitle: '让顾客路过时，一眼认出这家烘焙店',
    hero: 'projects/baobao-space-1.webp', heroLabel: '鲍堡芝门头应用效果图',
    summary: '鲍堡芝面向校园年轻群体，以“超级烘焙屋”交代品类，用“吃鲍堡，没烦恼”传达轻松、亲切的品牌性格。',
    facts: [['项目性质', '外包设计项目'], ['展示范围', '品牌视觉、包装、门店应用效果图']],
    sections: [
      {
        title: '黄色和面包角色从哪里来',
        text: '从黄色购物篮提取主色，从面包轮廓提取角色形态。让角色拎着手提袋，把品牌形象和顾客买完烘焙产品的场景连起来。',
        images: ['projects/baobao-4.webp', 'projects/baobao-14.webp'],
      },
      {
        title: '门头先读店名，角色留在侧边',
        text: '黄色提供醒目的底色，深色粗字标负责让顾客读出“鲍堡芝”。“超级烘焙屋”紧邻店名说明品类，面包角色作为单独的识别点。',
        images: ['projects/page-8.webp'],
      },
      {
        title: '包装面积变了，版面也跟着变',
        text: '手提袋用大字号 SUPER 和角色形成主视觉。餐盒面积更小，把文字和图形集中在封套，保留顾客从门头认识的颜色和字形。',
        images: ['projects/baobao-18.webp', 'projects/baobao-19.webp'],
      },
      {
        title: '进店后继续认出同一个品牌',
        text: '门店应用效果图把黄色、字标和烘焙插画延伸到陈列、柜台和墙面。近距离可以看到更多角色和产品细节。',
        images: ['projects/baobao-space-5.webp'],
      },
    ],
  },
  '嬷作坊': {
    slug: 'mozuofang', type: '手作奶茶品牌', theme: 'green',
    subtitle: '门头认店，杯套认品牌，小标签认品类',
    hero: 'projects/mozuofang-keyvisual.webp', heroLabel: '嬷作坊手作奶茶主视觉，阿嬷正在调制饮品',
    summary: '用阿嬷调茶的动作表达手作，以鲜茶绿和自然蓝统一视觉，再按门头、杯套和小料标签的阅读场景安排信息。',
    facts: [['品牌方向', '亲切、清新的手作奶茶'], ['展示范围', '品牌识别、茶饮包装、宣传海报、门店应用效果图']],
    sections: [
      {
        title: '把阿嬷和奶茶杯合成一个标志',
        text: '发髻和眼镜保留阿嬷的亲切感，杯身和吸管提示品类。鲜茶绿用于大色面，自然蓝用于字标和细节，方便在不同物料上延续识别。',
        images: ['projects/mozuofang-logo-inspiration.webp', 'projects/mozuofang-colors.webp'],
      },
      {
        title: '杯套先认品牌，小料标签先辨内容',
        text: '杯套把字标和角色集中在顾客拿杯时能看到的区域。小料标签保留相同的色彩和版式，把布丁、西米、西柚粒的名字提到最醒目的位置。',
        images: ['projects/mozuofang-cup-sleeves.webp', 'projects/mozuofang-labels.webp'],
      },
      {
        title: '门头负责识别，店内负责引导',
        text: '从门外先读到店名和“手作奶茶”。进店后，菜单和点单信息靠近柜台，取茶标识用在出杯区。下图为门店应用效果图。',
        images: ['projects/mozuofang-space-02.webp', 'projects/mozuofang-space-09.webp'],
      },
    ],
  },
  '螺小粉': {slug: 'luoxiaofen', type: '餐饮品牌与门店应用', theme: 'brick', cover: 'luoxiaofen/luoxiaofen-67.webp'},
  '商业视觉合集': {slug: 'commercial', type: '商业海报与数字视觉', theme: 'blue'},
  '体育赛事与直播视觉': {slug: 'sports', type: '体育赛事与直播内容', theme: 'red', cover: 'sports/cover-display.webp'},
};

const projects = data.projects.map((p,index) => ({...p,...cases[p.title],featured:index<2}));
const INDEX_CARD_SIZES = '(min-width: 1650px) 724px, (min-width: 720px) 46vw, 94vw';
const WIDE_SIZES = '(min-width: 1260px) 1160px, 94vw';
const FEATURES = [
  { slug: 'baobao', title: '鲍堡芝', image: 'projects/baobao-space-5.webp', caption: '烘焙门店应用效果图' },
  { slug: 'mozuofang', title: '嬷作坊', image: 'projects/mozuofang-keyvisual.webp', caption: '手作奶茶品牌主视觉' },
];

function image(file, alt, {base='', sizes=WIDE_SIZES, priority=false, eager=false, className=''} = {}) {
  const entry = media[file];
  if (!entry) throw new Error(`Missing image: ${file}`);
  const dir = `${base}media/`;
  const srcset = entry.sizes.map(width => `${dir}${width}/${file} ${width}w`).join(', ');
  const loading = priority ? 'fetchpriority="high"' : eager ? 'loading="eager"' : 'loading="lazy"';
  return `<img class="${esc(className)}" src="${dir}${entry.sizes[0]}/${file}" srcset="${srcset}" sizes="${sizes}" width="${entry.width}" height="${entry.height}" alt="${esc(alt)}" ${loading} decoding="async">`;
}

function page({title, description, base='', className='', content}) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#11100e">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="${base}styles.css">
  <link rel="stylesheet" href="${base}interaction.css">
  <script src="${base}interaction.js" defer></script>
  <script src="${base}motion.js" defer></script>
</head>
<body class="${className}">
  <a class="skip" href="#main">跳到正文</a>
  <header class="site-header">
    <div class="wrap bar">
      <a class="logo" href="${base || './'}" aria-label="谭鹏作品集首页">谭鹏<span>TAN PENG</span></a>
      <nav aria-label="主导航" data-section-nav>
        <a href="${base}#projects">精选项目</a>
        <a href="${base}#about">关于我</a>
        <a class="nav-contact" href="${base}#contact">联系</a>
      </nav>
    </div>
  </header>
  ${content}
  <footer class="site-footer" id="contact">
    <div class="wrap foot">
      <div><p class="eyebrow">联系</p><h2>谭鹏</h2></div>
      <address><a href="mailto:${email}">${email}</a><a href="tel:+8617807809326">+86 ${phone}</a></address>
    </div>
  </footer>
</body>
</html>`.replace(/^[ \t]+$/gm, '');
}

function card(project) {
  const category = project.slug === 'commercial' || project.slug === 'sports' ? project.slug : 'brand';
  return `<article class="project-card theme-${project.theme}" data-project="${category}">
    <a href="${project.slug}/" aria-label="查看${esc(project.title)}项目详情">
      <div class="card-media">${image(project.cover || project.hero,project.heroLabel || project.title,{eager:project.featured,sizes:INDEX_CARD_SIZES})}</div>
      <div class="card-copy">
        <div><p class="card-type">${esc(project.type)}</p><h3>${esc(project.title)}</h3>${project.featured ? `<p class="card-summary">${esc(project.subtitle)}</p>` : ''}</div>
        <span class="card-action" aria-hidden="true">查看案例</span>
      </div>
    </a>
  </article>`;
}

function showcase() {
  return `<section class="showcase" aria-label="首页主推案例" data-tab-set>
    <div class="tab-rail showcase-tabs" role="tablist" aria-label="切换主推案例" hidden>
      ${FEATURES.map((p,index)=>`<button type="button" role="tab" id="featured-tab-${p.slug}" aria-selected="${index===0}" aria-controls="featured-${p.slug}">${p.title}</button>`).join('')}
    </div>
    ${FEATURES.map((p,index)=>`<div role="tabpanel" class="showcase-panel" id="featured-${p.slug}" aria-labelledby="featured-tab-${p.slug}"${index===0?'':' hidden'}>
      <a class="showcase-link" href="${p.slug}/" aria-label="打开主推案例${p.title}">
        <figure class="mast-visual">
          <div class="mast-image">${image(p.image,p.title+p.caption,{priority:index===0,sizes:'(min-width: 1650px) 832px, (min-width: 820px) 55vw, 92vw'})}</div>
          <figcaption><span class="showcase-caption"><strong>${p.title}</strong><span>${p.caption}</span></span><span class="showcase-action">查看案例</span></figcaption>
        </figure>
      </a>
    </div>`).join('')}
  </section>`;
}

function home() {
  return page({title: `${name}｜视觉与品牌设计作品集 V3`, description: data.intro, className: 'home', content: `
    <main id="main">
      <section class="masthead wrap" aria-labelledby="home-title">
        <div class="mast-content">
          <p class="eyebrow mast-kicker">视觉设计作品集 <span>V3</span></p>
          <h1 id="home-title"><span>视觉与</span><span>品牌设计<i aria-hidden="true">.</i></span></h1>
          <p class="mast-copy">品牌识别、包装与门店视觉，<br>也做赛事海报和直播内容设计。</p>
          <a href="#projects" class="mast-action">浏览精选项目</a>
        </div>
        ${showcase()}
      </section>
      <section class="wrap work" id="projects" aria-labelledby="projects-title" tabindex="-1">
        <div class="work-heading">
          <h2 id="projects-title" class="section-title">精选项目</h2>
          <div class="project-tools" hidden>
            <div class="project-filters" role="group" aria-label="按类别筛选作品">
              <button type="button" data-filter="all" aria-pressed="true">全部</button>
              <button type="button" data-filter="brand" aria-pressed="false">品牌设计</button>
              <button type="button" data-filter="commercial" aria-pressed="false">商业视觉</button>
              <button type="button" data-filter="sports" aria-pressed="false">体育赛事</button>
            </div>
            <p class="project-count" role="status">${projects.length} 个项目</p>
          </div>
        </div>
        <div data-project-group><div class="feature-grid">${projects.slice(0,2).map(p=>card(p)).join('')}</div></div>
        <div data-project-group><h2 class="section-title more-title">更多项目</h2><div class="more-grid">${projects.slice(2).map(p=>card(p)).join('')}</div></div>
      </section>
      <section class="about" id="about" aria-labelledby="about-title">
        <div class="wrap about-body" data-tab-set>
          <div class="about-heading">
            <h2 id="about-title">关于我</h2>
            <div class="tab-rail about-tabs" role="tablist" aria-label="个人资料" hidden>
              <button type="button" role="tab" id="tab-profile" aria-selected="true" aria-controls="profile">个人简介</button>
              <button type="button" role="tab" id="tab-history" aria-selected="false" aria-controls="history">工作经历</button>
            </div>
          </div>
          <section class="about-grid profile-panel" id="profile" role="tabpanel" aria-labelledby="tab-profile">
            <div class="profile-text"><h3>谭鹏</h3><p>${esc(data.intro)}</p></div>
            ${image('portrait.webp','谭鹏',{sizes:'(max-width: 720px) 128px, 238px',className:'portrait'})}
          </section>
          <section class="history profile-panel" id="history" role="tabpanel" aria-labelledby="tab-history">
            <h3>工作经历</h3>
            <dl>${data.experience.map(item=>`<div><dt><time>${esc(item.date)}</time></dt><dd><strong>${esc(item.company)}</strong><p>${esc(item.role)}</p></dd></div>`).join('')}</dl>
          </section>
        </div>
      </section>
    </main>`});
}

function figure(item, {small=false, hero=false}={}) {
  return `<figure class="${hero ? 'case-hero' : 'work-figure'}">
    <a class="image-preview" data-view-image href="../media/full/${item.file}" target="_blank" rel="noopener" aria-label="放大查看${esc(item.label)}">
      ${image(item.file,item.label,{base:'../',priority:hero,sizes:small?INDEX_CARD_SIZES:WIDE_SIZES})}
      <span class="image-zoom" aria-hidden="true">放大查看</span>
    </a>
    <figcaption>${esc(item.label)}</figcaption>
  </figure>`;
}

function workPage(project,index) {
  const groups = project.chapters.length ? project.chapters : [{title:'作品展示',images:project.gallery}];
  const lookup = new Map(groups.flatMap(group=>group.images.map(item=>[item.file,item])));
  const selected = new Set([project.hero]);
  const story = project.featured ? project.sections.map(section=>{
    const figures = section.images.map(file=>{
      const item = lookup.get(file);
      if (!item) throw new Error(`Missing case image ${file}`);
      selected.add(file);
      return figure(item,{small:section.images.length>1});
    }).join('');
    return `<section class="case-section"><div class="section-head"><h2>${esc(section.title)}</h2><p>${esc(section.text)}</p></div><div class="figure-grid ${section.images.length===1?'single':''}">${figures}</div></section>`;
  }).join('') : '';
  const gallery = groups.map(group=>({...group,images:group.images.filter(item=>!selected.has(item.file))})).filter(group=>group.images.length);
  const gallerySections = gallery.map(group=>`<section class="gallery-group"><h2>${esc(group.title)}</h2><div class="figure-grid">${group.images.map(item=>figure(item,{small:true})).join('')}</div></section>`).join('');
  const next = projects[(index+1)%projects.length];
  return page({title:`${project.title}｜谭鹏作品集 V3`, description:project.summary, base:'../', className:`case theme-${project.theme}`, content:`
    <main id="main">
      <article class="case-wrap wrap">
        <a href="../#projects" class="back-link">返回精选项目</a>
        <header class="case-heading">
          <div class="case-title-block"><p class="case-type">${esc(project.type)}</p><h1>${esc(project.title)}</h1></div>
          <div class="case-lead">
            ${project.subtitle ? `<p class="case-subtitle">${esc(project.subtitle)}</p>` : ''}
            <p class="case-intro">${esc(project.summary)}</p>
            ${project.facts ? `<dl class="case-facts">${project.facts.map(([term,description])=>`<div><dt>${esc(term)}</dt><dd>${esc(description)}</dd></div>`).join('')}</dl>` : ''}
          </div>
        </header>
        ${figure({file:project.hero,label:project.heroLabel || project.title},{hero:true})}
        ${story}
        ${project.featured ? `<details class="full-gallery"><summary>查看更多作品图 <span>${gallery.reduce((n,group)=>n+group.images.length,0)} 张</span></summary>${gallerySections}</details>` : gallerySections}
        <div class="case-next"><a href="../#projects">返回精选项目</a><a href="../${next.slug}/">下一个项目：${esc(next.title)}</a></div>
      </article>
    </main>
    <dialog class="image-viewer" aria-label="作品大图">
      <div class="viewer-shell">
        <header class="viewer-top"><output class="viewer-count"></output><div class="viewer-actions"><button type="button" class="viewer-zoom">放大 2 倍</button><form method="dialog"><button type="submit" autofocus>关闭</button></form></div></header>
        <div class="viewer-stage"><img alt=""><p class="viewer-status" role="status"></p></div>
        <div class="viewer-caption" aria-live="polite"></div>
        <div class="viewer-controls"><button type="button" data-step="-1">上一张</button><a class="viewer-original" target="_blank" rel="noopener">打开原图</a><button type="button" data-step="1">下一张</button></div>
      </div>
    </dialog>`});
}

await fs.mkdir(dist,{recursive:true});
await fs.copyFile(path.join(root,'styles.css'),path.join(dist,'styles.css'));
await fs.copyFile(path.join(root,'motion.js'),path.join(dist,'motion.js'));
await fs.copyFile(path.join(root,'interaction.js'),path.join(dist,'interaction.js'));
await fs.copyFile(path.join(root,'interaction.css'),path.join(dist,'interaction.css'));
await fs.writeFile(path.join(dist,'index.html'),home());
for (const [index,project] of projects.entries()) {
  const target = path.join(dist,project.slug);
  await fs.mkdir(target,{recursive:true});
  await fs.writeFile(path.join(target,'index.html'),workPage(project,index));
}
console.log(`Built homepage and ${projects.length} project pages`);
