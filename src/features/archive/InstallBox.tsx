import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { name as packageName } from '../../../package.json';

export const managers = ['npm', 'pnpm', 'yarn', 'bun'] as const;
export type Manager = typeof managers[number];
const storageKey = 'kalanaksh-install-manager';
const listeners = new Set<() => void>();
let selection: Manager = 'npm';
let initialized = false;
const isManager = (value: string | null): value is Manager => managers.some((item) => item === value);

export function getSelectedManager(): Manager {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true;
    try { const saved = window.localStorage.getItem(storageKey); if (isManager(saved)) selection = saved; } catch { /* Storage can be disabled. */ }
  }
  return selection;
}
export function subscribeManager(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return;
    selection = isManager(event.newValue) ? event.newValue : 'npm';
    listeners.forEach((notify) => notify());
  };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage); };
}
export function selectManager(manager: Manager) {
  selection = manager;
  initialized = true;
  try { window.localStorage.setItem(storageKey, manager); } catch { /* Keep the choice in memory. */ }
  listeners.forEach((notify) => notify());
}
export function installCommand(manager: Manager) {
  return `${manager} ${manager === 'npm' ? 'i' : 'add'} ${packageName}`;
}
export async function copyInstallCommand(manager: Manager, clipboard: Pick<Clipboard, 'writeText'>) {
  await clipboard.writeText(installCommand(manager));
}

export function InstallBox() {
  const selected = useSyncExternalStore(subscribeManager, getSelectedManager, () => 'npm' as Manager);
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const id = useId();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try { await copyInstallCommand(selected, navigator.clipboard); setStatus('Copied'); }
    catch { setStatus('Copy failed'); }
    timer.current = setTimeout(() => setStatus(''), 1500);
  };
  return (
    <div className="install-box">
      <div className="install-box__tabs" role="tablist" aria-label="Package manager" onKeyDown={(event) => {
        const index = managers.indexOf(selected);
        const next = event.key === 'ArrowRight' ? (index + 1) % managers.length : event.key === 'ArrowLeft' ? (index + managers.length - 1) % managers.length : event.key === 'Home' ? 0 : event.key === 'End' ? managers.length - 1 : -1;
        if (next < 0) return;
        event.preventDefault(); selectManager(managers[next]);
        event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
      }}>
        {managers.map((manager, index) => <button key={manager} type="button" role="tab" id={`${id}-${manager}`} aria-selected={selected === manager} aria-controls={`${id}-command`} tabIndex={selected === manager ? 0 : -1} className="install-box__tab" onClick={() => selectManager(manager)}>
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"><path d={['M2 4h12v8H2z M5 6v4 M8 6v4 M11 6v4','M3 3h3v3H3z M10 3h3v3h-3z M3 10h3v3H3z M10 10h3v3h-3z','M3 4l5 4 5-4 M8 8v5','M3 11V6a5 5 0 0 1 10 0v5z M5 13h6'][index]} /></svg>
          {manager}
        </button>)}
      </div>
      <div className="install-box__line" role="tabpanel" id={`${id}-command`} aria-labelledby={`${id}-${selected}`}>
        <code><span aria-hidden="true">$ </span>{installCommand(selected)}</code>
        <button type="button" className="install-box__copy" onClick={copy} aria-label={status === 'Copied' ? 'Copied' : 'Copy install command'}>
          {status === 'Copied' ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg> : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="2" /><path d="M11 5V3a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /></svg>}
        </button>
        <span className="install-box__status" role="status" aria-live="polite">{status}</span>
      </div>
    </div>
  );
}
