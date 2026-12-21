import { Suspense, lazy, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  downloadPng,
  downloadSvg,
  genSnippet,
  tileToDataUri,
  tileToPatternSvg,
  type SnippetTab,
} from '../../engine/export';
import { getDefaultOptions } from '../../engine/utils';
import type { Palette, PatternStyle, StyleOptions } from '../../engine/types';
import { craftCollection, getLoadedCraft, loadCraft } from '../../shared/craftCatalog';
import { PatternThumbnail } from '../../components/PatternThumbnail';
import { closeDialog, openDialog } from '../../shared/dialogMotion';
import { readStudioState, writeStudioState } from './studioUrl';
import { LoadingIndicator } from '../../components/LoadingIndicator';
import { EXPORT_PRESETS, cmToPx, exportDimensions, type ExportPreset } from './exportPresets';

const Mockups = lazy(() => import('./Mockups'));
const Letter = lazy(() => import('../letters/Letter'));

type PreviewMode = 'tile' | 'wallpaper' | 'hero' | 'cloth' | 'mockups';
type CodeTab = Exclude<SnippetTab, 'css'>;

export function LibraryTiles({ items, selected, onSelect }: { items: typeof craftCollection; selected: string; onSelect: (id: string) => void }) {
  return <>{items.map((craft) => <button key={craft.id} type="button" aria-pressed={craft.id === selected} onClick={() => onSelect(craft.id)}><PatternThumbnail id={craft.id} className="studio-library__swatch" /><span>{craft.name}</span></button>)}</>;
}

function segmentKey(event: ReactKeyboardEvent<HTMLDivElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (current < 0 || !buttons.length) return;
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
  event.preventDefault(); buttons[next].focus(); buttons[next].click();
}

/** Resolve keyboard navigation within the PNG size menu. */
export function sizeMenuNextIndex(key: string, current: number, count: number): number | null {
  if (count < 1) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowDown') return (current + 1) % count;
  if (key === 'ArrowUp') return (current + count - 1) % count;
  return null;
}


const SAVED_PALETTES_KEY = 'kalanaksh-saved-palettes';
const LEGACY_PALETTES_KEY = 'taana-baana-saved-palettes';

function NumberControl({ id, label, value, min, max, step, unit, onChange }: {
  id: string; label: string; value: number; min: number; max: number; step: number; unit?: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(String(value)), [value, id]);
  const changeStep = (direction: 'up' | 'down') => {
    const input = inputRef.current;
    if (!input) return;
    input.value = String(value);
    if (direction === 'up') input.stepUp(); else input.stepDown();
    const next = input.valueAsNumber;
    setDraft(String(next));
    onChange(next);
    input.focus();
  };
  return (
    <div className="number-control">
      <input ref={inputRef} id={id} type="number" className="number-control__input" min={min} max={max} step={step}
        value={draft} aria-valuetext={`${value}${unit ?? ''}`}
        onChange={(event) => {
          setDraft(event.target.value);
          if (event.target.value !== '' && event.target.validity.valid) onChange(Number(event.target.value));
        }}
        onBlur={() => setDraft(String(value))} />
      {unit && <span className="number-control__unit" aria-hidden="true">{unit}</span>}
      <button type="button" className="number-control__step" aria-label={`Decrease ${label}`} disabled={value <= min} onMouseDown={(event) => event.preventDefault()} onClick={() => changeStep('down')}>−</button>
      <button type="button" className="number-control__step" aria-label={`Increase ${label}`} disabled={value >= max} onMouseDown={(event) => event.preventDefault()} onClick={() => changeStep('up')}>+</button>
    </div>
  );
}

