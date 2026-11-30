import type { StickerMeter } from './types.ts';

/** Bars move in steps of 5%, which is fine enough to read and keeps the cache of drawn bars small. */
export const LEVEL_STEP = 0.05;

// Either quote style: Vite inlines small SVGs as data URLs and rewrites their quotes to single ones.
const METER_RECT = /(<rect\b[^>]*\bid=["']meter["'][^>]*?\swidth=)(["'])([\d.]+)\2/;

export const snapLevel = (level: number) =>
  Math.round(Math.min(1, Math.max(0, level)) / LEVEL_STEP) * LEVEL_STEP;

/** True when the SVG text has the `<rect id="meter">` a bar sticker needs. */
export const hasMeterRect = (svg: string) => METER_RECT.test(svg);

/** The SVG with its meter rect shortened to `level` (0–1) of its full width. */
export function meterSvg(svg: string, level: number): string {
  return svg.replace(METER_RECT, (_, start: string, quote: string, width: string) => {
    const full = Number(width);
    return `${start}${quote}${+(full * snapLevel(level)).toFixed(2)}${quote}`;
  });
}

/** The colour a bar takes at `level`, from its `levels` rules, or null to keep its own colour. */
export function levelColor(meter: StickerMeter, level: number): string | null {
  const rule = [...(meter.levels ?? [])]
    .sort((a, b) => a.upTo - b.upTo)
    .find((r) => snapLevel(level) <= r.upTo);
  return rule?.color ?? null;
}
