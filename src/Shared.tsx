import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { ArrowDown, Mail, Moon, Sun } from 'lucide-react';
import { email, imageProps, phone } from './data';

export function Image({ file, sizes, eager = false, nearby = false, ...props }: ComponentPropsWithoutRef<'img'> & {
  file: string; sizes: string; eager?: boolean; nearby?: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [intersected, setIntersected] = useState(false);
  const defer = nearby && !eager && !intersected && typeof IntersectionObserver !== 'undefined';

  useEffect(() => {
    if (!defer || !image.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIntersected(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px 0px' });
    observer.observe(image.current);
    return () => observer.disconnect();
  }, [defer]);

  const { src, srcSet, ...dimensions } = imageProps(file, sizes);
  return <img ref={image} {...dimensions} src={defer ? undefined : src} srcSet={defer ? undefined : srcSet}
    loading={eager || nearby ? 'eager' : 'lazy'} decoding="async" {...props} />;
}

const themeKey = 'tanpeng-v4-theme';

function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');
  const label = light ? '切换到黑色主题' : '切换到白色主题';

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#ffffff' : '#100f0e');
  }, [light]);

  useEffect(() => {
    function restore() {
      try { setLight(localStorage.getItem(themeKey) === 'light'); } catch {}
    }
    function sync(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) restore();
    }
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  function toggle() {
    setLight(!light);
    try { localStorage.setItem(themeKey, light ? 'dark' : 'light'); } catch { /* Keep this page usable without storage. */ }
  }

  return <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={toggle}>
    <Sun size={19} strokeWidth={1.8} aria-hidden="true" />
    <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
  </button>;
}

export function Header({ casePage = false, active }: { casePage?: boolean; active?: string }) {
  const base = casePage ? './' : '';
  const nav = [['projects', '作品'], ['about', '关于'], ['expertise', '擅长'], ['contact', '联系']];
  return <header className="site-head">
    <a className="skip" href="#main">跳到正文</a>
    <div className="head-inner">
      <a className="wordmark" href={base || '#top'} aria-label="谭鹏作品集首页">TP<span>.</span></a>
      <nav className="nav-links flex items-center" aria-label="主导航">
        {nav.map(([id, name]) => <a key={id} href={base + '#' + id} aria-current={active === id ? 'location' : undefined}>{name}</a>)}
        <ThemeToggle />
      </nav>
    </div>
  </header>;
}
export function ContactButton({ href = '#contact' }: { href?: string }) {
  return <a className="pill contact-button" href={href}><Mail size={19} aria-hidden="true" />联系我</a>;
}
export function Footer() {
  return <footer className="site-footer" id="contact">
    <div className="shell footer-layout">
      <div>
        <p className="eyebrow">联系</p>
        <h2 className="display footer-title">LET’S TALK<span>.</span></h2>
        <p className="footer-note">欢迎联系我聊设计岗位与项目合作。</p>
      </div>
      <address className="contact-list">
        <a href={'mailto:' + email}>{email}</a>
        <a href="tel:+8617807809326">{phone}</a>
      </address>
    </div>
    <div className="shell footer-bottom"><span>© 谭鹏</span><a href="#top">回到顶部 <ArrowDown className="rotate-180" size={16} aria-hidden="true" /></a></div>
  </footer>;
}
