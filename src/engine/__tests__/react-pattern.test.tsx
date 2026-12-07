import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Pattern } from '../react';

describe('React Pattern', () => {
  it('combines a craft pattern with normal element styles and attributes', () => {
    const html = renderToStaticMarkup(<Pattern craft="ajrakh" style={{ height: 120 }} className="sample" />);
    expect(html).toContain('background-image:');
    expect(html).toContain('height:120px');
    expect(html).toContain('class="sample"');
  });
});
