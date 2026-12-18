import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties } from 'react';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy, Moon, Sun } from 'lucide-react';
import { base, email, phone } from './data';
import { dimensions, phoneMedia, phoneWidth, srcSet } from './entry-media';

const waiting = new WeakMap<Element, () => void>();
const nearby = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    waiting.get(entry.target)?.();
    nearby?.unobserve(entry.target);
    waiting.delete(entry.target);
  }
}, { rootMargin: '360px 0px' });

export function Image({ file, sizes, eager = false, small = false, ...props }: ComponentPropsWithoutRef<'img'> & {
  file: string; sizes: string; eager?: boolean; small?: boolean;
}) {
  const slot = useRef<HTMLPictureElement>(null);
  const [visible, setVisible] = useState(false);
  const ready = eager || visible;
  useEffect(() => {
    if (ready) return;
    if (!nearby || !matchMedia(phoneMedia).matches) {
      setVisible(true);
      return;
    }
    const node = slot.current!;
    waiting.set(node, () => setVisible(true));
    nearby.observe(node);
    return () => {
      nearby.unobserve(node);
      waiting.delete(node);
    };
  }, [ready]);

  const { width, height, widths } = dimensions(file);
  return <picture ref={slot} style={{ '--ratio': width / height } as CSSProperties}>
    {ready && <>
      <source media={phoneMedia} sizes={sizes} srcSet={srcSet(file, base, small ? 480 : phoneWidth)} />
      <img {...props} width={width} height={height} sizes={sizes} srcSet={srcSet(file, base)}
        src={base + 'media/' + widths[0] + '/' + file}
        loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </>}
  </picture>;
}

type HeadProps = { chapters?: { title: string }[] };
type Destination = 'projects' | 'about' | 'contact';

const themeKey = 'tanpeng-v6-theme';

function ThemeToggle() {
  const [dark, setDark] = useState(() => globalThis.document?.documentElement.dataset.theme === 'dark');
  const label = '切换深浅主题';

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
  const home = casePage ? './' : '';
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
      <a href={home || '#top'} className="identity" aria-label="谭鹏作品集首页">
        <svg aria-hidden="true" width="49" height="32" viewBox="0 0 56 36">
          <path fill="#233fff" fillRule="evenodd" d="M4 1h39C61 1 57 26 40 26h-7l-2 9H20l6-25h-5l-6 25H4l6-25H1zm33 9-2 8h4c6 0 7-8 2-8z" />
        </svg>
        <b>谭鹏</b><span className="role">视觉与品牌设计师</span>
      </a>
      <nav className="rail" data-active={active} aria-label="主导航">
        <a href={home + '#projects'} onClick={() => jump('projects')} aria-current={active === 'projects' ? 'location' : undefined}>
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
