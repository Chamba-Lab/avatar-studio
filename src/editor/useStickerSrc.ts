import { useEffect, useState } from 'react';
import { assets } from '../themes/catalog.ts';
import { levelColor, meterSvg, snapLevel } from '../themes/meter.ts';
import { tintSvg } from '../themes/tint.ts';

const svgText = new Map<string, Promise<string>>();
const drawn = new Map<string, string>();

/** The SVG source of a sticker file, fetched once. It is one of the app's own static files. */
function loadSvg(src: string): Promise<string> {
  let text = svgText.get(src);
  if (!text) {
    text = fetch(src).then((r) => r.text());
    svgText.set(src, text);
  }
  return text;
}

/**
 * The image URL to draw for a sticker: its own file, or for a recoloured or bar sticker an edited
 * copy of the SVG as a data URL. A bar's fill follows its level, and its colour can follow the level
 * too unless the person picked one. Until the edited copy is ready, the original is shown.
 */
export function useStickerSrc(
  ref: string,
  tint: string | undefined,
  level: number | undefined,
): string | undefined {
  const info = assets.get(ref);
  const meter = info?.meter;
  const fill = meter ? snapLevel(level ?? meter.default) : null;
  const color = tint ?? (meter && fill !== null ? levelColor(meter, fill) : null) ?? undefined;
  const recolour = info?.tint && color ? color : undefined;
  const key = recolour || fill !== null ? `${ref}|${recolour ?? ''}|${fill ?? ''}` : null;
  const [, setReady] = useState(0);
  // While a new colour or level is being drawn, keep showing the last drawn version, not the
  // original file: otherwise dragging the level slider flashes a full bar between steps.
  const [shown, setShown] = useState<{ ref: string; src: string } | null>(null);

  useEffect(() => {
    if (!key || !info || drawn.has(key)) return;
    let cancelled = false;
    loadSvg(info.src)
      .then((text) => {
        let out = text;
        if (recolour && info.tint) out = tintSvg(out, info.tint.colors, recolour);
        if (fill !== null) out = meterSvg(out, fill);
        drawn.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(out)}`);
        if (!cancelled) setReady((n) => n + 1);
      })
      .catch(() => console.warn(`Could not draw sticker: ${ref}`));
    return () => {
      cancelled = true;
    };
  }, [key, info, recolour, fill, ref]);

  const ready = key ? drawn.get(key) : info?.src;
  if (ready && (shown?.src !== ready || shown.ref !== ref)) setShown({ ref, src: ready });
  return ready ?? (shown?.ref === ref ? shown.src : undefined) ?? info?.src;
}
