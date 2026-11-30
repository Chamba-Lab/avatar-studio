import { describe, expect, it } from 'vitest';
import { hasMeterRect, levelColor, meterSvg, snapLevel } from './meter.ts';

const bar =
  '<svg width="240" height="60"><clipPath id="m"><rect id="meter" x="58" y="0" width="168" height="60"/></clipPath><rect x="58" width="40"/></svg>';

describe('meterSvg', () => {
  it('shortens only the meter rect to the level', () => {
    const out = meterSvg(bar, 0.5);
    expect(out).toContain('id="meter" x="58" y="0" width="84"');
    expect(out).toContain('<rect x="58" width="40"/>');
  });
  it('clamps and snaps the level', () => {
    expect(meterSvg(bar, 2)).toContain('width="168" height="60"');
    expect(meterSvg(bar, -1)).toContain('id="meter" x="58" y="0" width="0"');
    expect(snapLevel(0.62)).toBeCloseTo(0.6);
  });
  it('handles the single quotes of an SVG that Vite inlined', () => {
    const inlined = bar.replaceAll('"', "'");
    expect(meterSvg(inlined, 0.25)).toContain("id='meter' x='58' y='0' width='42'");
    expect(hasMeterRect(inlined)).toBe(true);
  });
  it('finds the meter rect', () => {
    expect(hasMeterRect(bar)).toBe(true);
    expect(hasMeterRect('<svg><rect width="3"/></svg>')).toBe(false);
  });
});

describe('levelColor', () => {
  const meter = {
    default: 0.8,
    levels: [
      { upTo: 0.5, color: '#F9A825' },
      { upTo: 0.25, color: '#E53935' },
    ],
  };
  it('picks the lowest rule the level fits under', () => {
    expect(levelColor(meter, 0.2)).toBe('#E53935');
    expect(levelColor(meter, 0.25)).toBe('#E53935');
    expect(levelColor(meter, 0.4)).toBe('#F9A825');
    expect(levelColor(meter, 0.9)).toBeNull();
  });
  it('keeps the colour when there are no rules', () => {
    expect(levelColor({ default: 1 }, 0.1)).toBeNull();
  });
});
