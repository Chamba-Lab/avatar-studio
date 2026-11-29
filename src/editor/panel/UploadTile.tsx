import { useRef, useState } from 'react';
import type { Theme } from '../../themes/types.ts';
import { addYourSticker } from '../../themes/yours.ts';
import { Icon } from '../../ui/Icon.tsx';
import { tileBase } from './styles.ts';

type Props = {
  /** Called with the new sticker once the image is ready, to place it on the avatar. */
  onAdded: (sticker: Theme['stickers'][number]) => void;
};

/**
 * Brings an image from the device in as a sticker (a logo, a cut-out, anything). It is decoded
 * in the browser like the photo and never uploaded anywhere.
 */
export function UploadTile({ onAdded }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setFailed(false);
    try {
      onAdded(await addYourSticker(file));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label={failed ? "Couldn't open that image. Add another" : 'Add your own image'}
        title="Add your own image"
        disabled={busy}
        onClick={() => input.current?.click()}
        className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-[18px] border-2 border-dashed ${tileBase} ${
          failed
            ? 'border-danger/70 text-danger'
            : 'border-white/18 text-muted hover:border-accent/60 hover:text-accent'
        } disabled:opacity-60`}
      >
        <Icon name={failed ? 'close' : 'plus'} size={22} className={busy ? 'animate-pulse' : ''} />
        <span className="text-[10px] leading-none font-semibold">
          {busy ? 'Adding' : failed ? 'Try another' : 'Image'}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </>
  );
}
