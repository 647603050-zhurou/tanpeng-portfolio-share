import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { CSSProperties, MouseEvent, TouchEvent } from 'react';
import { detailUrl, fullImage, imageRatio, projects } from './data';
import type { Artwork, GalleryStyle, Project } from './data';
import { caseCoverSizes } from './entry-media';
import { Footer, Header, Image } from './Shared';

function Viewer({ items, index, onChange, onClose }: {
  items: Artwork[]; index: number; onChange: (index: number) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const item = items[index];
  const src = fullImage(item.file);
  function move(delta: number) {
    setZoom(false); setLoaded(false); setFailed(false);
    onChange((index + delta + items.length) % items.length);
  }
  useEffect(() => {
    const element = dialog.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    element.showModal();
    return () => { element.close(); previousFocus?.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    if (!zoom) { area.scrollTo(0, 0); return; }
    const frame = requestAnimationFrame(() => area.scrollTo((area.scrollWidth - area.clientWidth) / 2, (area.scrollHeight - area.clientHeight) / 2));
    return () => cancelAnimationFrame(frame);
  }, [zoom]);

  function touchStart(event: TouchEvent) {
    const point = event.touches[0];
    touch.current = { x: point.clientX, y: point.clientY };
  }
  function touchEnd(event: TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (zoom || !start) return;
    const point = event.changedTouches[0];
    const delta = point.clientX - start.x;
    if (Math.abs(delta) > 52 && Math.abs(delta) > Math.abs(point.clientY - start.y)) move(delta < 0 ? 1 : -1);
  }
  return <dialog ref={dialog} className="viewer" aria-label="作品大图"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={(event: MouseEvent<HTMLDialogElement>) => { if (event.target === event.currentTarget) onClose(); }}
    onKeyDown={event => {
      if (zoom || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <div className="viewer-panel">
      <div className="viewer-toolbar">
        <p aria-live="polite">{index + 1} / {items.length} <span>{item.label}</span></p>
        <button className="icon-button" onClick={() => setZoom(!zoom)} aria-label={zoom ? '还原尺寸' : '放大 2 倍'} aria-pressed={zoom}>{zoom ? <ZoomOut size={22} /> : <ZoomIn size={22} />}</button>
        <button autoFocus className="icon-button" onClick={onClose} aria-label="关闭大图"><X size={22} /></button>
      </div>
      <div className={'viewer-stage' + (zoom ? ' zoomed' : '')} ref={stage} onTouchStart={touchStart} onTouchEnd={touchEnd}>
        <div className="viewer-image" style={{ '--image-ratio': imageRatio(item.file) } as CSSProperties}>
          <Image file={item.file} alt={item.label} eager sizes="100vw" />
          <img key={src} src={src} alt="" className={loaded ? 'full loaded' : 'full'} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        </div>
      </div>
      <div className="viewer-controls">
        <button className="icon-button" type="button" onClick={() => move(-1)} aria-label="上一张"><ChevronLeft size={24} /></button>
        {failed ? <span>已显示预览图</span> : <a href={src} target="_blank" rel="noreferrer">打开高清图</a>}
        <button className="icon-button" type="button" onClick={() => move(1)} aria-label="下一张"><ChevronRight size={24} /></button>
      </div>
    </div>
  </dialog>;
}
type SeriesWidth = { share: number; neighbors: number };

function seriesWidths(items: Artwork[], columns: number) {
  const widths: SeriesWidth[] = [];
  for (let index = 0; index < items.length;) {
    const candidates = items.slice(index, index + columns);
    const nextWide = candidates.findIndex(item => item.wide);
    const count = nextWide < 0 ? candidates.length : Math.max(nextWide, 1);
    const ratios = candidates.slice(0, count).map(item => imageRatio(item.file));
    const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
    widths.push(...ratios.map(ratio => ({ share: ratio / total, neighbors: count - 1 })));
    index += count;
  }
  return widths;
}

export default function CaseStudy({ project }: { project: Project }) {
  const [current, setCurrent] = useState<number | null>(null);
  const cover = { file: project.cover, label: project.title + '项目封面' };
  const sections = project.chapters.length ? project.chapters : [{ title: '作品展示', intro: '', images: project.gallery }];
  const items = [cover, ...sections.flatMap(section => section.images)];
  const others = projects.filter(item => item.slug !== project.slug);
  function artwork(item: Artwork, index: number, hero = false, gallery?: GalleryStyle, desktop?: SeriesWidth, phone?: SeriesWidth) {
    let sizes = '(min-width: 720px) 46vw, 94vw';
    if (hero || item.wide) sizes = caseCoverSizes;
    if (gallery?.layout === 'paired' && !item.wide) sizes = '(min-width: 1360px) 725px, (min-width: 681px) 55vw, 94vw';
    if (gallery?.layout === 'compact') sizes = '(min-width: 1120px) 332px, 31vw';
    if (desktop && phone && !item.wide) sizes = `(min-width: 1360px) ${Math.round(1232 * desktop.share)}px, (min-width: 681px) ${Math.round(94 * desktop.share)}vw, ${Math.round(94 * phone.share)}vw`;
    const className = hero ? 'case-art case-cover' + (project.details ? '' : ' case-cover--natural')
      : 'case-art' + (item.wide ? ' wide' : '');
    const widthStyle = desktop && phone ? {
      '--series-desktop-share': desktop.share, '--series-desktop-neighbors': desktop.neighbors,
      '--series-phone-share': phone.share, '--series-phone-neighbors': phone.neighbors,
    } as CSSProperties : undefined;
    return <figure className={className} key={index} style={widthStyle}>
      <button type="button" className="art-trigger" onClick={() => setCurrent(index)} aria-label={'放大查看' + item.label}>
        <Image file={item.file} alt={item.label} sizes={sizes} eager={hero} nearby={!hero} fetchPriority={hero ? 'high' : 'low'} />
        <span className="art-zoom"><Maximize2 size={18} aria-hidden="true" /><span className="art-zoom-label">查看大图</span></span>
      </button>
      {!hero && gallery?.captions !== false && <figcaption><h3>{item.label}</h3>{item.description && <p>{item.description}</p>}</figcaption>}
    </figure>;
  }
  let imageIndex = 1;
  return <div id="top" style={{ '--project': project.color } as CSSProperties}>
    <Header casePage />
    <main id="main" className="case-main shell">
      <a className="back-link" href="./#projects"><ArrowLeft size={18} aria-hidden="true" />返回精选作品</a>
      <header className="case-heading">
        <p className="eyebrow"><span>{project.type}</span>{project.year && <span>{project.year}</span>}</p>
        <h1>{project.title}<span>.</span></h1>
        <p className="case-lead">{project.line}</p>
        {project.summary && <p>{project.summary}</p>}
        {project.nature && <p className="case-nature">{project.nature}</p>}
      </header>
      {artwork(cover, 0, true)}
      {project.thinking.length > 0 && <div className="case-thinking">
        {project.thinking.map(item => <section key={item.title}><h2>{item.title}</h2><p>{item.text}</p></section>)}
      </div>}
      {project.chapterNavigation !== false && <nav aria-label="案例章节" className="case-outline">
        {sections.map((section, index) => <a key={section.title} href={'#chapter-' + (index + 1)}>{section.title}</a>)}
      </nav>}
      {sections.map((section, index) => {
        const gallery = project.galleries?.[section.title];
        const desktop = gallery?.layout === 'series' ? seriesWidths(section.images, gallery.columns ?? 3) : [];
        const phone = gallery?.layout === 'series' ? seriesWidths(section.images, 2) : [];
        const cards = section.images.map((item, position) => artwork(item, imageIndex++, false, gallery, desktop[position], phone[position]));
        const gridClass = gallery?.layout ? 'case-grid case-grid--' + gallery.layout : 'case-grid';
        const rows = [];
        if (gallery?.layout === 'paired') {
          for (let start = 0; start < cards.length; start += 2) {
            const pair = section.images.slice(start, start + 2);
            const columns = pair.map(item => 'minmax(0, ' + imageRatio(item.file) + 'fr)').join(' ');
            rows.push(<div className="case-pair" key={pair[0].file} style={{ '--pair-columns': columns } as CSSProperties}>
              {cards.slice(start, start + 2)}
            </div>);
          }
        }
        return <section key={section.title} className="case-chapter" id={'chapter-' + (index + 1)}>
          <header><h2>{section.title}</h2>{section.intro && <p>{section.intro}</p>}</header>
          <div className={gridClass}>
            {gallery?.layout === 'paired' ? rows : cards}
          </div>
        </section>;
      })}
      <nav className="case-other" aria-label="更多案例">
        <h2>继续浏览</h2>
        <ul>{others.map(item => <li key={item.slug}><a href={detailUrl(item)}>{item.title}</a></li>)}</ul>
      </nav>
    </main>
    <Footer />
    {current !== null && <Viewer items={items} index={current} onChange={setCurrent} onClose={() => setCurrent(null)} />}
  </div>;
}
