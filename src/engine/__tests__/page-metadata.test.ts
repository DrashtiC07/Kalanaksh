import { describe, expect, it } from 'vitest';
import { pageMetadata } from '../../siteMetadata';

describe('page metadata', () => {
  it('has distinct titles and concise descriptions', () => {
    const pages = (['home', 'studio', 'credits'] as const).map(pageMetadata);
    expect(new Set(pages.map((page) => page.title)).size).toBe(3);
    expect(new Set(pages.map((page) => page.description)).size).toBe(3);
    expect(pages.every((page) => page.description.length <= 155)).toBe(true);
  });
});
