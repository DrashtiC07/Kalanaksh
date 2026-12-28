import site from '../site.config.json';

export type PageName = 'home' | 'studio' | 'letters' | 'credits';
export const siteUrl = (import.meta.env.VITE_SITE_URL || site.baseUrl).replace(/\/?$/, '/');
export function pageMetadata(page: PageName) {
  const title = site.titles[page];
  return { title, description: site.descriptions[page], url: new URL(page === 'home' ? '' : `${page}/`, siteUrl).href };
}

/** Keep metadata in sync after navigation in the client. */
export function updatePageMetadata(page: PageName) {
  const data = pageMetadata(page);
  document.title = data.title;
  const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
  set('meta[name="description"]', data.description);
  set('meta[property="og:title"]', data.title);
  set('meta[property="og:description"]', data.description);
  set('meta[property="og:url"]', data.url);
  set('meta[name="twitter:title"]', data.title);
  set('meta[name="twitter:description"]', data.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', data.url);
  const structured = document.querySelector<HTMLScriptElement>('#site-structured-data');
  if (structured) structured.textContent = page === 'home' ? JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Kalanaksh Studio', description: data.description, url: data.url }, { '@type': 'SoftwareSourceCode', name: 'Kalanaksh', description: data.description, programmingLanguage: 'TypeScript', license: 'https://spdx.org/licenses/MIT.html', codeRepository: 'https://github.com/DrashtiC07/Kalanaksh' }] }) : JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Archive', item: siteUrl }, { '@type': 'ListItem', position: 2, name: { studio: 'Studio', letters: 'Post', credits: 'Credits' }[page], item: data.url }] });
}
