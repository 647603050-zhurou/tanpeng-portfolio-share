import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react';

export type NavigationProps = { chapters?: { title: string }[] };
const destinations = ['contact', 'projects', 'expertise', 'about'] as const;
type Destination = typeof destinations[number];

function visibleSection(): Destination {
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return 'contact';
  const line = Math.min(330, Math.max(110, innerHeight * .45));
  return destinations.find(id => {
    const rect = document.getElementById(id)?.getBoundingClientRect();
    return rect && rect.top <= line && rect.bottom > line;
  }) ?? 'projects';
}

function useActiveSection() {
  const [active, setActive] = useState<Destination>('projects');
  const timer = useRef(0);

  function settle() {
    window.clearTimeout(timer.current);
    timer.current = 0;
    setActive(visibleSection());
  }

  // Keep the clicked tab selected while scrolling past the intervening sections.
  function jump(id: Destination) {
    setActive(id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(settle, 450);
  }

  useEffect(() => {
    const anchor = document.getElementById(location.hash.slice(1));
    anchor?.scrollIntoView({ behavior: 'instant' });
    function update() {
      if (!timer.current) return setActive(visibleSection());
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(settle, 150);
    }
    function onHashChange() {
      const destination = destinations.find(id => location.hash === '#' + id);
      jump(destination ?? 'projects');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('scrollend', settle);
    window.addEventListener('resize', settle);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('scroll', update);
      window.removeEventListener('scrollend', settle);
      window.removeEventListener('resize', settle);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  return { active, jump };
}

function Contents({ chapters }: Required<NavigationProps>) {
  const popup = useRef<HTMLDetailsElement>(null);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    const menu = popup.current!;
    const sections = chapters.map((_, i) => document.getElementById('chapter-' + (i + 1))!);
    function locate() {
      if (!menu.open) return;
      const line = Math.max(120, innerHeight * .35);
      setCurrent(sections.findIndex(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      }));
    }
    function outside(event: Event) {
      if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
    }
    menu.addEventListener('toggle', locate);
    window.addEventListener('scroll', locate, { passive: true });
    window.addEventListener('resize', locate);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      menu.removeEventListener('toggle', locate);
      window.removeEventListener('scroll', locate);
      window.removeEventListener('resize', locate);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [chapters]);

  function keyboard(event: KeyboardEvent<HTMLDetailsElement>) {
    const menu = event.currentTarget;
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus({ preventScroll: true });
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    menu.open = true;
    const links = Array.from(menu.querySelectorAll('a'));
    const index = links.findIndex(link => link === document.activeElement);
    const down = event.key === 'ArrowDown';
    const next = index < 0 ? (down ? 0 : links.length - 1) : (index + (down ? 1 : -1) + links.length) % links.length;
    links[next].focus();
  }

  return <details className="chapter-menu" ref={popup} onKeyDown={keyboard}>
    <summary>目录<ChevronDown aria-hidden="true" /></summary>
    <div className="chapter-links">
      {chapters.map(({ title }, i) =>
        <a key={title} href={'#chapter-' + (i + 1)} aria-current={current === i ? 'location' : undefined}
          onClick={() => { popup.current!.open = false; }}>{title}</a>)}
    </div>
  </details>;
}

export function Navigation({ chapters }: NavigationProps) {
  const { active, jump } = useActiveSection();
  const state = (id: Destination) => active === id ? 'location' as const : undefined;
  return <nav className={chapters ? 'rail rail-case' : 'rail'} data-active={active} aria-label="主导航">
    {chapters ?
      <a href="./#projects" aria-label="返回精选作品" aria-current={state('projects')}><ArrowLeft aria-hidden="true" />作品</a> :
      <a href="#projects" onClick={() => jump('projects')} aria-current={state('projects')}>作品</a>}
    {chapters ? <Contents chapters={chapters} /> : <>
      <a href="#about" onClick={() => jump('about')} aria-current={state('about')}>关于</a>
      <a href="#expertise" onClick={() => jump('expertise')} aria-current={state('expertise')}>擅长</a>
    </>}
    <a href="#contact" onClick={() => jump('contact')} aria-current={state('contact')}>联系<ArrowUpRight aria-hidden="true" /></a>
  </nav>;
}
