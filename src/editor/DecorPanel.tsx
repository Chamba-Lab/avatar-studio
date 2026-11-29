import { useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../ui/media.ts';
import { themes } from '../themes/catalog.ts';
import type { Theme } from '../themes/types.ts';
import { useYourStickers, yoursTheme, YOURS_ID } from '../themes/yours.ts';
import { FrameTab, NoFrameTile } from './panel/FrameTab.tsx';
import { PhotoTab } from './panel/PhotoTab.tsx';
import { StickerTab } from './panel/StickerTab.tsx';
import { UploadTile } from './panel/UploadTile.tsx';
import { tileBase } from './panel/styles.ts';
import type { Background, PhotoTransform } from './scene.ts';

export type Tab = 'photo' | 'frame' | 'stickers';

type Props = {
  tab: Tab;
  onTab: (tab: Tab) => void;
  frame: string | null;
  photo: PhotoTransform;
  background: Background;
  onBackground: (background: Background) => void;
  photoPreview: string;
  onFrame: (key: string | null) => void;
  /** How many copies of each sticker (by asset key) are on the avatar. */
  stickerUsage: Map<string, number>;
  /** Asset key of the sticker selected on the canvas, if any. */
  selectedRef: string | null;
  onSticker: (themeId: string, sticker: Theme['stickers'][number]) => void;
  onPhotoScale: (scale: number) => void;
  onRotatePhoto: () => void;
  onResetPhoto: () => void;
  onReplacePhoto: () => void;
};

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'photo', label: 'Photo' },
  { id: 'frame', label: 'Frame' },
  { id: 'stickers', label: 'Stickers' },
];

/** How long a jump from the theme rail owns the scroll before scrolling updates the rail again. */
const JUMP_MS = 700;

/**
 * The editor's side panel (bottom sheet on a phone): section tabs, then for frames and stickers a
 * rail of theme icons over one continuous list with a section per theme, like an emoji picker.
 * The rail jumps to a section and follows the scroll, so every theme stays one tap away.
 */
