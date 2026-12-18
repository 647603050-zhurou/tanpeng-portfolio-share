import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { fullImage, imageRatio } from './data';
import type { Artwork } from './data';
import { useMobilePreview } from './use-mobile-preview';
import './viewer.css';

type ViewerProps = {
  items: Artwork[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

function Preview({ file, label }: Artwork) {
  const { ref, backup } = useMobilePreview(file);
  return <img ref={ref} src={backup || import.meta.env.BASE_URL + 'media/840/' + file} draggable={false} alt={label} />;
}

export default function Viewer({ items, index, onChange, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const focusPoint = useRef({ x: 0.5, y: 0.5 });
  const [zoom, setZoom] = useState(false);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const item = items[index];
  const src = fullImage(item.file);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const trigger = document.activeElement as HTMLElement | null;
    element.showModal();
    close.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const area = stage.current!;
    const { x, y } = focusPoint.current;
    area.scrollLeft = zoom ? area.scrollWidth * x - area.clientWidth / 2 : 0;
    area.scrollTop = zoom ? area.scrollHeight * y - area.clientHeight / 2 : 0;
  }, [zoom]);

  function step(delta: number) {
    if (items.length < 2) return;
    drag.current = null;
    setZoom(false);
    setStatus('loading');
    onChange((index + delta + items.length) % items.length);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const area = event.currentTarget;
    area.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: area.scrollLeft, top: area.scrollTop };
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!zoom || !from || from.id !== event.pointerId) return;
    event.currentTarget.scrollLeft = from.left + from.x - event.clientX;
    event.currentTarget.scrollTop = from.top + from.y - event.clientY;
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from || from.id !== event.pointerId) return;
    drag.current = null;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (!zoom && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      step(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.hypot(dx, dy) > 7) return;
    const box = photo.current!.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (!zoom && (x < 0 || x > 1 || y < 0 || y > 1)) return onClose();
    focusPoint.current = { x, y };
    setZoom(!zoom);
  }

  return <dialog className="viewer" ref={dialog} aria-label="作品大图"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => {
      if (event.altKey || event.metaKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <div className="viewer-bar">
      <span className="viewer-count">{String(index + 1).padStart(2, '0')} <span>/</span> {String(items.length).padStart(2, '0')}</span>
      {status === 'failed' ? <span className="viewer-fallback">已显示预览图</span> :
        <a href={src} target="_blank" rel="noreferrer" aria-label="打开高清图" title="打开高清图"><ArrowUpRight /></a>}
      <button type="button" aria-label={zoom ? '还原尺寸' : '放大 2 倍'} aria-pressed={zoom} onClick={() => {
        focusPoint.current = { x: 0.5, y: 0.5 };
        setZoom(!zoom);
      }}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
      <button type="button" ref={close} aria-label="关闭大图" onClick={onClose}><X /></button>
    </div>
    <div className={'viewer-stage' + (zoom ? ' zoomed' : '')} ref={stage}
      onPointerDown={start} onPointerMove={pan} onPointerUp={finish} onPointerCancel={() => { drag.current = null; }}>
      <div className="viewer-photo" ref={photo} style={{ '--ratio': imageRatio(item.file) } as CSSProperties}>
        <Preview key={item.file} {...item} />
        <img key={src} className={status} src={src} alt="" draggable={false}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('failed')} />
      </div>
    </div>
    <div className="viewer-nav">
      <button type="button" aria-label="上一张" disabled={items.length < 2} onClick={() => step(-1)}><ChevronLeft /></button>
      <span aria-live="polite" aria-atomic="true">{item.label}</span>
      <button type="button" aria-label="下一张" disabled={items.length < 2} onClick={() => step(1)}><ChevronRight /></button>
    </div>
  </dialog>;
}
