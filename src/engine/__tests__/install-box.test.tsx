import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InstallBox, copyInstallCommand, getSelectedManager, installCommand, selectManager, subscribeManager } from '../../components/InstallBox';
import { name } from '../../../package.json';

afterEach(() => vi.unstubAllGlobals());

describe('install box', () => {
  it('renders accessible manager tabs', () => {
    const html = renderToStaticMarkup(<InstallBox />);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain(`npm i ${name}`);
  });
  it('switches manager, persists it and notifies other subscribers', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', { localStorage: { setItem: (key: string, value: string) => store.set(key, value) }, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const listener = vi.fn();
    const unsubscribe = subscribeManager(listener);
    selectManager('pnpm');
    expect(getSelectedManager()).toBe('pnpm');
    expect(store.get('kalanaksh-install-manager')).toBe('pnpm');
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
    selectManager('npm');
  });
  it('copies only the selected command', async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };
    await copyInstallCommand('yarn', clipboard);
    expect(clipboard.writeText).toHaveBeenCalledWith(`yarn add ${name}`);
    expect(installCommand('bun')).toBe(`bun add ${name}`);
  });
});
