import { useLayoutEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { detailUrl, directions, experience, projects, type Project } from './data';
import { homeCoverSizes, portrait, wideCoverSizes } from './entry-media';
import { Footer, Header, Image } from './Shared';
import { Masthead } from './Masthead';

function ProjectLink({ project, index, list }: { project: Project; index: number; list: boolean }) {
  const { slug, title, front, preview, en, discipline } = project;
  const pair = list ? undefined : project.pair;
  const sizes = list ? '(max-width: 700px) 23vw, 150px' : slug === 'sports' ? wideCoverSizes : homeCoverSizes;
  const hero = <div className="plate">
    <Image className="front" file={front} alt={preview} sizes={sizes}
      fetchPriority={index === 0 ? 'high' : 'auto'} />
  </div>;
  return <a href={detailUrl(project)} className={'project ' + slug} id={'work-' + slug}
    aria-labelledby={'title-' + slug}>
    {pair ? <div className="triptych">
      {hero}
      {pair.map(({ file, label }) => <div className="plate" key={file}>
        <Image file={file} alt={label} small sizes="(max-width: 700px) 45vw, (min-width: 1856px) 420px, 23vw" />
      </div>)}
    </div> : hero}
    <div className="legend">
      <h3 id={'title-' + slug}>{title}</h3>
      <span>{list ? discipline : en}</span>
      <ArrowUpRight className="project-arrow" strokeWidth={1.65} aria-hidden="true" />
    </div>
  </a>;
}

function Projects() {
  const [list, setList] = useState(() => globalThis.history?.state?.view === 'list');
  function switchView(showList: boolean) {
    setList(showList);
    history.replaceState({ ...history.state, view: showList ? 'list' : 'grid' }, '');
  }
  return <section id="projects" aria-labelledby="projects-title">
    <div className="section-bar">
      <h2 id="projects-title">精选作品<sup>({String(projects.length).padStart(2, '0')})</sup></h2>
      <div className="switch" role="group" aria-label="作品排列方式">
        <button aria-pressed={!list} aria-label="网格视图" title="网格视图" onClick={() => switchView(false)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z"/></svg>
        </button>
        <button aria-pressed={list} aria-label="列表视图" title="列表视图" onClick={() => switchView(true)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M0 2h20v2H0zM0 9h20v2H0zM0 16h20v2H0z"/></svg>
        </button>
      </div>
    </div>
    <div className={list ? 'index-view' : 'folio'}>
      {projects.map((p, i) => <ProjectLink project={p} index={i} list={list} key={p.slug} />)}
    </div>
  </section>;
}

function About() {
  return <section id="about" aria-labelledby="profile-title">
    <div className="profile">
      <div className="bio">
        <Image className="portrait" file={portrait} alt="谭鹏" sizes="(max-width: 700px) 28vw, 15vw" />
        <div>
          <h2 id="profile-title">谭鹏</h2>
          <p>视觉与品牌设计师</p>
        </div>
      </div>
      <nav className="directions" aria-labelledby="directions-title">
        <h3 id="directions-title">设计方向</h3>
        {directions.map(({title, project}) => <a key={title} href={detailUrl(project)}
          aria-label={title + '，查看' + project.title}>
          <Image file={project.front} sizes={projects.slice(0, 2).includes(project) ? homeCoverSizes : '72px'} alt="" />
          {title}
          <ArrowUpRight aria-hidden="true" strokeWidth={1.6} />
        </a>)}
      </nav>
    </div>
    <section className="background" aria-labelledby="experience-title">
      <h3 id="experience-title">工作经历</h3>
      <ol>{experience.map(job => <li key={job.company}>
        <span>{job.date}</span>
        <div><h4>{job.company}</h4><p>{job.role}</p></div>
      </li>)}</ol>
    </section>
  </section>;
}

export function Home() {
  useLayoutEffect(() => {
    const id = location.hash.slice(1);
    if (id) document.getElementById(id === 'expertise' ? 'about' : id)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return <div id="top">
    <Header />
    <main id="main" className="shell">
      <Masthead />
      <Projects />
      <About />
    </main>
    <Footer />
  </div>;
}
