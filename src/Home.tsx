import { useLayoutEffect, useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { detailUrl, experience, projects, type Project } from './data';
import { homeCoverSizes, portrait } from './entry-media';
import { Footer, Header, Image } from './Shared';
import { Masthead } from './Masthead';

const sportsPosters = ['poster-musiala-return', 'poster-world-football-day', 'poster-psg-champion', 'new-season', 'champion-spain'];

function SportsSpread() {
  return <div className="spread" aria-hidden="true">
    {sportsPosters.map(name => <Image key={name} file={'sports/' + name + '.webp'} alt="" sizes="(max-width: 700px) 43vw, 22vw" />)}
  </div>;
}

function ProjectLink({ project, index, list }: { project: Project; index: number; list: boolean }) {
  const { slug, title, front, preview, en, discipline } = project;
  return <a href={detailUrl(project)} className={'project ' + slug} id={'work-' + slug}>
    <div className="plate">
      {!list && slug === 'sports' ? <SportsSpread /> :
        <Image className="front" file={front} alt={preview} sizes={list ? '145px' : homeCoverSizes}
          eager={index < 2} fetchPriority={index < 2 ? 'high' : 'auto'} />}
    </div>
    <div className="legend">
      <h3>{title}</h3>
      <span>{list ? discipline : en}</span>
      <ArrowUpRight className="project-arrow" strokeWidth={1.65} aria-hidden="true" />
    </div>
  </a>;
}

function Projects() {
  const [list, setList] = useState(() => history.state?.view === 'list');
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
    <div className="bio">
      <Image className="portrait" file={portrait} alt="谭鹏" sizes="(max-width: 700px) 28vw, 20vw" />
      <div>
        <h2 id="profile-title">谭鹏</h2>
        <p>视觉与品牌设计师</p>
      </div>
    </div>
    <div className="background">
      <p>我为品牌设计标志、包装和门店视觉。近年专注体育赛事，从赛季主视觉到每一场直播的封面。</p>
      <details>
        <summary>工作经历 <Plus strokeWidth={1.6} aria-hidden="true" /></summary>
        <ol>{experience.map(job => <li key={job.company}>
          <span>{job.date}</span>
          <div><h3>{job.company}</h3><p>{job.role}</p></div>
        </li>)}</ol>
      </details>
    </div>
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
