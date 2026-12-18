import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, Moon, Sun } from 'lucide-react';
import { email, imageProps, phone } from './data';

export function Image({ file, sizes, eager = false, ...props }: ComponentPropsWithoutRef<'img'> & {
  file: string; sizes: string; eager?: boolean;
}) {
  return <img {...imageProps(file, sizes)} loading={eager ? 'eager' : 'lazy'} decoding="async" {...props} />;
}

type HeadProps = { chapters?: { title: string }[] };
type Destination = 'projects' | 'about' | 'contact';

const themeKey = 'tanpeng-v6-theme';

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const label = dark ? '切换到浅色主题' : '切换到深色主题';

  useEffect(() => {
    function sync() {
      try { setDark(localStorage.getItem(themeKey) === 'dark'); } catch { /* tab-only preference */ }
    }
    function changed(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) sync();
    }
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', changed);
    return () => {
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('storage', changed);
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')!.setAttribute('content', dark ? '#131416' : '#f8f8f5');
  }, [dark]);

  function toggle() {
    setDark(!dark);
    try { localStorage.setItem(themeKey, dark ? 'light' : 'dark'); } catch { /* storage disabled */ }
  }

  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
    <Moon aria-hidden="true" /><Sun aria-hidden="true" />
  </button>;
}

function Contents({ chapters }: Required<HeadProps>) {
  const popup = useRef<HTMLDetailsElement>(null);
  const [current, setCurrent] = useState(-1);
  useEffect(() => {
    const menu = popup.current!;
    const summary = menu.querySelector('summary')!;
    const links = Array.from(menu.querySelectorAll('a'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1))!);
    function locate() {
      if (!menu.open) return;
      const line = Math.max(140, innerHeight * .35);
      const index = sections.findIndex(node => {
        const rect = node.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      });
      setCurrent(index);
    }
    function outside(event: Event) {
      if (!menu.contains(event.target as Node)) menu.open = false;
    }
    function keyboard(event: KeyboardEvent) {
      if (!menu.open && document.activeElement !== summary) return;
      if (event.key === 'Escape') {
        if (menu.open) {
          menu.open = false;
          summary.focus({ preventScroll: true });
        }
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const down = event.key === 'ArrowDown';
      const index = links.findIndex(link => link === document.activeElement);
      const next = index < 0 ? (down ? 0 : links.length - 1) : (index + (down ? 1 : -1) + links.length) % links.length;
      menu.open = true;
      links[next].focus();
    }
    menu.addEventListener('toggle', locate);
    window.addEventListener('scroll', locate, { passive: true });
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', keyboard);
    return () => {
      menu.removeEventListener('toggle', locate);
      window.removeEventListener('scroll', locate);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', keyboard);
    };
  }, [chapters]);

  return <details className="contents" ref={popup}>
    <summary>目录<ChevronDown aria-hidden="true" /></summary>
    <div className="chapter-links">
      {chapters.map(({ title }, index) => <a key={title} href={'#chapter-' + (index + 1)}
        aria-current={current === index ? 'location' : undefined}
        onClick={() => { popup.current!.open = false; }}>{title}</a>)}
    </div>
  </details>;
}

export function Header({ chapters }: HeadProps) {
  const casePage = !!chapters;
  const base = casePage ? './' : '';
  const [active, setActive] = useState<Destination>('projects');
  const following = useRef(false);
  const timer = useRef(0);

  function jump(id: Destination) {
    if (casePage && id === 'projects') return;
    setActive(id);
    following.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { following.current = false; }, 450);
  }

  useEffect(() => {
    const contact = document.getElementById('contact')!;
    const about = document.getElementById('about');
    const sync = () => {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const aboutTop = about?.getBoundingClientRect().top ?? Infinity;
      const onAbout = location.hash === '#about' && aboutTop >= -4 && aboutTop < innerHeight * .55;
      if (onAbout) setActive('about');
      else if (bottom || contact.getBoundingClientRect().top < innerHeight * .36) setActive('contact');
      else setActive(aboutTop < innerHeight * .46 ? 'about' : 'projects');
    };
    function settle() {
      window.clearTimeout(timer.current);
      following.current = false;
      sync();
    }
    function update() {
      // Keep the chosen link active while an anchor scroll passes through other sections.
      if (!following.current) return sync();
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(settle, 150);
    }
    sync();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', settle);
    window.addEventListener('hashchange', update);
    window.addEventListener('scrollend', settle);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', settle);
      window.removeEventListener('hashchange', update);
      window.removeEventListener('scrollend', settle);
    };
  }, []);

  return <header className="head">
    <a className="skip" href="#main">跳到正文</a>
    <div className="shell head-inner">
      <a href={base || '#top'} className="identity" aria-label="谭鹏作品集首页">
        <img src={import.meta.env.BASE_URL + 'tp.svg'} alt="" width="49" height="32" />
        <b>谭鹏</b><span className="role">视觉与品牌设计师</span>
      </a>
      <nav className="rail" data-active={active} aria-label="主导航">
        <a href={base + '#projects'} onClick={() => jump('projects')} aria-current={active === 'projects' ? 'location' : undefined}>
          {casePage && <ArrowLeft aria-hidden="true" />}作品
        </a>
        {chapters ? <Contents chapters={chapters} /> :
          <a href="#about" onClick={() => jump('about')} aria-current={active === 'about' ? 'location' : undefined}>关于</a>}
        <a href="#contact" onClick={() => jump('contact')} aria-current={active === 'contact' ? 'location' : undefined}>
          联系<ArrowUpRight aria-hidden="true" />
        </a>
      </nav>
      <ThemeToggle />
    </div>
  </header>;
}

export function Footer() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('email')!);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
  }
  return <footer id="contact">
    <div className="shell">
      <div className="contact-row">
        <h2>联系我 <ArrowUpRight strokeWidth={1.6} aria-hidden="true" /></h2>
        <address>
          <div>
            <a href={'mailto:' + email} id="email">{email}</a>
            <button onClick={copyEmail} title={copied ? '已复制' : '复制邮箱'} aria-label={copied ? '已复制' : '复制邮箱'}>
              {copied ? <Check /> : <Copy />}
            </button>
          </div>
          <a href="tel:+8617807809326">{phone}</a>
        </address>
      </div>
      <div className="colophon"><span>© 谭鹏 Tan Peng</span><a href="#top">回到顶部 <ArrowUp size={17} /></a></div>
    </div>
  </footer>;
}
