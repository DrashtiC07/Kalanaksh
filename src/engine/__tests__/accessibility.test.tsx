import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Header } from '../../components/Header';
import { CreditsView } from '../../components/CreditsView';

describe('accessible navigation and craft stories', () => {
  it('labels the navigation and exposes the current view and theme state', () => {
    const html = renderToStaticMarkup(<Header theme="dark" onToggleTheme={() => {}} activeView="studio" onSelectView={() => {}} />);
    expect(html).toContain('aria-label="Primary navigation"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-label="Toggle theme" aria-pressed="true"');
  });
  it('exposes closed craft buttons and their dialog relationship', () => {
    const html = renderToStaticMarkup(<CreditsView />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="craft-story-dialog"');
    expect(html).toContain('id="craft-story-dialog"');
  });
});