function loadSavedPalettes(): Palette[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PALETTES_KEY) ?? window.localStorage.getItem(LEGACY_PALETTES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const isColor = (color: unknown) => typeof color === 'string' && /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color);
    return parsed.filter((palette): palette is Palette =>
      palette !== null && typeof palette === 'object' &&
      isColor(palette.ground) && isColor(palette.main) && isColor(palette.accent) &&
      (palette.extra === undefined || isColor(palette.extra)) &&
      (palette.name === undefined || typeof palette.name === 'string'),
    );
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
  const [initialStyle, setInitialStyle] = useState<PatternStyle | undefined>(() => getLoadedCraft(initialStyleId));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadCraft(initialStyleId).then(
      (style) => { if (active) setInitialStyle(style); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [initialStyleId, attempt]);

  if (initialStyle) return <StudioWorkspace initialStyle={initialStyle} />;
  if (!failed) return <LoadingIndicator />;
  return (
    <div className="panel studio-load">
      <p role="status">{failed ? 'Could not load the pattern.' : 'Loading pattern…'}</p>
      {failed && <button type="button" className="btn" onClick={() => {
        setFailed(false);
        setAttempt((value) => value + 1);
      }}>Retry</button>}
    </div>
  );
}

function StudioWorkspace({ initialStyle }: { initialStyle: PatternStyle }) {
  const [style, setStyle] = useState(initialStyle);
  const collectionPreviewRef = useRef<HTMLDialogElement>(null);
  const previewFrameRef = useRef<HTMLDivElement>(null);
  const collectionRef = useRef<HTMLDivElement>(null);
  const previewFade = useRef<Animation | null>(null);
  const [previewCraftId, setPreviewCraftId] = useState(initialStyle.id);
  const previewCraft = craftCollection.find((craft) => craft.id === previewCraftId) ?? craftCollection[0];
  const request = useRef(0);
  const sliderFrame = useRef<number | null>(null);
  const pendingSlider = useRef<{ key: string; value: number } | null>(null);
  const [status, setStatus] = useState<'loading' | 'error'>();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 768px)').matches);
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  const [desktopPanel, setDesktopPanel] = useState<'controls' | 'code' | null>(null);
  const [libraryQuery, setLibraryQuery] = useState('');
  const libraryRef = useRef<HTMLDialogElement>(null);
  const sizeButtonRef = useRef<HTMLButtonElement>(null);
  const sizeMenuRef = useRef<HTMLDivElement>(null);
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const [sizeMenuPosition, setSizeMenuPosition] = useState({ left: 0, top: 0, above: false });
  const librarySearchRef = useRef<HTMLInputElement>(null);
  const controlsPanelRef = useRef<HTMLElement>(null);
  const codePanelRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const controlsTriggerRef = useRef<HTMLButtonElement>(null);
  const codeTriggerRef = useRef<HTMLButtonElement>(null);
  const libraryTriggerRef = useRef<HTMLButtonElement>(null);
  const libraryItems = craftCollection.filter((craft) => `${craft.name} ${craft.technique} ${craft.regions.join(' ')}`.toLowerCase().includes(libraryQuery.trim().toLowerCase()));
  const openLibrary = () => {
    setDesktopPanel(null);
    setLibraryQuery('');
    if (!libraryRef.current?.open) libraryRef.current?.showModal();
    requestAnimationFrame(() => librarySearchRef.current?.focus());
  };
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => { setIsDesktop(media.matches); if (!media.matches) { setDesktopPanel(null); libraryRef.current?.close(); } };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!isDesktop || !desktopPanel) return;
    const panel = desktopPanel === 'controls' ? controlsPanelRef.current : codePanelRef.current;
    const id = requestAnimationFrame(() => panel?.querySelector<HTMLElement>('button, input, select, a[href]')?.focus());
    return () => cancelAnimationFrame(id);
  }, [isDesktop, desktopPanel]);
  useEffect(() => {
    if (!isDesktop) return;
    const keydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openLibrary(); }
      else if (event.key === 'Escape' && desktopPanel) {
        event.preventDefault();
        (desktopPanel === 'controls' ? controlsTriggerRef : codeTriggerRef).current?.focus();
        setDesktopPanel(null);
      }
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (desktopPanel && !dockRef.current?.contains(target) && !controlsPanelRef.current?.contains(target) && !codePanelRef.current?.contains(target) && !sizeMenuRef.current?.contains(target)) setDesktopPanel(null);
    };
    window.addEventListener('keydown', keydown);
    document.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('keydown', keydown); document.removeEventListener('pointerdown', outside); };
  }, [isDesktop, desktopPanel]);
  const [activeControl, setActiveControl] = useState<string | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)');
    const update = () => {
      if (!media.matches) {
        setActiveControl(null);
      }
      setIsMobile(media.matches);
    };
    media.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      request.current++;
      if (sliderFrame.current !== null) cancelAnimationFrame(sliderFrame.current);
      window.clearTimeout(toastTimer.current);
      previewFade.current?.cancel();
    };
  }, []);

  const [initialState] = useState(() => readStudioState(window.location.search, style));
  const [options, setOptions] = useState<StyleOptions>(initialState.options);
  const [palette, setPalette] = useState<Palette>(initialState.palette);
  useEffect(() => {
    const url = writeStudioState(window.location.href, style.id, options, palette, style);
    window.history.replaceState(window.history.state, '', url);
  }, [style.id, options, palette]);
  const [savedPalettes, setSavedPalettes] = useState<Palette[]>(() =>
    loadSavedPalettes(),
  );
  useEffect(() => {
    const strip = collectionRef.current;
    const selected = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !selected) return;
    const outer = strip.getBoundingClientRect();
    const inner = selected.getBoundingClientRect();
    if (inner.left < outer.left || inner.right > outer.right) {
      strip.scrollBy({ left: inner.left - outer.left - 8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }, [style.id]);

  const [previewMode, setPreviewMode] = useState<PreviewMode>('tile');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [codeTab, setCodeTab] = useState<CodeTab>('js');
  const [pngPreset, setPngPreset] = useState<ExportPreset>('1x');
  const [printCm, setPrintCm] = useState(10);
  const [letterOpen, setLetterOpen] = useState(false);
  const [pngDone, setPngDone] = useState(false);
  const openSizeMenu = () => {
    const button = sizeButtonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const menuHeight = Math.min(window.innerHeight - 32, Object.keys(EXPORT_PRESETS).length * 44 + 75);
    const above = rect.bottom + menuHeight + 6 > window.innerHeight && rect.top > menuHeight + 6;
    setSizeMenuPosition({ left: Math.max(8, Math.min(rect.left, window.innerWidth - 280)), top: above ? rect.top - menuHeight - 6 : rect.bottom + 6, above });
    setSizeMenuOpen(true);
  };
  const closeSizeMenu = (restoreFocus = true) => {
    setSizeMenuOpen(false);
    if (restoreFocus) sizeButtonRef.current?.focus();
  };
  useEffect(() => {
    if (!sizeMenuOpen) return;
    const id = requestAnimationFrame(() => sizeMenuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus());
    const outside = (event: PointerEvent) => {
      if (!sizeMenuRef.current?.contains(event.target as Node) && !sizeButtonRef.current?.contains(event.target as Node)) closeSizeMenu();
    };
    document.addEventListener('pointerdown', outside);
    return () => { cancelAnimationFrame(id); document.removeEventListener('pointerdown', outside); };
  }, [sizeMenuOpen]);
  useEffect(() => { if (isDesktop && desktopPanel !== 'code') setSizeMenuOpen(false); }, [isDesktop, desktopPanel]);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const showToast = (msg: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  };

  const selectCraft = async (id: string) => {
    const selection = ++request.current;
    setStatus('loading');
    try {
      const next = await loadCraft(id);
      if (selection !== request.current) return undefined;
      setStatus(undefined);
      return next;
    } catch {
      if (selection === request.current) setStatus('error');
      return undefined;
    }
  };

  const applyStyle = (next: PatternStyle, nextOpts: StyleOptions, nextPalette: Palette) => {
    if (sliderFrame.current !== null) cancelAnimationFrame(sliderFrame.current);
    sliderFrame.current = null;
    pendingSlider.current = null;
    if (next.id !== style.id && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = previewFrameRef.current;
      const preview = frame?.querySelector<HTMLElement>('.preview-canvas, .cloth-preview');
      if (preview && frame) {
        previewFade.current?.cancel();
        frame.querySelector('.preview-transition-old')?.remove();
        const old = preview.cloneNode(true) as HTMLElement;
        const box = preview.getBoundingClientRect();
        const parentBox = frame.getBoundingClientRect();
        old.setAttribute('aria-hidden', 'true');
        old.classList.add('preview-transition-old');
        Object.assign(old.style, { position: 'absolute', left: `${box.left - parentBox.left}px`, top: `${box.top - parentBox.top}px`, width: `${box.width}px`, height: `${box.height}px`, margin: '0', pointerEvents: 'none', zIndex: '1' });
        frame.appendChild(old);
        const animation = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out' });
        previewFade.current = animation;
        animation.onfinish = () => old.remove();
        animation.oncancel = () => old.remove();
      }
    }
    setStyle(next);
    setActiveControl(null);
    setOptions(nextOpts);
    setPalette(nextPalette);
    if (!next.supportsClothPreview) setPreviewMode((mode) => mode === 'cloth' ? 'tile' : mode);
  };

  const handleSelectStyle = async (nextId: string) => {
    const next = await selectCraft(nextId);
    if (next) applyStyle(next, getDefaultOptions(next), next.lockedPalettes?.[0] ?? next.presets[0]);
  };

  const handleSurpriseMe = async () => {
    const pick = craftCollection[Math.floor(Math.random() * craftCollection.length)];
    const randomStyle = await selectCraft(pick.id);
    if (!randomStyle) return;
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

    applyStyle(randomStyle, nextOpts, randomPalette);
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

  const defaults = useMemo(() => getDefaultOptions(style), [style]);

  /** Raw code that gets copied to clipboard — always the full URI. */
  const activeCode = useMemo(
    () => {
      const preset = (style.lockedPalettes ?? style.presets).find((item) =>
        item.ground === palette.ground && item.main === palette.main &&
        item.accent === palette.accent && item.extra === palette.extra,
      );
      return genSnippet(codeTab, style.id, tile, size, options, preset ?? { ...palette, name: undefined }, defaults);
    },
    [codeTab, style, tile, size, options, palette, defaults],
  );

  const availablePalettes = style.lockedPalettes ?? style.presets;
  const palettesLocked = Boolean(style.lockedPalettes);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(writeStudioState(window.location.href, style.id, options, palette, style));
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1500);
    } catch { showToast('Copy failed'); }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast('Copy failed');
    }
  };

  const handleDownloadSvg = () => {
    try {
      const fullSvg = tileToPatternSvg(tile, size, size * 4, size * 4);
      downloadSvg(`kalanaksh-${style.id}.svg`, fullSvg);
      showToast('Downloaded SVG pattern');
    } catch {
      showToast('SVG export failed');
    }
  };

  const handleDownloadPng = async () => {
    const preset = exportDimensions(pngPreset, printCm);
    setExportingPng(true);
    try {
      await downloadPng(
        `kalanaksh-${style.id}-${preset.width}x${preset.height}.png`,
        tile,
        size,
        preset.width,
        preset.height,
      );
      setPngDone(true); window.setTimeout(() => setPngDone(false), 1500);
      if (preset.reduced) showToast(`Size reduced to ${preset.width} × ${preset.height} px`);
    } catch {
      showToast('PNG export failed');
    } finally {
      setExportingPng(false);
    }
  };

  const previewBgSize =
    previewMode === 'wallpaper'
      ? `${Math.round(size * 0.65 * zoomScale)}px ${Math.round(size * 0.65 * zoomScale)}px`
      : `${Math.round(size * zoomScale)}px ${Math.round(size * zoomScale)}px`;

  const inspector = (
    <>
        {!isMobile && !isDesktop && <button type="button" className="studio-picker-trigger" onClick={() => {
          document.getElementById('studio-collection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}>
          <PatternThumbnail key={style.id} id={style.id} className="studio-picker__swatch" />
          <span><small>Current pattern</small><strong>{style.name}</strong></span>
          <span className="studio-picker-trigger__action">Change</span>
        </button>}

        {style.controls.map((ctrl) => {
          if (ctrl.type === 'select') {
            return (
              <div className="control-group" key={ctrl.key} hidden={isMobile && activeControl !== ctrl.key}>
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
              <div className="control-group" key={ctrl.key} hidden={isMobile && activeControl !== ctrl.key}>
                <label className="control-label" htmlFor={inputId}>
                  <span>{ctrl.label}</span>
                </label>
                {(isMobile || isDesktop) && <input id={`${inputId}-slider`} className="live-tray__range" type="range" min={ctrl.min} max={ctrl.max} step={ctrl.step} value={val}
                  aria-label={ctrl.label} onChange={(event) => {
                    pendingSlider.current = { key: ctrl.key, value: Number(event.target.value) };
                    if (sliderFrame.current === null) sliderFrame.current = requestAnimationFrame(() => {
                      sliderFrame.current = null;
                      const pending = pendingSlider.current;
                      if (pending) setOptions((prev) => ({ ...prev, [pending.key]: pending.value }));
                    });
                  }} />}
                <NumberControl id={inputId} label={ctrl.label} value={val} min={ctrl.min} max={ctrl.max} step={ctrl.step}
                  unit={ctrl.unit} onChange={(value) => setOptions((prev) => ({ ...prev, [ctrl.key]: value }))} />
              </div>
            );
          }

          if (ctrl.type === 'toggle') {
            const checked = Boolean(options[ctrl.key] ?? ctrl.defaultValue);
            const toggleId = `ctrl-${style.id}-${ctrl.key}`;
            return (
              <div className="control-group" key={ctrl.key} hidden={isMobile && activeControl !== ctrl.key}>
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

        <div className="control-group" hidden={isMobile && activeControl !== "__color"}>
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
                    id={`palette-${style.id}-ground`}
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
                    id={`palette-${style.id}-main`}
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
                    id={`palette-${style.id}-accent`}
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

        {!isMobile && !isDesktop && <button
          type="button"
          className="btn btn--primary"
          style={{ width: '100%' }}
          onClick={handleSurpriseMe}
        >
          Surprise me
        </button>}
    </>
  );

  return (
    <div className="studio-grid">
      <section className="studio-preview" aria-label="Pattern preview">
        <div ref={previewFrameRef} className="preview-frame" aria-busy={status === 'loading'}>
          <div className="studio-preview__heading">
            <div><p className="textile-eyebrow">{style.craft.region}</p><h1>{style.name}</h1></div>

          </div>
          <div className="studio-preview__trim" style={{ backgroundImage: `url("${dataUri}")`, backgroundSize: '64px' }} aria-hidden="true" />
          {previewMode === 'mockups' ? (
            <Suspense fallback={<div className="preview-canvas" aria-busy="true"/>}>
              <Mockups image={dataUri} repeat={size * zoomScale} name={style.name}/>
            </Suspense>
          ) : previewMode === 'cloth' && style.supportsClothPreview ? (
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
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
              <div className="pill-group" role="group" aria-label="Preview zoom scale" onKeyDown={segmentKey}>
                {[0.75, 1, 1.5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`btn btn--sm ${zoomScale === s ? 'btn--active' : ''}`}
                    onClick={() => setZoomScale(s)}
                    aria-label={`Scale ${s}x`}
                    aria-pressed={zoomScale === s}
                  >
                    {s}x
                  </button>
                ))}
              </div>
              <div className="pill-group" role="group" aria-label="Preview mode" onKeyDown={segmentKey}>
                <button
                  type="button"
                  className={`btn btn--sm ${previewMode === 'tile' ? 'btn--active' : ''}`}
                  onClick={() => setPreviewMode('tile')}
                  aria-pressed={previewMode === 'tile'}
                >
                  Tile
                </button>
                <button type="button" className={`btn btn--sm ${previewMode==='mockups'?'btn--active':''}`}
                  aria-pressed={previewMode==='mockups'} onClick={()=>setPreviewMode('mockups')}>Mockups</button>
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

        {status && <p className="studio-message" role="status">{status === 'loading' ? 'Loading pattern…' : 'Could not load the pattern. Try again.'}</p>}
      </section>

      {isMobile ? (
        <section className="live-tray" aria-label="Pattern controls">
          <div className="live-tray__chips" aria-label="Choose a control">
            {style.controls.map((control) => <button key={control.key} type="button"
              className={`btn ${activeControl === control.key ? 'btn--active' : ''}`}
              aria-expanded={activeControl === control.key} aria-controls="live-tray-panel"
              onClick={() => setActiveControl((current) => current === control.key ? null : control.key)}>{control.label}</button>)}
            <button type="button" className={`btn ${activeControl === '__color' ? 'btn--active' : ''}`}
              aria-expanded={activeControl === '__color'} aria-controls="live-tray-panel"
              onClick={() => setActiveControl((current) => current === '__color' ? null : '__color')}>Color</button>
            <button type="button" className="btn live-tray__surprise" onClick={handleSurpriseMe} aria-label="Surprise me" title="Surprise me">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" /></svg>
            </button>
          </div>
          <div id="live-tray-panel" className={`live-tray__panel ${activeControl ? 'live-tray__panel--open' : ''}`} inert={!activeControl}>
            <div className="live-tray__inner">
              {inspector}
              <div className="live-tray__footer">
                <button type="button" className="btn" onClick={() => {
                  if (sliderFrame.current !== null) cancelAnimationFrame(sliderFrame.current);
                  sliderFrame.current = null;
                  pendingSlider.current = null;
                  if (activeControl === '__color') setPalette(style.lockedPalettes?.[0] ?? style.presets[0]);
                  else if (activeControl) setOptions((previous) => ({ ...previous, [activeControl]: getDefaultOptions(style)[activeControl] }));
                }}>Reset</button>
                <button type="button" className="btn btn--primary" onClick={() => setActiveControl(null)}>Done</button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <aside id="desktop-controls" ref={controlsPanelRef} className="panel studio-controls" aria-label="Pattern controls" hidden={isDesktop && desktopPanel !== 'controls'}>
          {!isDesktop && <div className="studio-controls__intro"><h2>Make it yours.</h2></div>}
          {inspector}
        </aside>
      )}

      <div id="desktop-code" ref={codePanelRef} className="preview-column studio-details" role={isDesktop ? "region" : undefined} aria-label={isDesktop ? "Code and exports" : undefined} hidden={isDesktop && desktopPanel !== 'code'}>
        <section className="usage-card" aria-label="Usage and exports">
          <p className="usage-install-note">Install first, see <a href={import.meta.env.BASE_URL}>Archive</a>.</p>
          <div className="usage-header">
            <h2 className="usage-title">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: '0.3em' }}>
                <path d="M5 4L2 8l3 4M11 4l3 4-3 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Usage
            </h2>
            <div className="usage-downloads">
              <div className="usage-actions" role="group" aria-label="Sharing and downloads">
              <button type="button" className="btn btn--sm" onClick={() => setLetterOpen(true)}>Send a letter</button>
              <button type="button" className="btn btn--sm" onClick={handleCopyLink} title="Copy shareable link" aria-label="Copy shareable link"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={linkCopied ? 'm5 12 4 4 10-10' : 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'}/></svg><span className="usage-action-label">Copy link</span><span className="sr-only" aria-live="polite">{linkCopied ? 'Link copied' : ''}</span></button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleDownloadSvg}
                title="Download SVG"
                aria-label="Download SVG"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2v9M5 8l3 3 3-3M2 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="usage-action-label">SVG</span>
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={handleDownloadPng}
                disabled={exportingPng}
                title="Download PNG"
                aria-label="Download PNG"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d={pngDone ? 'm3 8 3 3 7-7' : 'M8 2v9M5 8l3 3 3-3M2 13h12'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {exportingPng ? 'Exporting…' : 'PNG'}
                <span className="sr-only" aria-live="polite">{pngDone ? 'PNG downloaded' : ''}</span>
              </button>
              <button ref={sizeButtonRef} type="button" className="usage-size-segment" aria-label={`PNG size ${exportDimensions(pngPreset, printCm).width} pixels`} aria-haspopup="menu" aria-expanded={sizeMenuOpen} aria-controls={sizeMenuOpen ? 'png-size-menu' : undefined}
                onClick={() => sizeMenuOpen ? closeSizeMenu(false) : openSizeMenu()}
                onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (!sizeMenuOpen) openSizeMenu(); } }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg>
                <span>{EXPORT_PRESETS[pngPreset].label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              </button>
              </div>
            </div>
          </div>

          <div className="usage-code-shell">
            <div className="usage-tabs-bar">
              <div className="pill-group" role="tablist" aria-label="Code format" onKeyDown={(event) => {
                const tabs: CodeTab[] = ['react', 'vue', 'svelte', 'js'];
                const index = tabs.indexOf(codeTab);
                let next = index;
                if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
                else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = tabs.length - 1;
                else return;
                event.preventDefault();
                setCodeTab(tabs[next]);
                event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
              }}>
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
                    id={`usage-tab-${id}`}
                    aria-selected={codeTab === id}
                    aria-controls="usage-code"
                    tabIndex={codeTab === id ? 0 : -1}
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
                aria-label={copied ? "Code copied" : "Copy code to clipboard"}
              >
                {copied ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Copy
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
              <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
            </div>
            <pre id="usage-code" className="code-preview" role="tabpanel" tabIndex={0} aria-labelledby={`usage-tab-${codeTab}`}>
              <code>{activeCode.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:import|from|const|export|default|function|return)\b|[{}()[\];,:=<>])/g).map((part, index) => {
                const kind = /^['"]/.test(part) ? 'string' : /^(?:import|from|const|export|default|function|return)$/.test(part) ? 'keyword' : /^[{}()[\];,:=<>]$/.test(part) ? 'punctuation' : '';
                return kind ? <span key={index} className={`code-token--${kind}`}>{part}</span> : part;
              })}</code>
            </pre>
          </div>
        </section>
      </div>

      <section id="studio-collection" className="studio-collection" hidden={isDesktop} aria-labelledby="studio-collection-title">
        <div className="studio-collection__heading">
          <h2 id="studio-collection-title">Explore patterns</h2>
        </div>
        <div ref={collectionRef} className="studio-collection__grid">
          {craftCollection.map((craft) => (
            <button key={craft.id} type="button" className="studio-collection__card" aria-haspopup="dialog" aria-pressed={style.id === craft.id}
              onClick={(event) => { setPreviewCraftId(craft.id); openDialog(collectionPreviewRef.current, event.currentTarget); }}>
              <PatternThumbnail id={craft.id} className="studio-collection__swatch" />
              <span>{craft.name}</span>
            </button>
          ))}
        </div>
      </section>
      {isDesktop && <>
        <div ref={dockRef} className="studio-desktop-dock" aria-label="Studio tools">
          <button type="button" className="dock-current" onClick={openLibrary} aria-label={`Choose pattern, current ${style.name}`}>
            <PatternThumbnail id={style.id} className="dock-current__swatch" eager /><span>{style.name}</span>
          </button>
          <div className="dock-palettes" role="group" aria-label="Palette presets">
            {availablePalettes.map((preset) => <button type="button" key={preset.name ?? preset.ground} className="dock-palette" aria-label={`Select palette ${preset.name ?? preset.ground}`} title={preset.name}
              aria-pressed={preset.ground === palette.ground && preset.main === palette.main && preset.accent === palette.accent} onClick={() => setPalette(preset)}>
              <span style={{ backgroundColor: preset.ground }} /><span style={{ backgroundColor: preset.main }} />
            </button>)}
          </div>
          <button ref={controlsTriggerRef} type="button" className="dock-button" aria-expanded={desktopPanel === 'controls'} aria-controls="desktop-controls" onClick={() => setDesktopPanel((panel) => panel === 'controls' ? null : 'controls')}>Controls</button>
          <button type="button" className="dock-button dock-icon" aria-label="Surprise me" title="Surprise me" onClick={handleSurpriseMe}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>
          </button>
          <button ref={codeTriggerRef} type="button" className="dock-button" aria-expanded={desktopPanel === 'code'} aria-controls="desktop-code" onClick={() => setDesktopPanel((panel) => panel === 'code' ? null : 'code')}>Code</button>
          <button type="button" className="dock-button" onClick={() => setLetterOpen(true)}>Send a letter</button>
          <button ref={libraryTriggerRef} type="button" className="dock-button dock-library" aria-haspopup="dialog" onClick={openLibrary}>Library <kbd>Ctrl / Cmd K</kbd></button>
        </div>
        <dialog ref={libraryRef} className="studio-library" aria-labelledby="studio-library-title" onClose={() => libraryTriggerRef.current?.focus()}>
          <div className="studio-library__header"><h2 id="studio-library-title">Pattern library</h2><button type="button" className="btn" onClick={() => libraryRef.current?.close()}>Close</button></div>
          <input ref={librarySearchRef} id="studio-library-search" type="search" placeholder="Search patterns, crafts or regions" aria-label="Search patterns, crafts or regions" value={libraryQuery}
            onChange={(event) => setLibraryQuery(event.target.value)} onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); libraryRef.current?.querySelector<HTMLButtonElement>('.studio-library__grid button')?.focus(); }
              if (event.key === 'Enter' && libraryItems[0]) { event.preventDefault(); void handleSelectStyle(libraryItems[0].id); libraryRef.current?.close(); }
            }} />
          {libraryItems.length ? <div className="studio-library__grid" onKeyDown={(event) => {
            if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
            const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
            const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
            if (current < 0) return;
            const columns = Math.max(1, Math.floor(event.currentTarget.clientWidth / (buttons[0].offsetWidth || 1)));
            const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowDown' ? columns : -columns;
            event.preventDefault(); buttons[Math.max(0, Math.min(buttons.length - 1, current + delta))]?.focus();
          }}>
            <LibraryTiles items={libraryItems} selected={style.id} onSelect={(id) => { void handleSelectStyle(id); libraryRef.current?.close(); }} />
          </div> : <p role="status">No patterns found.</p>}
        </dialog>
      </>}
      <dialog ref={collectionPreviewRef} className="collection-preview" aria-labelledby="collection-preview-title" onCancel={(event) => { event.preventDefault(); closeDialog(collectionPreviewRef.current); }}>
        <div className="collection-preview__top"><p className="textile-eyebrow">PATTERN PREVIEW</p><button className="btn" type="button" onClick={() => closeDialog(collectionPreviewRef.current)}>Close</button></div>
        <PatternThumbnail key={previewCraft.id} id={previewCraft.id} className="collection-preview__art" eager />
        <p className="collection-preview__meta">{previewCraft.regions.join(' / ')} - {previewCraft.technique}</p>
        <h2 id="collection-preview-title">{previewCraft.name}</h2>
        <button className="btn btn--primary" type="button" onClick={() => {
          void handleSelectStyle(previewCraft.id);
          closeDialog(collectionPreviewRef.current);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}>Make it yours</button>
      </dialog>

      {sizeMenuOpen && createPortal(<div ref={sizeMenuRef} id="png-size-menu" className={`usage-size-menu${sizeMenuPosition.above ? ' usage-size-menu--above' : ''}`} role="menu" aria-label="PNG size" style={{ left: sizeMenuPosition.left, top: sizeMenuPosition.top }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSizeMenu(); return; }
          if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault(); event.stopPropagation();
          const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
          const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
          const next = sizeMenuNextIndex(event.key, current, buttons.length);
          if (next !== null) buttons[next]?.focus();
        }}>
        {(Object.entries(EXPORT_PRESETS) as [ExportPreset, (typeof EXPORT_PRESETS)[ExportPreset]][]).map(([key, value]) => <button type="button" key={key} role="menuitemradio" aria-checked={pngPreset === key} onClick={() => { setPngPreset(key); if (key !== 'print') closeSizeMenu(); }}>
          <span>{value.label}{key !== 'print' ? ` · ${value.width}×${value.height}` : ''}</span>{pngPreset === key && <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>}
        </button>)}
        {pngPreset === 'print' && <label className="usage-print-size">Size (cm) <input type="number" min="1" max="100" step="0.1" value={printCm} onChange={(event) => setPrintCm(Math.max(1, Math.min(100, Number(event.target.value) || 1)))} /> <span>{cmToPx(printCm)} × {cmToPx(printCm)} px at 300 DPI</span></label>}
      </div>, document.body)}

      {letterOpen && <Suspense fallback={<LoadingIndicator />}><Letter craft={style.id} close={() => setLetterOpen(false)} /></Suspense>}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default StudioLayout;
