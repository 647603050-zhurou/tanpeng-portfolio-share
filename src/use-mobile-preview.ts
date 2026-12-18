import { useEffect, useRef, useState } from 'react';
import { phoneMedia } from './entry-media';

// The browser already has every src. This check only assists stalled WebViews.
const pending = new Map<HTMLImageElement, () => void>();
let frame = 0;
function checkViewport() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    for (const [img, start] of pending) {
      const box = img.getBoundingClientRect();
      if (box.width && box.top < innerHeight + 160 && box.bottom > -160) start();
    }
  });
}

export function useMobilePreview(file: string) {
  const ref = useRef<HTMLImageElement>(null);
  const [backup, setBackup] = useState('');
  useEffect(() => {
    const img = ref.current;
    if (!img || !matchMedia(phoneMedia).matches || img.naturalWidth) return;
    if (backup) {
      const retry = () => { if (!img.naturalWidth) setBackup(''); };
      window.addEventListener('online', retry);
      return () => window.removeEventListener('online', retry);
    }

    // The published V5 and V6 media trees are identical. Use the smaller copy
    // on a different cache path only if the first request fails or stalls.
    const published = location.pathname.startsWith('/tanpeng-portfolio-share/v6/');
    const url = new URL((published ? '../v5/' : './') + 'media/480/' + file, document.baseURI).href;
    let timer = 0;
    let probe: HTMLImageElement | undefined;
    const stop = () => {
      pending.delete(img);
      if (!pending.size) {
        window.removeEventListener('scroll', checkViewport);
        window.removeEventListener('resize', checkViewport);
        window.removeEventListener('pageshow', checkViewport);
      }
      clearTimeout(timer);
      if (probe) probe.onload = null;
      img.removeEventListener('load', stop);
      img.removeEventListener('error', failed);
    };
    function failed() {
      stop();
      setBackup(url);
    }
    if (img.complete) return failed();
    img.addEventListener('load', stop);
    img.addEventListener('error', failed);
    pending.set(img, () => {
      pending.delete(img);
      img.loading = 'eager';
      timer = window.setTimeout(() => {
        if (img.naturalWidth || !img.isConnected) return;
        // Keep the original request alive until one of the two succeeds.
        probe = new Image();
        probe.onload = () => { if (!img.naturalWidth) failed(); };
        probe.src = url;
      }, 4000);
    });
    window.addEventListener('scroll', checkViewport, { passive: true });
    window.addEventListener('resize', checkViewport);
    window.addEventListener('pageshow', checkViewport);
    checkViewport();
    return stop;
  }, [file, backup]);
  return { ref, backup };
}
