import { useEffect, useState } from 'react';

const cache = new Map<string, HTMLImageElement>();

/**
 * Loads an image URL once and shares it between every node that uses it. When the URL changes, the
 * previous image stays until the new one is ready, so a node never blinks out (and loses its
 * selection) while a recoloured or re-levelled sticker loads.
 */
export function useImage(src: string | undefined): HTMLImageElement | null {
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement } | null>(null);

  useEffect(() => {
    if (!src || cache.has(src)) return;
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      cache.set(src, img);
      if (!cancelled) setLoaded({ src, img });
    };
    // A missing asset leaves that one node out instead of breaking the editor.
    img.onerror = () => console.warn(`Could not load image: ${src}`);
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  const current = src ? (cache.get(src) ?? (loaded?.src === src ? loaded.img : null)) : null;
  // The last image shown, adjusted during render (React's pattern for state derived from props).
  const [shown, setShown] = useState(current);
  if (current && current !== shown) setShown(current);
  if (!src) return null;
  return current ?? shown;
}
