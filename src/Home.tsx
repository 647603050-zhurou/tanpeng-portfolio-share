import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent, RefObject } from 'react';
import { m as motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';
import { detailUrl, experience, imageProps, intro, projects, projectsBySlug, specialties } from './data';
import type { Project } from './data';
import { homeAltCover, homeCover, homeCoverSizes, homeLuoCover, portrait, portraitSizes } from './entry-media';
import { ContactButton, Footer, Header, Image } from './Shared';

const showcase = [
  { project: projectsBySlug.baobao, file: homeCover, label: '鲍堡芝手提纸袋和餐盒' },
  { project: projectsBySlug.mozuofang, file: homeAltCover, label: '嬷作坊蓝绿茶饮杯包装展示' },
  { project: projectsBySlug.luoxiaofen, file: homeLuoCover, label: '螺小粉手提纸袋、红盖纸杯与螺蛳粉' },
];
const featuredProjects = projects.slice(0, 5);
const moreProjects = projects.slice(featuredProjects.length);
function Hero() {
  const [index, setIndex] = useState(0);
  const [requested, setRequested] = useState(0);
  const [failed, setFailed] = useState(false);
  const { project, file, label } = showcase[index];
  const touch = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const blockClickUntil = useRef(0);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const driftX = useSpring(x, { stiffness: 100, damping: 24 });
  const driftY = useSpring(y, { stiffness: 100, damping: 24 });

  useEffect(() => {
    if (requested === index) return;
    const { sizes, src, srcSet } = imageProps(showcase[requested].file, homeCoverSizes);
    const preview = new window.Image();
    preview.fetchPriority = 'high';
    preview.sizes = sizes;
    preview.srcset = srcSet;
    preview.src = src;
    let current = true;
    void preview.decode().then(() => {
      if (current) setIndex(requested);
    }).catch(() => {
      if (!current) return;
      setFailed(true);
      setRequested(index);
    });
    return () => { current = false; };
  }, [index, requested]);

  function select(next: number) {
    setFailed(false);
    setRequested(next);
  }
  function step(direction: number) {
    setFailed(false);
    setRequested(next => (next + direction + showcase.length) % showcase.length);
  }
  function startSwipe(event: PointerEvent<HTMLAnchorElement>) {
    blockClickUntil.current = 0;
    if (event.pointerType === 'touch' && event.isPrimary) {
      touch.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
    }
  }
  function finishSwipe(event: PointerEvent<HTMLAnchorElement>) {
    const start = touch.current;
    if (!start || start.pointer !== event.pointerId) return;
    touch.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      blockClickUntil.current = performance.now() + 400;
      step(dx < 0 ? 1 : -1);
    }
  }
  function follow(event: MouseEvent<HTMLElement>) {
    if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) / 28);
    y.set((event.clientY - bounds.top - bounds.height / 2) / 24);
  }
  const loading = requested !== index;
  return <section className="hero" aria-labelledby="hero-title" onMouseMove={follow} onMouseLeave={() => { x.set(0); y.set(0); }}>
    <div className="shell hero-inner">
      <p className="hero-kicker eyebrow"><span>谭鹏</span><span>视觉与品牌设计</span></p>
      <h1 id="hero-title" className="display hero-title" aria-label="谭鹏 Tan Peng">TAN PENG<span>.</span></h1>
      <div className="hero-stage">
        <motion.div className="hero-drift" style={{ x: driftX, y: driftY }}>
          <a id="home-preview" href={detailUrl(project)} className="hero-art" data-project={project.slug} style={{ '--project': project.color } as CSSProperties}
            aria-label={'查看' + project.title + '案例'} onPointerDown={startSwipe} onPointerUp={finishSwipe}
            onPointerCancel={() => { touch.current = null; }}
            onClick={event => { if (event.detail && performance.now() < blockClickUntil.current) event.preventDefault(); }}>
            <Image key={file} file={file} alt={label} sizes={homeCoverSizes} eager fetchPriority="high" draggable={false} />
            <span className="hero-art-action">查看案例 <ArrowUpRight size={18} aria-hidden="true" /></span>
          </a>
          <p role="status" className={loading || failed ? 'hero-status' : 'sr-only'}>
            {loading ? `正在加载${showcase[requested].project.title}封面` : failed ? '封面加载失败，请再试一次' : `${project.title}预览已显示`}
          </p>
        </motion.div>
        <div className="hero-picker" role="group" aria-label="切换首屏作品" onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
          <button className="hero-step" type="button" aria-label="上一个作品" aria-controls="home-preview" onClick={() => step(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <div className="hero-options">
            {showcase.map(({ project: option }, item) => <button key={option.slug} type="button" onClick={() => select(item)}
              aria-pressed={item === index} aria-controls="home-preview">{option.title}</button>)}
          </div>
          <button className="hero-step" type="button" aria-label="下一个作品" aria-controls="home-preview" onClick={() => step(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="hero-bar">
        <div className="hero-description">
          <p>从品牌识别到包装与门店视觉，也持续创作商业海报和赛事内容。</p>
          <a href="#projects" className="jump-link">浏览作品 <ArrowDown size={18} aria-hidden="true" /></a>
        </div>
        <ContactButton />
      </div>
    </div>
  </section>;
}

function About({ sectionRef }: { sectionRef: RefObject<HTMLElement> }) {
  return <section ref={sectionRef} className="about shell" aria-labelledby="about-title">
    <div className="section-label eyebrow"><span>关于我</span><span className="rule" /></div>
    <h2 id="about-title" className="display section-title">ABOUT<span>.</span></h2>
    <div className="about-body">
      <figure className="profile-photo">
        <Image file={portrait} alt="谭鹏的个人照片" sizes={portraitSizes} eager />
      </figure>
      <div className="about-text">
        <h3>谭鹏 <span>视觉与品牌设计师</span></h3>
        <p className="about-lead">{intro}</p>
        <section className="experience" aria-labelledby="experience-title">
          <h3 id="experience-title">工作经历</h3>
          <ol>
            {experience.map(job => <li key={job.company}>
              <p className="date">{job.date}</p>
              <div><h4>{job.company}</h4><p>{job.role}</p></div>
            </li>)}
          </ol>
        </section>
      </div>
    </div>
  </section>;
}

function Expertise() {
  return <section id="expertise" className="expertise" aria-labelledby="expertise-title">
    <div className="shell">
      <div className="section-label eyebrow"><span>设计方向</span><span className="rule" /></div>
      <h2 id="expertise-title" className="display section-title">EXPERTISE<span>.</span></h2>
      <div className="skill-list">
        {specialties.map(item => <details key={item.title} name="design-focus" className="skill">
          <summary>{item.title}<PlusCircle size={25} strokeWidth={1.5} aria-hidden="true" /></summary>
          <div className="skill-body"><p>{item.description}</p><a href={detailUrl(item.project)} className="text-link">查看{item.project.title}案例</a></div>
        </details>)}
      </div>
    </div>
  </section>;
}

function AboutStack() {
  const about = useRef<HTMLElement>(null);
  const [aboutHeight, setAboutHeight] = useState(0);

  useLayoutEffect(() => {
    const card = about.current!;
    const measure = () => setAboutHeight(card.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return <div className="about-stack" style={{ '--about-height': aboutHeight + 'px' } as CSSProperties}>
    <div id="about" className="about-track">
      <div className="about-surface" aria-hidden="true" />
      <div className="about-reading">
        <About sectionRef={about} />
      </div>
    </div>
    <Expertise />
  </div>;
}
function ProjectCard({ project, index, count, progress, title: Title }: {
  project: Project; index: number; count: number; progress: MotionValue<number>; title: 'h3' | 'h4';
}) {
  const reduced = useReducedMotion();
  const offset = index / (count + 1);
  const depth = (count - 1 - index) * 0.066 / Math.max(1, count - 1);
  const scale = useTransform(progress, [offset + 0.16, offset + 0.48], [1, 1 - depth]);
  return <motion.article className="project-card" data-project={project.slug} style={{ scale: reduced ? 1 : scale, '--project': project.color, '--index': index } as CSSProperties}>
    <div className="card-head">
      <div className="card-meta"><p className="eyebrow">{project.type}{project.year && <span>{project.year}</span>}</p><Title>{project.title}</Title><p>{project.line}</p></div>
      <a className="pill case-link" href={detailUrl(project)}>查看项目详情</a>
    </div>
    <a className={project.details ? 'card-collage' : 'card-collage card-collage--cover'} href={detailUrl(project)} aria-label={'查看' + project.title + '项目详情'}>
      {project.details && <div className="collage-side">
        {project.details.map(file => <Image file={file} key={file} alt="" sizes="(min-width: 900px) 35vw, 44vw" nearby fetchPriority="low" />)}
      </div>}
      <Image className="collage-cover" file={project.cover} alt={project.title + '项目封面'}
        sizes={project.details ? '(min-width: 1050px) 640px, 92vw' : '(min-width: 1480px) 1390px, 90vw'} nearby fetchPriority="low" />
    </a>
  </motion.article>;
}

function ProjectStack({ items, more = false }: { items: Project[]; more?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return <div className={more ? 'more-projects' : 'project-stack'} ref={ref}>
    {items.map((project, index) => <ProjectCard key={project.slug} project={project} index={index}
      count={items.length} progress={scrollYProgress} title={more ? 'h4' : 'h3'} />)}
  </div>;
}

function Projects() {
  return <section id="projects" className="projects" aria-labelledby="projects-title">
    <div className="shell">
      <div className="section-label eyebrow"><span>精选作品</span><span className="rule" /></div>
      <h2 id="projects-title" className="display section-title">PROJECTS<span>.</span></h2>
      <ProjectStack items={featuredProjects} />
      <h3 id="more-visual" className="more-title">更多视觉作品</h3>
      <ProjectStack items={moreProjects} more />
    </div>
  </section>;
}

export function Home() {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const anchored = document.getElementById(location.hash.slice(1));
    if (anchored) anchored.scrollIntoView({ behavior: 'instant' });
    function sync() {
      const position = Math.min(innerHeight * 0.45, 330);
      const section = ['contact', 'projects', 'expertise', 'about'].find(id => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top <= position && box.bottom > position;
      });
      setActive(section ?? '');
    }
    function scroll() { cancelAnimationFrame(frame); frame = requestAnimationFrame(sync); }
    sync();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll); };
  }, []);
  return <div id="top">
    <Header active={active} />
    <main id="main">
      <Hero />
      <AboutStack />
      <Projects />
    </main>
    <Footer />
  </div>;
}
