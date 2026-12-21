import { useEffect, useRef, useState } from 'react';
import { tileToDataUri } from '../engine/export';
import { getDefaultOptions } from '../engine/utils';
import { loadCraft } from '../shared/craftCatalog';

interface PatternThumbnailProps {
  id: string;
  className: string;
  scale?: number;
  eager?: boolean;
}

type Thumbnail = { backgroundImage: string; backgroundSize: string; backgroundColor: string };
const thumbnailCache = new Map<string, Thumbnail>();

export function PatternThumbnail({ id, className, scale = 0.7, eager = false }: PatternThumbnailProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [thumbnail, setThumbnail] = useState<Thumbnail>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const key = `${id}:${scale}`;
    const cached = thumbnailCache.get(key);
    if (cached) { setThumbnail(cached); setFailed(false); return () => { active = false; }; }
    setThumbnail(undefined);
    setFailed(false);
    const load = async () => {
      try {
        const style = await loadCraft(id);
        if (!active) return;
        const palette = style.lockedPalettes?.[0] ?? style.presets[0];
        const { tile, size } = style.render(getDefaultOptions(style), palette);
        const result = {
          backgroundImage: `url("${tileToDataUri(tile, size)}")`,
          backgroundSize: `${Math.round(size * scale)}px`,
          backgroundColor: palette.ground,
        };
        thumbnailCache.set(key, result);
        setThumbnail(result);
      } catch {
        if (active) setFailed(true);
      }
    };

    let observer: IntersectionObserver | undefined;
    if (eager || !ref.current || typeof IntersectionObserver === 'undefined') {
      void load();
    } else {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        void load();
      }, { rootMargin: '80px' });
      observer.observe(ref.current);
    }

    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [id, eager, scale]);

  return (
    <span ref={ref} className={`${className} pattern-thumbnail`} style={thumbnail} aria-hidden="true">
      {failed && <span className="pattern-thumbnail__error">Preview unavailable</span>}
    </span>
  );
}
