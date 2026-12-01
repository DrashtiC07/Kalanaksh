import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  PATTERN_STYLES,
  PNG_PRESETS,
  downloadPng,
  downloadSvg,
  genSnippet,
  getDefaultOptions,
  getStyleById,
  tileToDataUri,
  tileToPatternSvg,
  type Palette,
  type PngSizePreset,
  type SnippetTab,
  type StyleOptions,
} from '../engine';
import { CraftCard } from './CraftCard';

type PreviewMode = 'tile' | 'wallpaper' | 'hero' | 'cloth';
type CodeTab = Exclude<SnippetTab, 'css'>;

const FAVS_KEY = 'taana-baana-favorites';

function loadFavs(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface StudioLayoutProps {
  initialStyleId?: string;
  onClose?: () => void;
}

export function StudioLayout({ initialStyleId = 'bandhani', onClose }: StudioLayoutProps) {
  const [styleId, setStyleId] = useState<string>(initialStyleId);
  const style = useMemo(() => getStyleById(styleId), [styleId]);

  const [options, setOptions] = useState<StyleOptions>(() => getDefaultOptions(style));
  const [palette, setPalette] = useState<Palette>(() => style.lockedPalettes?.[0] ?? style.presets[0]);
  const [favs, setFavs] = useState<string[]>(() => loadFavs());
  const [previewMode, setPreviewMode] = useState<PreviewMode>('tile');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [codeTab, setCodeTab] = useState<CodeTab>('react');
  const [pngPreset, setPngPreset] = useState<PngSizePreset>('1x');
  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const pngMenuRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2200);
  };

  const handleSelectStyle = (nextId: string) => {
    const next = getStyleById(nextId);
    setStyleId(next.id);
    setOptions(getDefaultOptions(next));
    setPalette(next.lockedPalettes?.[0] ?? next.presets[0]);
    if (!next.supportsClothPreview && previewMode === 'cloth') {
      setPreviewMode('tile');
    }
  };

  const stepStyle = (dir: -1 | 1) => {
    const idx = PATTERN_STYLES.findIndex((s) => s.id === style.id);
    const next = PATTERN_STYLES[(idx + dir + PATTERN_STYLES.length) % PATTERN_STYLES.length];
    handleSelectStyle(next.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') stepStyle(-1);
      else if (e.key === 'ArrowRight') stepStyle(1);
      else if (e.key === 'Escape') {
        if (pngMenuOpen) setPngMenuOpen(false);
        else onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!pngMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (pngMenuRef.current && !pngMenuRef.current.contains(e.target as Node)) {
        setPngMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [pngMenuOpen]);

  const toggleFav = () => {
    const next = favs.includes(style.id) ? favs.filter((id) => id !== style.id) : [...favs, style.id];
    setFavs(next);
    try {
      window.localStorage.setItem(FAVS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSurpriseMe = () => {
    const randomStyle = PATTERN_STYLES[Math.floor(Math.random() * PATTERN_STYLES.length)];
    const nextOpts: StyleOptions = {};
    for (const ctrl of randomStyle.controls) {
      if (ctrl.type === 'select') {
        nextOpts[ctrl.key] = ctrl.options[Math.floor(Math.random() * ctrl.options.length)].value;
      } else if (ctrl.type === 'range') {
        const steps = Math.floor((ctrl.max - ctrl.min) / ctrl.step);
        nextOpts[ctrl.key] = Number((ctrl.min + Math.floor(Math.random() * (steps + 1)) * ctrl.step).toFixed(2));
      } else if (ctrl.type === 'toggle') {
        nextOpts[ctrl.key] = Math.random() > 0.5;
      }
    }
    const pool = randomStyle.lockedPalettes ?? randomStyle.presets;
    setStyleId(randomStyle.id);
    setOptions(nextOpts);
    setPalette(pool[Math.floor(Math.random() * pool.length)]);
    showToast(randomStyle.name);
  };

  const { tile, size } = useMemo(() => style.render(options, palette), [style, options, palette]);
  const dataUri = useMemo(() => tileToDataUri(tile, size), [tile, size]);
  const defaults = useMemo(() => getDefaultOptions(style), [style]);
  const activeCode = useMemo(
    () => genSnippet(codeTab, style.id, tile, size, options, palette, defaults),
    [codeTab, style.id, tile, size, options, palette, defaults],
  );
  const deferredCode = useDeferredValue(activeCode);

  const availablePalettes = style.lockedPalettes ?? style.presets;
  const isFav = favs.includes(style.id);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      showToast('Copied');
    } catch {
      showToast('Copy failed');
    }
  };

  const handleDownloadSvg = () => {
    downloadSvg(`taana-baana-${style.id}.svg`, tileToPatternSvg(tile, size, size * 4, size * 4));
    showToast('SVG');
  };

  const handleDownloadPng = async () => {
    const preset = PNG_PRESETS[pngPreset];
    try {
      await downloadPng(`taana-baana-${style.id}-${preset.width}x${preset.height}.png`, tile, size, preset.width, preset.height);
      showToast(`${preset.width}×${preset.height}`);
    } catch {
      showToast('Export failed');
    }
  };

  const previewBgSize =
    previewMode === 'wallpaper'
      ? `${Math.round(size * 0.65 * zoomScale)}px ${Math.round(size * 0.65 * zoomScale)}px`
      : `${Math.round(size * zoomScale)}px ${Math.round(size * zoomScale)}px`;

  return (
    <div className="studio-card">
      {/* Trazo-style Header */}
      <header className="studio-card__header">
        <div className="studio-card__title-group">
          {onClose && (
            <button type="button" className="studio-icon-btn" onClick={onClose} aria-label="Back">
              ←
            </button>
          )}
          <button type="button" className="studio-icon-btn" onClick={() => stepStyle(-1)} aria-label="Previous">
            ‹
          </button>
          <h1 className="studio-card__title">{style.name}</h1>
          <button type="button" className="studio-icon-btn" onClick={() => stepStyle(1)} aria-label="Next">
            ›
          </button>
        </div>

        <div className="studio-card__actions">
          <button
            type="button"
            className={`studio-icon-btn ${isFav ? 'studio-icon-btn--active' : ''}`}
            onClick={toggleFav}
            aria-label="Favorite"
            aria-pressed={isFav}
          >
            {isFav ? '★' : '☆'}
          </button>
          <button type="button" className="studio-icon-btn" onClick={handleSurpriseMe} aria-label="Random">
            🎲
          </button>
          {onClose && (
            <button type="button" className="studio-icon-btn" onClick={onClose} aria-label="Close">
              ×
            </button>
          )}
        </div>
      </header>

      {/* Dark Dotted Preview Canvas */}
      <div className="studio-card__preview-wrap">
        <div
          className="studio-card__preview"
          style={{
            backgroundImage: `url("${dataUri}")`,
            backgroundSize: previewBgSize,
            backgroundRepeat: 'repeat',
          }}
          role="img"
          aria-label={`${style.name} preview`}
        >
          <div className="studio-card__zoom">
            {[1, 1.5].map((z) => (
              <button
                key={z}
                type="button"
                className={`btn btn--sm ${zoomScale === z ? 'btn--active' : ''}`}
                onClick={() => setZoomScale(z)}
              >
                {z}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="studio-card__controls">
        {style.controls.slice(0, 2).map((ctrl) => {
          if (ctrl.type === 'range') {
            const val = Number(options[ctrl.key] ?? ctrl.defaultValue);
            return (
              <div className="studio-ctrl-row" key={ctrl.key}>
                <span className="studio-ctrl-row__label">{ctrl.label}</span>
                <input
                  type="range"
                  className="range-input"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={val}
                  onChange={(e) => setOptions((p) => ({ ...p, [ctrl.key]: Number(e.target.value) }))}
                />
                <span className="control-value">{val}{ctrl.unit ?? ''}</span>
              </div>
            );
          }
          if (ctrl.type === 'select') {
            return (
              <div className="studio-ctrl-row" key={ctrl.key}>
                <span className="studio-ctrl-row__label">{ctrl.label}</span>
                <div className="pill-group">
                  {ctrl.options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`btn btn--sm ${options[ctrl.key] === opt.value ? 'btn--active' : ''}`}
                      onClick={() => setOptions((p) => ({ ...p, [ctrl.key]: opt.value }))}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <span />
              </div>
            );
          }
          if (ctrl.type === 'toggle') {
            const checked = Boolean(options[ctrl.key] ?? ctrl.defaultValue);
            return (
              <div className="studio-ctrl-row" key={ctrl.key}>
                <span className="studio-ctrl-row__label">{ctrl.label}</span>
                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setOptions((p) => ({ ...p, [ctrl.key]: e.target.checked }))}
                  />
                  <span>{checked ? 'On' : 'Off'}</span>
                </label>
                <span />
              </div>
            );
          }
          return null;
        })}

        <div className="studio-ctrl-row">
          <span className="studio-ctrl-row__label">Palette</span>
          <div className="swatch-pill-bar">
            {availablePalettes.map((preset) => {
              const active = preset.ground === palette.ground && preset.main === palette.main;
              return (
                <button
                  key={preset.name ?? preset.ground}
                  type="button"
                  className={`swatch-btn ${active ? 'swatch-btn--active' : ''}`}
                  onClick={() => setPalette(preset)}
                  title={preset.name}
                >
                  <span style={{ backgroundColor: preset.ground }} />
                  <span style={{ backgroundColor: preset.main }} />
                </button>
              );
            })}
          </div>
          <span className="control-value">{palette.name ?? 'Custom'}</span>
        </div>
      </div>

      {/* Usage Card */}
      <section className="usage-card" aria-label="Usage">
        <div className="usage-header">
          <h2 className="usage-title">&lt;&gt; Usage</h2>
          <div className="usage-downloads">
            <button type="button" className="btn btn--sm" onClick={handleDownloadSvg}>SVG</button>
            <button type="button" className="btn btn--sm" onClick={handleDownloadPng}>PNG</button>
            <div className="custom-select" ref={pngMenuRef}>
              <button
                type="button"
                className="custom-select__trigger"
                onClick={() => setPngMenuOpen((v) => !v)}
              >
                <span>{PNG_PRESETS[pngPreset].label}</span>
              </button>
              {pngMenuOpen && (
                <ul className="custom-select__menu" role="listbox">
                  {Object.entries(PNG_PRESETS).map(([key, val]) => (
                    <li key={key}>
                      <button
                        type="button"
                        className={`custom-select__option ${pngPreset === key ? 'custom-select__option--active' : ''}`}
                        onClick={() => {
                          setPngPreset(key as PngSizePreset);
                          setPngMenuOpen(false);
                        }}
                      >
                        {val.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="usage-code-shell">
          <div className="usage-tabs-bar">
            <div className="pill-group" role="tablist">
              {(
                [
                  ['react', 'React'],
                  ['vue', 'Vue'],
                  ['svelte', 'Svelte'],
                  ['js', 'JS'],
                ] as [CodeTab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={codeTab === id}
                  className={`usage-tab ${codeTab === id ? 'usage-tab--active' : ''}`}
                  onClick={() => setCodeTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="btn btn--copy btn--sm" onClick={handleCopyCode}>
              {copied ? '✓' : 'Copy'}
            </button>
          </div>
          <pre className="code-preview">
            <code>{deferredCode}</code>
          </pre>
        </div>
      </section>

      <CraftCard craft={style.craft} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default StudioLayout;
