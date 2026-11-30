import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  PATTERN_STYLES,
  PNG_PRESETS,
  downloadPng,
  downloadSvg,
  getDefaultOptions,
  getStyleById,
  tileToCss,
  tileToDataUri,
  tileToJsSnippet,
  tileToPatternSvg,
  tileToReactSnippet,
  tileToVueSnippet,
  type Palette,
  type PngSizePreset,
  type StyleOptions,
} from '../engine';
import { CraftCard } from './CraftCard';

type PreviewMode = 'tile' | 'wallpaper' | 'hero' | 'cloth';
type CodeTab = 'css' | 'react' | 'vue' | 'js';

const SAVED_PALETTES_KEY = 'taana-baana-saved-palettes';

function loadSavedPalettes(): Palette[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PALETTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedPalettes(palettes: Palette[]): boolean {
  try {
    window.localStorage.setItem(SAVED_PALETTES_KEY, JSON.stringify(palettes));
    return true;
  } catch {
    return false;
  }
}

interface StudioLayoutProps {
  initialStyleId?: string;
}

export function StudioLayout({ initialStyleId = 'bandhani' }: StudioLayoutProps) {
  const [styleId, setStyleId] = useState<string>(initialStyleId);
  const style = useMemo(() => getStyleById(styleId), [styleId]);

  const [options, setOptions] = useState<StyleOptions>(() =>
    getDefaultOptions(style),
  );
  const [palette, setPalette] = useState<Palette>(
    () => style.lockedPalettes?.[0] ?? style.presets[0],
  );
  const [savedPalettes, setSavedPalettes] = useState<Palette[]>(() =>
    loadSavedPalettes(),
  );
  const [previewMode, setPreviewMode] = useState<PreviewMode>('tile');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [codeTab, setCodeTab] = useState<CodeTab>('css');
  const [pngPreset, setPngPreset] = useState<PngSizePreset>('square');
  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const [craftMenuOpen, setCraftMenuOpen] = useState(false);
  const pngMenuRef = useRef<HTMLDivElement>(null);
  const craftMenuRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!pngMenuOpen && !craftMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pngMenuRef.current && !pngMenuRef.current.contains(e.target as Node)) {
        setPngMenuOpen(false);
      }
      if (craftMenuRef.current && !craftMenuRef.current.contains(e.target as Node)) {
        setCraftMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPngMenuOpen(false);
        setCraftMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [pngMenuOpen, craftMenuOpen]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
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

  const handleSurpriseMe = () => {
    const randomStyle =
      PATTERN_STYLES[Math.floor(Math.random() * PATTERN_STYLES.length)];
    const nextOpts: StyleOptions = {};
    for (const ctrl of randomStyle.controls) {
      if (ctrl.type === 'select') {
        const pick =
          ctrl.options[Math.floor(Math.random() * ctrl.options.length)];
        nextOpts[ctrl.key] = pick.value;
      } else if (ctrl.type === 'range') {
        const steps = Math.floor((ctrl.max - ctrl.min) / ctrl.step);
        const rStep = Math.floor(Math.random() * (steps + 1));
        nextOpts[ctrl.key] = Number((ctrl.min + rStep * ctrl.step).toFixed(2));
      } else if (ctrl.type === 'toggle') {
        nextOpts[ctrl.key] = Math.random() > 0.5;
      }
    }
    const pool = randomStyle.lockedPalettes ?? randomStyle.presets;
    const randomPalette = pool[Math.floor(Math.random() * pool.length)];

    setStyleId(randomStyle.id);
    setOptions(nextOpts);
    setPalette(randomPalette);
    if (!randomStyle.supportsClothPreview && previewMode === 'cloth') {
      setPreviewMode('tile');
    }
    showToast(`Surprised with ${randomStyle.name}`);
  };

  const handleSavePalette = () => {
    const exists = savedPalettes.some(
      (p) =>
        p.ground === palette.ground &&
        p.main === palette.main &&
        p.accent === palette.accent,
    );
    if (exists) {
      showToast('Palette already saved');
      return;
    }
    const next = [
      ...savedPalettes,
      { ...palette, name: `Saved ${savedPalettes.length + 1}` },
    ];
    setSavedPalettes(next);
    if (persistSavedPalettes(next)) {
      showToast('Palette saved to browser');
    } else {
      showToast('Could not access localStorage');
    }
  };

  const handleRemoveSavedPalette = (index: number) => {
    const next = savedPalettes.filter((_, i) => i !== index);
    setSavedPalettes(next);
    persistSavedPalettes(next);
  };

  const { tile, size } = useMemo(
    () => style.render(options, palette),
    [style, options, palette],
  );

  const dataUri = useMemo(() => tileToDataUri(tile, size), [tile, size]);

  /** Raw code that gets copied to clipboard — always the full URI. */
  const activeCode = useMemo(() => {
    switch (codeTab) {
      case 'css':
        return tileToCss(tile, size);
      case 'react':
        return tileToReactSnippet(style.id, options, palette);
      case 'vue':
        return tileToVueSnippet(style.id, options, palette);
      case 'js':
        return tileToJsSnippet(style.id, options, palette);
    }
  }, [codeTab, tile, size, style.id, options, palette]);

  /** Display code — CSS tab shows a human-readable truncated URI so the box
   *  isn't a wall of percent-encoded text. Other tabs show the full snippet. */
  const displayCode = useMemo(() => {
    if (codeTab !== 'css') return activeCode;
    // Replace the data URI value with a short ellipsis placeholder
    return activeCode.replace(
      /url\("data:image\/svg\+xml,[^"]+"\)/,
      `url("data:image/svg+xml,…")  /* copy → gets full URI */`,
    );
  }, [codeTab, activeCode]);

  const deferredCode = useDeferredValue(displayCode);

  const availablePalettes = style.lockedPalettes ?? style.presets;
  const palettesLocked = Boolean(style.lockedPalettes);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      showToast(`${codeTab.toUpperCase()} snippet copied to clipboard!`);
    } catch {
      showToast('Copy failed — select the code and copy manually');
    }
  };

  const handleDownloadSvg = () => {
    const fullSvg = tileToPatternSvg(tile, size, size * 4, size * 4);
    downloadSvg(`taana-baana-${style.id}.svg`, fullSvg);
    showToast('Downloaded SVG pattern');
  };

  const handleDownloadPng = async () => {
    const preset = PNG_PRESETS[pngPreset];
    try {
      await downloadPng(
        `taana-baana-${style.id}-${preset.width}x${preset.height}.png`,
        tile,
        size,
        preset.width,
        preset.height,
      );
      showToast(`Downloaded ${preset.width}×${preset.height} PNG`);
    } catch {
      showToast('PNG export failed in this browser');
    }
  };

  const previewBgSize =
    previewMode === 'wallpaper'
      ? `${Math.round(size * 0.65 * zoomScale)}px ${Math.round(size * 0.65 * zoomScale)}px`
      : `${Math.round(size * zoomScale)}px ${Math.round(size * zoomScale)}px`;

  return (
    <div className="studio-grid">
      <aside className="panel" aria-label="Pattern controls">
        <div className="control-group">
          <div className="control-label">
            <span>Craft</span>
            <span className="control-value">
              {PATTERN_STYLES.findIndex((s) => s.id === style.id) + 1} / {PATTERN_STYLES.length}
            </span>
          </div>
          <div className="studio-craft-bar">
            <div className="custom-select custom-select--full" ref={craftMenuRef}>
              <button
                type="button"
                className={`custom-select__trigger custom-select__trigger--craft ${craftMenuOpen ? 'custom-select__trigger--open' : ''}`}
                aria-haspopup="listbox"
                aria-expanded={craftMenuOpen}
                onClick={() => setCraftMenuOpen((prev) => !prev)}
              >
                <span className="studio-craft-bar__name">{style.name}</span>
                <svg
                  className={`custom-select__chevron ${craftMenuOpen ? 'custom-select__chevron--open' : ''}`}
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {craftMenuOpen && (
                <ul className="custom-select__menu custom-select__menu--left custom-select__menu--scroll" role="listbox" aria-label="Select craft style">
                  {PATTERN_STYLES.map((s) => {
                    const active = s.id === style.id;
                    return (
                      <li key={s.id} role="option" aria-selected={active}>
                        <button
                          type="button"
                          className={`custom-select__option ${active ? 'custom-select__option--active' : ''}`}
                          onClick={() => {
                            handleSelectStyle(s.id);
                            setCraftMenuOpen(false);
                          }}
                        >
                          <span>{s.name}</span>
                          {active && (
                            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <button
              type="button"
              className="btn btn--sm studio-nav-arrow"
              aria-label="Previous craft"
              onClick={() => {
                const idx = PATTERN_STYLES.findIndex((s) => s.id === style.id);
                const prev = PATTERN_STYLES[(idx - 1 + PATTERN_STYLES.length) % PATTERN_STYLES.length];
                handleSelectStyle(prev.id);
              }}
            >
              ‹
            </button>
            <button
              type="button"
              className="btn btn--sm studio-nav-arrow"
              aria-label="Next craft"
              onClick={() => {
                const idx = PATTERN_STYLES.findIndex((s) => s.id === style.id);
                const next = PATTERN_STYLES[(idx + 1) % PATTERN_STYLES.length];
                handleSelectStyle(next.id);
              }}
            >
              ›
            </button>
          </div>
        </div>

        {style.controls.map((ctrl) => {
          if (ctrl.type === 'select') {
            return (
              <div className="control-group" key={ctrl.key}>
                <div className="control-label">
                  <span>{ctrl.label}</span>
                </div>
                <div className="pill-group" role="group" aria-label={ctrl.label}>
                  {ctrl.options.map((opt) => {
                    const active = options[ctrl.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`btn btn--sm ${active ? 'btn--active' : ''}`}
                        onClick={() =>
                          setOptions((prev) => ({ ...prev, [ctrl.key]: opt.value }))
                        }
                        aria-pressed={active}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (ctrl.type === 'range') {
            const val = Number(options[ctrl.key] ?? ctrl.defaultValue);
            const inputId = `ctrl-${style.id}-${ctrl.key}`;
            return (
              <div className="control-group" key={ctrl.key}>
                <label className="control-label" htmlFor={inputId}>
                  <span>{ctrl.label}</span>
                  <span className="control-value">
                    {val}
                    {ctrl.unit ?? ''}
                  </span>
                </label>
                <input
                  id={inputId}
                  type="range"
                  className="range-input"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={val}
                  aria-valuetext={`${val}${ctrl.unit ?? ''}`}
                  onChange={(e) =>
                    setOptions((prev) => ({
                      ...prev,
                      [ctrl.key]: Number(e.target.value),
                    }))
                  }
                />
              </div>
            );
          }

          if (ctrl.type === 'toggle') {
            const checked = Boolean(options[ctrl.key] ?? ctrl.defaultValue);
            const toggleId = `ctrl-${style.id}-${ctrl.key}`;
            return (
              <div className="control-group" key={ctrl.key}>
                <label className="toggle-row" htmlFor={toggleId}>
                  <input
                    id={toggleId}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        [ctrl.key]: e.target.checked,
                      }))
                    }
                  />
                  <span>{ctrl.label}</span>
                </label>
              </div>
            );
          }

          return null;
        })}

        <div className="control-group">
          <div className="control-label">
            <span>Color</span>
            <span className="control-value">{palette.name ?? 'Custom'}</span>
          </div>
          <div className="swatch-pill-bar" role="group" aria-label="Palette presets">
            {availablePalettes.map((preset) => {
              const isSelected =
                preset.ground === palette.ground &&
                preset.main === palette.main &&
                preset.accent === palette.accent;
              return (
                <button
                  key={preset.name ?? preset.ground}
                  type="button"
                  className={`swatch-btn ${isSelected ? 'swatch-btn--active' : ''}`}
                  onClick={() => setPalette(preset)}
                  aria-label={`Select palette ${preset.name ?? preset.ground}`}
                  aria-pressed={isSelected}
                  title={preset.name}
                >
                  <span style={{ backgroundColor: preset.ground }} />
                  <span style={{ backgroundColor: preset.main }} />
                </button>
              );
            })}
          </div>

          {palettesLocked ? (
            <p
              style={{
                fontSize: '0.78rem',
                color: 'var(--ink-secondary)',
                marginTop: '0.5rem',
                marginBottom: 0,
              }}
            >
              Palette is limited to indigo, madder red, black, and cream variants
              for {style.name}.
            </p>
          ) : (
            <>
              <div className="color-pickers">
                <label className="color-field">
                  <span>Ground</span>
                  <input
                    type="color"
                    value={palette.ground}
                    onChange={(e) =>
                      setPalette((p) => ({ ...p, name: 'Custom', ground: e.target.value }))
                    }
                  />
                </label>
                <label className="color-field">
                  <span>Main</span>
                  <input
                    type="color"
                    value={palette.main}
                    onChange={(e) =>
                      setPalette((p) => ({ ...p, name: 'Custom', main: e.target.value }))
                    }
                  />
                </label>
                <label className="color-field">
                  <span>Accent</span>
                  <input
                    type="color"
                    value={palette.accent}
                    onChange={(e) =>
                      setPalette((p) => ({ ...p, name: 'Custom', accent: e.target.value }))
                    }
                  />
                </label>
              </div>

              <div style={{ marginTop: '0.65rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={handleSavePalette}
                >
                  Save palette
                </button>
                {savedPalettes.map((sp, idx) => (
                  <span key={`${sp.ground}-${sp.main}-${idx}`} className="saved-swatch-chip">
                    <button
                      type="button"
                      className="swatch-btn"
                      style={{ width: '22px', height: '22px' }}
                      onClick={() => setPalette(sp)}
                      aria-label={`Apply saved palette ${sp.name ?? idx + 1}`}
                    >
                      <span style={{ backgroundColor: sp.ground }} />
                      <span style={{ backgroundColor: sp.main }} />
                    </button>
                    <button
                      type="button"
                      className="saved-swatch-remove"
                      onClick={() => handleRemoveSavedPalette(idx)}
                      aria-label={`Delete saved palette ${sp.name ?? idx + 1}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn--primary"
          style={{ width: '100%' }}
          onClick={handleSurpriseMe}
        >
          Surprise me
        </button>
      </aside>

      <section className="preview-column" aria-label="Pattern preview and export">
        <div className="preview-frame">
          {previewMode === 'cloth' && style.supportsClothPreview ? (
            <div
              className="cloth-preview"
              style={{
                backgroundColor: palette.ground,
                borderColor: palette.extra || '#151515',
              }}
              role="img"
              aria-label="Ajrakh cloth preview with end panels, border band, and central body"
            >
              <div
                className="cloth-preview__end"
                style={{
                  backgroundColor: palette.accent,
                  borderRight: `3px solid ${palette.main}`,
                }}
              />
              <div className="cloth-preview__center">
                <div
                  className="cloth-preview__band"
                  style={{
                    backgroundColor: palette.extra || '#151515',
                    borderBottom: `2px solid ${palette.main}`,
                  }}
                />
                <div
                  className="cloth-preview__body"
                  style={{
                    backgroundImage: `url("${dataUri}")`,
                    backgroundSize: `${Math.round(size * 0.7)}px ${Math.round(size * 0.7)}px`,
                    backgroundRepeat: 'repeat',
                  }}
                />
                <div
                  className="cloth-preview__band"
                  style={{
                    backgroundColor: palette.extra || '#151515',
                    borderTop: `2px solid ${palette.main}`,
                  }}
                />
              </div>
              <div
                className="cloth-preview__end"
                style={{
                  backgroundColor: palette.accent,
                  borderLeft: `3px solid ${palette.main}`,
                }}
              />
            </div>
          ) : (
            <div
              className={`preview-canvas ${previewMode === 'hero' ? 'preview-canvas--hero' : ''}`}
              style={{
                backgroundImage: `url("${dataUri}")`,
                backgroundSize: previewBgSize,
                backgroundRepeat: 'repeat',
              }}
              role="img"
              aria-label={`Seamless ${style.name} pattern preview in ${previewMode} mode`}
            >
              {previewMode === 'hero' && (
                <div className="hero-sample-card">
                  <h3 style={{ marginBottom: '0.4rem' }}>Website hero preview</h3>
                  <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
                    Your seamless tile sits behind content cards, headers, or
                    posters without visible seams.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="preview-meta">
            <p className="craft-disclaimer">
              A simple geometric pattern inspired by {style.name}. Not a handmade
              textile.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
              <div className="pill-group" role="group" aria-label="Preview zoom scale">
                {[0.75, 1, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn--sm ${zoomScale === s ? 'btn--active' : ''}`}
                    style={{ padding: '0.22rem 0.55rem', fontSize: '0.74rem' }}
                    onClick={() => setZoomScale(s)}
                    aria-label={`Scale ${s}x`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
              <div className="pill-group" role="group" aria-label="Preview mode">
                <button
                  type="button"
                  className={`btn btn--sm ${previewMode === 'tile' ? 'btn--active' : ''}`}
                  onClick={() => setPreviewMode('tile')}
                  aria-pressed={previewMode === 'tile'}
                >
                  Tile
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${previewMode === 'wallpaper' ? 'btn--active' : ''}`}
                  onClick={() => setPreviewMode('wallpaper')}
                  aria-pressed={previewMode === 'wallpaper'}
                >
                  Wallpaper
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${previewMode === 'hero' ? 'btn--active' : ''}`}
                  onClick={() => setPreviewMode('hero')}
                  aria-pressed={previewMode === 'hero'}
                >
                  Website hero
                </button>
                {style.supportsClothPreview && (
                  <button
                    type="button"
                    className={`btn btn--sm ${previewMode === 'cloth' ? 'btn--active' : ''}`}
                    onClick={() => setPreviewMode('cloth')}
                    aria-pressed={previewMode === 'cloth'}
                  >
                    Cloth
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <section className="usage-card" aria-label="Usage and exports">
          <div className="usage-header">
            <h2 className="usage-title">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: '0.3em' }}>
                <path d="M5 4L2 8l3 4M11 4l3 4-3 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Usage
            </h2>
            <div className="usage-downloads">
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleDownloadSvg}
                title="Download repeating SVG"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2v9M5 8l3 3 3-3M2 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                SVG
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleDownloadPng}
                title="Download PNG at selected size"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2v9M5 8l3 3 3-3M2 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                PNG
              </button>
              <div className="custom-select" ref={pngMenuRef}>
                <button
                  type="button"
                  id="png-size-select"
                  className={`custom-select__trigger ${pngMenuOpen ? 'custom-select__trigger--open' : ''}`}
                  aria-haspopup="listbox"
                  aria-expanded={pngMenuOpen}
                  aria-label="PNG export size"
                  onClick={() => setPngMenuOpen((prev) => !prev)}
                >
                  <span>{PNG_PRESETS[pngPreset].label}</span>
                  <svg
                    className={`custom-select__chevron ${pngMenuOpen ? 'custom-select__chevron--open' : ''}`}
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {pngMenuOpen && (
                  <ul className="custom-select__menu" role="listbox" aria-label="PNG export size options">
                    {Object.entries(PNG_PRESETS).map(([key, val]) => {
                      const selected = pngPreset === key;
                      return (
                        <li key={key} role="option" aria-selected={selected}>
                          <button
                            type="button"
                            className={`custom-select__option ${selected ? 'custom-select__option--active' : ''}`}
                            onClick={() => {
                              setPngPreset(key as PngSizePreset);
                              setPngMenuOpen(false);
                            }}
                          >
                            <span>{val.label}</span>
                            {selected && (
                              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="usage-code-shell">
            <div className="usage-tabs-bar">
              <div className="pill-group" role="tablist" aria-label="Code framework">
                {(
                  [
                    ['css', 'CSS'],
                    ['react', 'React'],
                    ['vue', 'Vue'],
                    ['js', 'JavaScript'],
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
              <button
                type="button"
                className={`btn btn--copy btn--sm ${copied ? 'btn--copied' : ''}`}
                onClick={handleCopyCode}
                title="Copy code to clipboard"
              >
                {copied ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M11 5V3a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="code-preview">
              <code>{deferredCode}</code>
            </pre>
          </div>
        </section>

        <CraftCard craft={style.craft} />
      </section>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default StudioLayout;
