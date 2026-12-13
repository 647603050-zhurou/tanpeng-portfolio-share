import { useEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { ArrowLeft, ArrowUp, ArrowUpRight, Check, ChevronDown, Copy } from 'lucide-react';
import { email, imageProps, phone } from './data';

export function Image({ file, sizes, eager = false, ...props }: ComponentPropsWithoutRef<'img'> & {
  file: string; sizes: string; eager?: boolean;
}) {
  return <img {...imageProps(file, sizes)} loading={eager ? 'eager' : 'lazy'} decoding="async" {...props} />;
}

type HeadProps = { chapters?: { title: string }[] };

function Contents({ chapters }: Required<HeadProps>) {
  const popup = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const menu = popup.current!;
    function outside(event: Event) {
      if (!menu.contains(event.target as Node)) menu.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (menu.open && event.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return <details className="contents" ref={popup}>
    <summary>目录<ChevronDown aria-hidden="true" /></summary>
    <div>
      {chapters.map(({ title }, index) => <a key={title} href={'#chapter-' + (index + 1)}
        onClick={() => { popup.current!.open = false; }}>{title}</a>)}
    </div>
  </details>;
}

export function Header({ chapters }: HeadProps) {
  const casePage = !!chapters;
  const [active, setActive] = useState('projects');
  useEffect(() => {
    if (casePage) return;
    const sync = () => {
      const at = (id: string) => document.getElementById(id)!.getBoundingClientRect().top;
      const bottom = innerHeight + scrollY >= document.body.offsetHeight - 3;
      const contact = bottom && location.hash !== '#about' || at('contact') < innerHeight * .35;
      setActive(contact ? 'contact' : at('about') < innerHeight * .45 ? 'about' : 'projects');
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, [casePage]);
  const base = casePage ? './' : '';
  return <header className="head">
    <a className="skip" href="#main">跳到正文</a>
    <div className="shell head-inner">
      <a href={base || '#top'} className="identity" aria-label="谭鹏作品集首页">
        <img src={import.meta.env.BASE_URL + 'tp.svg'} alt="" width="49" height="32" />
        <b>谭鹏</b><span className="role">视觉与品牌设计师</span>
      </a>
      <nav aria-label="主导航">
        <a href={base + '#projects'} aria-current={active === 'projects' ? 'location' : undefined}>
          {casePage && <ArrowLeft size={17} />}作品
        </a>
        {chapters ? <Contents chapters={chapters} /> :
          <a href="#about" aria-current={active === 'about' ? 'location' : undefined}>关于</a>}
        <a href="#contact" aria-current={active === 'contact' ? 'location' : undefined}>联系 <ArrowUpRight size={17} /></a>
      </nav>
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
