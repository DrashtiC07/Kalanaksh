import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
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

function groupRegion(region: string): string {
  const r = region.toLowerCase();
  if (r.includes('kutch')) return 'Kutch';
  if (
    r.includes('saurashtra') ||
    r.includes('surendranagar') ||
    r.includes('bhavnagar') ||
    r.includes('junagadh')
  )
    return 'Saurashtra';
  if (r.includes('patan')) return 'North Gujarat';
  return 'Central & South';
}

interface StudioLayoutProps {
  initialStyleId?: string;
}

export function StudioLayout({ initialStyleId = 'bandhani' }: StudioLayoutProps) {
  const [styleId, setStyleId] = useState<string>(initialStyleId);
  const style = useMemo(() => getStyleById(styleId), [styleId]);

  const [options, setOptions] = useState<StyleOptions>(() => getDefaultOptions(style));
  const [palette, setPalette] = useState<Palette>(
    () => style.lockedPalettes?.[0] ?? style.presets[0],
  );
  const [isDragging, setIsDragging] = useState(false);

  // 120ms debounced state for heavy SVG regeneration
  const [renderOptions, setRenderOptions] = useState<StyleOptions>(options);
  const [renderPalette, setRenderPalette] = useState<Palette>(palette);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setRenderOptions(options);
      setRenderPalette(palette);
    }, 120);
    return () => window.clearTimeout(t);
  }, [options, palette]);

  const [savedPalettes, setSavedPalettes] = useState<Palette[]>(() => loadSavedPalettes());
  const [previewMode, setPreviewMode] = useState<PreviewMode>('tile');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [codeTab, setCodeTab] = useState<CodeTab>('css');
  const [usageOpen, setUsageOpen] = useState(false);
  const [pngPreset, setPngPreset] = useState<PngSizePreset>('square');
  const [pngMenuOpen, setPngMenuOpen] = useState(false);
  const pngMenuRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Precompute 48px mini craft swatches once
  const groupedStyles = useMemo(() => {
    const groups = new Map<string, Array<{ id: string; name: string; bg: string; size: number }>>();
    for (const s of PATTERN_STYLES) {
      const grp = groupRegion(s.craft.region);
      const t = s.render(getDefaultOptions(s), s.presets[0]);
      const entry = {
        id: s.id,
        name: s.name,
        bg: `url("${tileToDataUri(t.tile, t.size)}")`,
        size: Math.round(t.size * 0.45),
      };
      const arr = groups.get(grp) ?? [];
      arr.push(entry);
      groups.set(grp, arr);
    }
    return Array.from(groups.entries());
  }, []);

  useEffect(() => {
    if (!pngMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pngMenuRef.current && !pngMenuRef.current.contains(e.target as Node)) {
        setPngMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPngMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [pngMenuOpen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  }, []);

  const handleSelectStyle = useCallback(
    (nextId: string) => {
      const next = getStyleById(nextId);
      const nextOpts = getDefaultOptions(next);
      const nextPal = next.lockedPalettes?.[0] ?? next.presets[0];
      setStyleId(next.id);
      setOptions(nextOpts);
      setPalette(nextPal);
      setRenderOptions(nextOpts);
      setRenderPalette(nextPal);
      if (!next.supportsClothPreview && previewMode === 'cloth') {
        setPreviewMode('tile');
      }
    },
    [previewMode],
  );

  const handleSurpriseMe = useCallback(() => {
    const randomStyle =
      PATTERN_STYLES[Math.floor(Math.random() * PATTERN_STYLES.length)];
    const nextOpts: StyleOptions = {};
    for (const ctrl of randomStyle.controls) {
      if (ctrl.type === 'select') {
        const pick = ctrl.options[Math.floor(Math.random() * ctrl.options.length)];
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
    setRenderOptions(nextOpts);
    setRenderPalette(randomPalette);
    if (!randomStyle.supportsClothPreview && previewMode === 'cloth') {
      setPreviewMode('tile');
    }
    showToast(`Surprised with ${randomStyle.name}`);
  }, [previewMode, showToast]);

  const handleSavePalette = useCallback(() => {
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
    if (persistSavedPalettes(next)) showToast('Palette saved to browser');
    else showToast('Could not access localStorage');
  }, [palette, savedPalettes, showToast]);

  const handleRemoveSavedPalette = useCallback(
    (index: number) => {
      const next = savedPalettes.filter((_, i) => i !== index);
      setSavedPalettes(next);
      persistSavedPalettes(next);
    },
    [savedPalettes],
  );

  const { tile, size } = useMemo(
    () => style.render(renderOptions, renderPalette),
    [style, renderOptions, renderPalette],
  );

  const dataUri = useMemo(() => tileToDataUri(tile, size), [tile, size]);

  const activeCode = useMemo(() => {
    switch (codeTab) {
      case 'css':
        return tileToCss(tile, size);
      case 'react':
        return tileToReactSnippet(style.id, renderOptions, renderPalette);
      case 'vue':
        return tileToVueSnippet(style.id, renderOptions, renderPalette);
      case 'js':
        return tileToJsSnippet(style.id, renderOptions, renderPalette);
    }
  }, [codeTab, tile, size, style.id, renderOptions, renderPalette]);

  const displayCode = useMemo(() => {
    if (codeTab !== 'css') return activeCode;
    return activeCode.replace(
      /url\("data:image\/svg\+xml,[^"]+"\)/,
      `url("data:image/svg+xml,…")  /* copy → full URI */`,
    );
  }, [codeTab, activeCode]);

  const deferredCode = useDeferredValue(displayCode);

  const availablePalettes = style.lockedPalettes ?? style.presets;
  const palettesLocked = Boolean(style.lockedPalettes);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      showToast(`${codeTab.toUpperCase()} snippet copied`);
    } catch {
      showToast('Copy failed — select code manually');
    }
  }, [activeCode, codeTab, showToast]);

  const handleDownloadSvg = useCallback(() => {
    const fullSvg = tileToPatternSvg(tile, size, size * 4, size * 4);
    downloadSvg(`taana-baana-${style.id}.svg`, fullSvg);
    showToast('Downloaded SVG pattern');
  }, [tile, size, style.id, showToast]);

  const handleDownloadPng = useCallback(async () => {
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
  }, [pngPreset, style.id, tile, size, showToast]);

  const dragFactor = isDragging ? 0.65 : 1;
  const previewBgSize =
    previewMode === 'wallpaper'
      ? `${Math.round(size * 0.65 * zoomScale * dragFactor)}px ${Math.round(size * 0.65 * zoomScale * dragFactor)}px`
      : `${Math.round(size * zoomScale * dragFactor)}px ${Math.round(size * zoomScale * dragFactor)}px`;

  return (
    <div className="studio-grid page-enter">
      {/* Left 320px Sticky Control Panel */}
      <aside className="studio-panel" aria-label="Pattern controls">
        <div className="control-group">
          <div className="control-label">
            <span>Craft</span>
          </div>
          <div className="craft-groups">
            {groupedStyles.map(([regionName, items]) => (
              <div key={regionName} className="craft-group">
                <span className="craft-group__title">{regionName}</span>
                <div className="craft-tiles-grid" role="group" aria-label={`${regionName} crafts`}>
                  {items.map((item) => {
                    const active = item.id === style.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`craft-mini-tile ${active ? 'craft-mini-tile--active' : ''}`}
                        onClick={() => handleSelectStyle(item.id)}
                        aria-pressed={active}
                      >
                        <span
                          className="craft-mini-tile__swatch"
                          style={{
                            backgroundImage: item.bg,
                            backgroundSize: `${item.size}px ${item.size}px`,
                          }}
                          aria-hidden="true"
                        />
                        <span className="craft-mini-tile__name">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {style.controls.map((ctrl) => {
          if (ctrl.type === 'select') {
            return (
              <div className="control-group" key={ctrl.key}>
                <div className="control-label">
                  <span>{ctrl.label}</span>
                </div>
                <div className="segmented-control" role="group" aria-label={ctrl.label}>
                  {ctrl.options.map((opt) => {
                    const active = options[ctrl.key] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`segmented-control__btn ${active ? 'segmented-control__btn--active' : ''}`}
                        onClick={() => {
                          const next = { ...options, [ctrl.key]: opt.value };
                          setOptions(next);
                          setRenderOptions(next);
                        }}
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
                  onPointerDown={() => setIsDragging(true)}
                  onPointerUp={() => setIsDragging(false)}
                  onPointerCancel={() => setIsDragging(false)}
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
                    onChange={(e) => {
                      const next = { ...options, [ctrl.key]: e.target.checked };
                      setOptions(next);
                      setRenderOptions(next);
                    }}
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
                  onClick={() => {
                    setPalette(preset);
                    setRenderPalette(preset);
                  }}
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
            <p className="palette-lock-note">
              Natural dye palette locked to {style.name} variants.
            </p>
          ) : (
            <>
              <div className="color-hex-list">
                {(
                  [
                    ['ground', 'Ground'],
                    ['main', 'Main'],
                    ['accent', 'Accent'],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="color-hex-row">
                    <span className="color-hex-row__dot-wrap">
                      <input
                        type="color"
                        value={palette[field]}
                        onChange={(e) =>
                          setPalette((p) => ({ ...p, name: 'Custom', [field]: e.target.value }))
                        }
                        aria-label={`${label} color picker`}
                      />
                    </span>
                    <span className="color-hex-row__label">{label}</span>
                    <input
                      type="text"
                      className="color-hex-row__input"
                      value={palette[field]}
                      maxLength={7}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^#[0-9a-fA-F]{0,6}$/.test(v)) {
                          setPalette((p) => ({ ...p, name: 'Custom', [field]: v }));
                        }
                      }}
                      aria-label={`${label} hex value`}
                    />
                  </label>
                ))}
              </div>

              <div className="saved-palettes-row">
                <button type="button" className="btn btn--sm" onClick={handleSavePalette}>
                  Save palette
                </button>
                {savedPalettes.map((sp, idx) => (
                  <span key={`${sp.ground}-${sp.main}-${idx}`} className="saved-swatch-chip">
                    <button
                      type="button"
                      className="swatch-btn swatch-btn--sm"
                      onClick={() => {
                        setPalette(sp);
                        setRenderPalette(sp);
                      }}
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
          className="btn btn--outline-full"
          onClick={handleSurpriseMe}
        >
          Surprise me
        </button>
      </aside>

      {/* Right Column: Sticky 16/10 Preview + 2-col Usage & About */}
      <section className="preview-column" aria-label="Pattern preview and export">
        <div className="preview-frame">
          {previewMode === 'cloth' && style.supportsClothPreview ? (
            <div
              className="cloth-preview"
              style={{
                backgroundColor: palette.ground,
                borderColor: palette.extra || 'var(--text)',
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
                    backgroundColor: palette.extra || 'var(--text)',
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
                    backgroundColor: palette.extra || 'var(--text)',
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
                  <h3>Website hero preview</h3>
                  <p>
                    Your seamless tile sits behind content cards without visible seams.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="preview-meta">
            <p className="craft-disclaimer">
              Geometric pattern inspired by {style.name}. Not a handmade textile.
            </p>
            <div className="preview-controls-row">
              <div className="pill-group" role="group" aria-label="Preview zoom scale">
                {[0.75, 1, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn--sm ${zoomScale === s ? 'btn--active' : ''}`}
                    onClick={() => setZoomScale(s)}
                    aria-label={`Scale ${s}x`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
              <div className="pill-group" role="group" aria-label="Preview mode">
                {(['tile', 'wallpaper', 'hero'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`btn btn--sm ${previewMode === m ? 'btn--active' : ''}`}
                    onClick={() => setPreviewMode(m)}
                    aria-pressed={previewMode === m}
                  >
                    {m === 'hero' ? 'Hero' : m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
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

        {/* 2-Col Below Preview: Usage (Collapsed by default) + About */}
        <div className="studio-lower-grid">
          <section className="usage-card" aria-label="Usage and exports">
            <div className="usage-header">
              <button
                type="button"
                className="usage-toggle-btn"
                onClick={() => setUsageOpen((o) => !o)}
                aria-expanded={usageOpen}
              >
                <span className="usage-title">Usage &amp; Export</span>
                <span className="usage-toggle-hint">{usageOpen ? 'Hide code' : 'Show code'}</span>
              </button>

              <div className="usage-downloads">
                <button type="button" className="btn btn--sm" onClick={handleDownloadSvg}>
                  SVG
                </button>
                <button type="button" className="btn btn--sm" onClick={handleDownloadPng}>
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

            {usageOpen && (
              <div className="usage-code-shell">
                <div className="usage-tabs-bar">
                  <div className="pill-group" role="tablist" aria-label="Code framework">
                    {(
                      [
                        ['css', 'CSS'],
                        ['react', 'React'],
                        ['vue', 'Vue'],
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
                  <button
                    type="button"
                    className={`btn btn--copy btn--sm ${copied ? 'btn--copied' : ''}`}
                    onClick={handleCopyCode}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="code-preview">
                  <code>{deferredCode}</code>
                </pre>
              </div>
            )}
          </section>

          <CraftCard craft={style.craft} />
        </div>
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
