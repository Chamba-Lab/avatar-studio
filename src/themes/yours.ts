import { useSyncExternalStore } from 'react';
import yoursIcon from '../assets/yours-icon.svg';
import { fitWithin, loadPhoto } from '../photo/loadPhoto.ts';
import { assetKey, registerAsset } from './catalog.ts';
import type { Theme } from './types.ts';

/**
 * "Yours": images the person brings in as stickers. Like the photo, they are decoded in the
 * browser and never leave the device; they last until the page is closed.
 */
export const YOURS_ID = 'yours';

/** Longest side kept for a brought-in sticker: plenty for a 1024 px export. */
const MAX_STICKER_SIDE = 1024;
const DEFAULT_PLACEMENT = { x: 0.5, y: 0.5, scale: 0.4, rotation: 0 };

let stickers: Theme['stickers'] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The person's own stickers, oldest first. */
export function useYourStickers(): Theme['stickers'] {
  return useSyncExternalStore(subscribe, () => stickers);
}

/** The "Yours" section as a theme, so the panel can show it like any other. */
export function yoursTheme(list: Theme['stickers']): Theme {
  return {
    schemaVersion: 1,
    id: YOURS_ID,
    name: 'Yours',
    iconUrl: yoursIcon,
    order: -1,
    frames: [],
    stickers: list,
    credits: [],
  };
}

/**
 * Turns an image file into a sticker: decoded upright, downscaled and kept as a PNG blob URL, so
 * transparency survives. Throws a PhotoError when the file cannot be opened.
 */
export async function addYourSticker(file: File): Promise<Theme['stickers'][number]> {
  const loaded = await loadPhoto(file);
  const { width, height } = fitWithin(loaded.width, loaded.height, MAX_STICKER_SIDE);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2D canvas');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(loaded.canvas, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not encode the sticker');

  const n = stickers.length + 1;
  const sticker = {
    id: `image-${crypto.randomUUID().slice(0, 8)}`,
    name: `Your image ${n}`,
    src: URL.createObjectURL(blob),
    defaults: DEFAULT_PLACEMENT,
  };
  const key = assetKey(YOURS_ID, sticker.id);
  registerAsset({ key, themeId: YOURS_ID, name: sticker.name, src: sticker.src, kind: 'sticker' });
  stickers = [...stickers, sticker];
  listeners.forEach((l) => l());
  return sticker;
}