export function DecorPanel(props: Props) {
  const { tab, onTab } = props;
  const yours = useYourStickers();
  const sections =
    tab === 'frame'
      ? themes.filter((t) => t.frames.length > 0)
      : tab === 'stickers'
        ? [yoursTheme(yours), ...themes]
        : [];
  // Kept across tabs, so going from Stickers to Frame stays on the same theme.
  const [activeId, setActiveId] = useState(themes[0]?.id);
  const active = sections.find((t) => t.id === activeId)?.id ?? sections[0]?.id;

  const tabIndex = TABS.findIndex((t) => t.id === tab);
  const tabButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const body = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const jumpingUntil = useRef(0);

  const sectionEl = (id: string) =>
    body.current?.querySelector<HTMLElement>(`[data-section="${id}"]`) ?? null;

  /** Arrow keys, Home and End move between tabs, as in the ARIA tabs pattern. */
  const onTabKey = (e: React.KeyboardEvent) => {
    const last = TABS.length - 1;
    const next =
      e.key === 'ArrowRight'
        ? (tabIndex + 1) % TABS.length
        : e.key === 'ArrowLeft'
          ? (tabIndex - 1 + TABS.length) % TABS.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    onTab(TABS[next].id);
    tabButtons.current[next]?.focus();
  };

  const jumpTo = (id: string) => {
    setActiveId(id);
    const el = sectionEl(id);
    if (!body.current || !el) return;
    jumpingUntil.current = performance.now() + JUMP_MS;
    body.current.scrollTo({
      top: el.offsetTop,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  /** The rail follows the list: the active theme is the last section whose top has been reached. */
  const onBodyScroll = () => {
    const el = body.current;
    if (!el || performance.now() < jumpingUntil.current) return;
    let current: string | undefined = sections[0]?.id;
    for (const t of sections) {
      const top = sectionEl(t.id)?.offsetTop ?? Infinity;
      if (top <= el.scrollTop + 12) current = t.id;
    }
    if (current && current !== active) setActiveId(current);
  };

  // Each tab opens on the theme that was active, without animating there.
  useLayoutEffect(() => {
    const el = active && active !== sections[0]?.id ? sectionEl(active) : null;
    if (body.current) body.current.scrollTop = el?.offsetTop ?? 0;
    // Only when the tab changes; scrolling and jumps handle the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // With more themes than fit, the rail scrolls sideways: its edges fade where there is more.
  const [railFade, setRailFade] = useState({ start: false, end: false });
  const measureRail = () => {
    const el = rail.current;
    if (!el) return;
    const start = el.scrollLeft > 2;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setRailFade((f) => (f.start === start && f.end === end ? f : { start, end }));
  };
  useLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    measureRail();
    const ro = new ResizeObserver(measureRail);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sections.length]);
  const fade = 28;
  const railMask =
    railFade.start || railFade.end
      ? `linear-gradient(to right, ${railFade.start ? `transparent, #000 ${fade}px` : '#000'}, ${
          railFade.end ? `#000 calc(100% - ${fade}px), transparent` : '#000'
        })`
      : undefined;

  // Keep the active icon visible when the rail itself has to scroll.
  useLayoutEffect(() => {
    rail.current
      ?.querySelector<HTMLElement>('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  return (
    // Only the tab body scrolls, so the tabs and themes stay in reach on a short phone panel.
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div
        role="tablist"
        aria-label="Editor sections"
        onKeyDown={onTabKey}
        className="relative grid shrink-0 grid-cols-3 rounded-2xl bg-ink p-1"
      >
        <div
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-xl bg-raised shadow-[0_4px_12px_rgb(0_0_0/0.35)] transition-transform duration-300 ease-out-expo"
          style={{ transform: `translateX(${tabIndex * 100}%)` }}
        />
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabButtons.current[i] = el;
            }}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls="decor-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => onTab(t.id)}
            className={`relative h-11 text-sm font-semibold transition-colors ${tab === t.id ? 'text-text' : 'text-muted'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {sections.length > 0 && (
        <div
          ref={rail}
          role="group"
          aria-label="Jump to theme"
          onScroll={measureRail}
          style={{ maskImage: railMask, WebkitMaskImage: railMask }}
          className="-mx-1 flex shrink-0 gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sections.map((t) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                type="button"
                aria-label={t.name}
                aria-current={on}
                title={t.name}
                onClick={() => jumpTo(t.id)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border ${tileBase} ${
                  on
                    ? 'border-accent/70 bg-accent/14 text-accent'
                    : 'border-transparent text-muted hover:bg-white/6'
                }`}
              >
                <img
                  src={t.iconUrl}
                  alt=""
                  className={`h-[26px] w-[26px] transition-[opacity,filter] duration-200 ${on ? '' : 'opacity-80 saturate-[0.8]'}`}
                />
              </button>
            );
          })}
        </div>
      )}

      <div
        // Remounted per tab so each one starts at its own scroll position.
        key={tab}
        ref={body}
        id="decor-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        onScroll={onBodyScroll}
        className="relative -mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1"
      >
        {tab === 'frame' && (
          <div className="pb-3">
            <NoFrameTile active={props.frame === null} onFrame={props.onFrame} />
          </div>
        )}
        {sections.map((t) => (
          <section
            key={t.id}
            data-section={t.id}
            aria-label={t.name} // The last section is at least as tall as the list, so every theme can scroll to the top.
            className="pb-4 last:min-h-full"
          >
            <h3 className="sticky top-0 z-10 flex items-baseline justify-between bg-surface pt-0.5 pb-2 font-display text-[13px] font-bold tracking-tight text-muted">
              {t.name}
              {t.id === YOURS_ID && (
                <span className="font-sans text-[11px] font-medium text-muted/80">
                  Stays on your device
                </span>
              )}
            </h3>
            {tab === 'stickers' ? (
              <StickerTab
                theme={t}
                usage={props.stickerUsage}
                selectedRef={props.selectedRef}
                onSticker={props.onSticker}
                leading={
                  t.id === YOURS_ID ? (
                    <UploadTile onAdded={(s) => props.onSticker(YOURS_ID, s)} />
                  ) : null
                }
              />
            ) : (
              <FrameTab
                theme={t}
                frame={props.frame}
                photoPreview={props.photoPreview}
                onFrame={props.onFrame}
              />
            )}
          </section>
        ))}
        {tab === 'photo' && <PhotoTab {...props} />}
      </div>
    </div>
  );
}
