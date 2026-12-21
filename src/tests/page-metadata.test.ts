import { describe, expect, it } from 'vitest';
import { pageMetadata } from '../siteMetadata';

describe('page metadata', () => {
  it('has distinct titles and concise descriptions', () => {
    const pages = (['home', 'studio', 'letters', 'credits'] as const).map(pageMetadata);
    expect(new Set(pages.map((page) => page.title)).size).toBe(4);
    expect(new Set(pages.map((page) => page.description)).size).toBe(4);
    expect(pages.every((page) => page.description.length <= 155)).toBe(true);
  });
});
