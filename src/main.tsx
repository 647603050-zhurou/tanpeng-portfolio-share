import { createRoot } from 'react-dom/client';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import '@fontsource/archivo-black/latin-400.css';
import './styles.css';
import './site-cursor.css';
import { projects } from './data';
import { Home } from './Home';
import CaseStudy from './CaseStudy';

const selected = projects.find(project => project.slug === new URLSearchParams(location.search).get('project'));
if (selected) document.title = selected.title + ' · 谭鹏作品集';

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation}>
      {selected ? <CaseStudy project={selected} /> : <Home />}
    </LazyMotion>
  </MotionConfig>
);
