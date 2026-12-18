import { useLayoutEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight, Plus, Maximize2 } from 'lucide-react';
import { detailUrl, imageRatio, projects, type Artwork, type Project } from './data';
import { caseCoverSizes } from './entry-media';
import { Footer, Header, Image } from './Shared';
import Viewer from './Viewer';

type Panel = Artwork & { index: number };

function groupPanels(images: Panel[], slug: string) {
  const rows: Panel[][] = [];
  for (let i = 0; i < images.length;) {
    const remaining = images.length - i;
    let count = 2;
    if (slug === 'commercial') count = [4, 8].includes(remaining) ? 4 : 3;
    if (slug === 'sports' && imageRatio(images[i].file) < .95) count = remaining === 4 ? 2 : 3;
    const nextWide = images.slice(i, i + count).findIndex(p => p.wide);
    if (nextWide >= 0) count = Math.max(1, nextWide);
    rows.push(images.slice(i, i + count));
    i += count;
  }
  return rows;
}

export default function CaseStudy({ project }: { project: Project }) {
  const [current, setCurrent] = useState<number | null>(null);
  const { title, cover, chapters, year, slug, thinking } = project;
  const items: Artwork[] = [{ file: cover, label: title + '项目封面' }];
  const sections = chapters.map(section => ({
    title: section.title,
    rows: groupPanels(section.images.map(item => ({ ...item, index: items.push(item) - 1 })), slug),
  }));
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  useLayoutEffect(() => {
    const anchor = location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  function panel(item: Artwork, index: number, sizes: string, small = false) {
    return <button className="panel" key={item.file} onClick={() => setCurrent(index)}
      aria-label={'放大查看' + item.label}>
      <Image file={item.file} alt={item.label} sizes={sizes} small={small}
        eager={index === 0 && !location.hash} fetchPriority={index === 0 ? 'high' : 'auto'} />
      <span><Maximize2 aria-hidden="true" size={19} /></span>
    </button>;
  }

  return <div id="top" className="story">
    <Header chapters={chapters} />
    <main id="main" className="shell case-main">
      <header className="case-title">
        <div><h1>{title}</h1><p>{project.discipline}{year && <span>{year}</span>}</p></div>
        {(project.intro || project.note) && <div className="brief">
          {project.intro && <p>{project.intro}</p>}
          {project.note && <p className="credit">{project.note}</p>}
        </div>}
      </header>
      {panel(items[0], 0, caseCoverSizes)}
      {thinking.length > 0 && <details className="thinking">
        <summary>设计思路 <Plus strokeWidth={1.6} /></summary>
        <div>{thinking.map(item => <section key={item.title}>
          <h2>{item.title}</h2><p>{item.text}</p>
        </section>)}</div>
      </details>}
      {sections.map((section, i) => <section key={section.title} className="chapter" id={'chapter-' + (i + 1)}>
        <h2>{section.title}</h2>
        {section.rows.map(row => {
          const ratios = row.map(item => imageRatio(item.file));
          const sum = ratios.reduce((a, b) => a + b, 0);
          const kind = sum / row.length >= 1 ? 'landscape' : 'vertical';
          return <div className={'panels ' + kind + ' n' + row.length} key={row[0].file}
            style={{ '--cols': ratios.map(ratio => ratio + 'fr').join(' ') } as CSSProperties}>
            {row.map((item, index) => panel(item, item.index,
              row.length === 1 ? caseCoverSizes : '(max-width: 700px) ' +
              (kind === 'landscape' || row.length === 3 ? 94 : 47) + 'vw, ' + Math.ceil(ratios[index] / sum * 94) + 'vw',
              kind === 'vertical' && (row.length === 2 || row.length === 4)))}
          </div>;
        })}
      </section>)}
      <a className="next" href={detailUrl(next)}>
        <Image file={next.front} alt="" sizes="(max-width: 700px) 28vw, 16vw" />
        <div><span>下一个项目</span><h2>{next.title}</h2></div>
        <ArrowRight strokeWidth={1.35} aria-hidden="true" />
      </a>
    </main>
    <Footer />
    {current !== null && <Viewer items={items} index={current} onChange={setCurrent} onClose={() => setCurrent(null)} />}
  </div>;
}
