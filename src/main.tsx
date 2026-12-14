import { createRoot } from 'react-dom/client';
import './styles.css';
import './site-cursor.css';
import { projects } from './data';
import { Home } from './Home';
import CaseStudy from './CaseStudy';

const slug = new URLSearchParams(location.search).get('project');
const selected = projects.find(project => project.slug === slug);
if (selected) document.title = selected.title + ' · 谭鹏作品集';

createRoot(document.getElementById('root')!).render(selected ? <CaseStudy project={selected} /> : <Home />);
