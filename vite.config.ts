import { defineConfig, loadEnv } from 'vite';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import site from './site.config.json' with { type: 'json' };
import react from '@vitejs/plugin-react';
import crafts from './scripts/route-data.json' with { type: 'json' };

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || site.baseUrl).replace(/\/?$/, '/');
  const archiveData = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'Kalanaksh Studio', description: site.descriptions.home, url: siteUrl }, { '@type': 'SoftwareSourceCode', name: 'Kalanaksh', description: site.descriptions.home, programmingLanguage: 'TypeScript', license: 'https://spdx.org/licenses/MIT.html', codeRepository: 'https://github.com/DrashtiC07/Kalanaksh' }] };
  const jsonLd = JSON.stringify(archiveData).replace(/</g, '\u003c');
  const hash = `'sha256-${createHash('sha256').update(jsonLd).digest('base64')}'`;
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const meta = (page: 'home' | 'studio' | 'letters' | 'credits') => {
    const title = site.titles[page];
    const description = site.descriptions[page];
    const url = new URL(page === 'home' ? '' : `${page}/`, siteUrl).href;
    const image = new URL('og.png', siteUrl).href;
    const verification = env.VITE_GOOGLE_SITE_VERIFICATION?.trim() || (siteUrl === site.baseUrl + '/' ? 'wSf6Q3eK5jkQ8t7TlMpyxpqWrAiUkA627wnEHak9Nj0' : '');
    return `${page === 'home' && verification ? `<meta name="google-site-verification" content="${escape(verification)}" />` : ''}<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${escape(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Kalanaksh Studio" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${escape(url)}" />
    <meta property="og:image" content="${escape(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Kalanaksh Studio wordmark alongside a Patola-inspired pattern" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(title)}" />
    <meta name="twitter:description" content="${escape(description)}" />
    <meta name="twitter:image" content="${escape(image)}" />
    <script id="site-structured-data" type="application/ld+json">${page === 'home' ? jsonLd : JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Archive', item: siteUrl }, { '@type': 'ListItem', position: 2, name: { studio: 'Studio', letters: 'Post', credits: 'Credits' }[page], item: url }] })}</script>`;
  };
  const replaceMeta = (html: string, page: 'home' | 'studio' | 'letters' | 'credits') => html.replace(/<!-- SEO-START -->[\s\S]*?<!-- SEO-END -->/, `<!-- SEO-START -->\n    ${meta(page)}\n    <!-- SEO-END -->`).replace('%JSON_LD_HASH%', hash).replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root"><noscript><main><h1>${escape(site.titles[page])}</h1><p>${escape(site.descriptions[page])}</p>${page === 'credits' ? `<ul>${crafts.map(craft => `<li>${escape(craft.name)}</li>`).join('')}</ul>` : ''}<p>JavaScript is required for the interactive studio.</p></main></noscript></div>`);
  let building = false;
  return {
  plugins: [react(), {
    name: 'site-metadata',
    configureServer(server) {
      // Development links only live until the local server stops.
      const letters = new Map<string,{box:string,owner:string}>();
      server.middlewares.use('/api/letter', async (req,res) => {
        if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return res.writeHead(400).end();
        let raw = '';
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 12500) return res.writeHead(413).end();
        }
        try {
          const {id,box,owner,revoke} = JSON.parse(raw);
          if (typeof id !== 'string') throw Error();
          if (revoke) {
            if (!owner || letters.get(id)?.owner!==owner) return res.writeHead(404).end();
            letters.delete(id);
            return res.end('OK');
          }
          if (typeof box === 'string' && !letters.has(id) && letters.size < 1000) {
            letters.set(id,{box,owner});
            return res.end('OK');
          }
          res.end(letters.get(id)?.box ?? '');
        } catch { res.writeHead(400).end(); }
      });
      // Local visits never increment the production database.
      let visits = 0;
      server.middlewares.use('/api/visits', (req, res) => {
        if (req.method === 'POST' && req.headers['x-kalanaksh-visit'] === '1') visits++;
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(String(visits));
      });
    },
    configResolved(config) { building = config.command === 'build'; },
    transformIndexHtml(html, ctx) {
      // Vite uses a blob worker while reconnecting after a local server restart.
      if (ctx.server) html = html.replace("default-src 'self';", "default-src 'self'; worker-src 'self' blob:;")
      if (!ctx.server) html = html.replace("style-src 'self' 'unsafe-inline';", "style-src 'self'; style-src-attr 'unsafe-inline'; style-src-elem 'self';");
      const part = ctx.path.split('/').filter(Boolean).at(-1);
      return replaceMeta(html, part === 'letters' || part === 'studio' || part === 'credits' ? part : 'home');
    },
    enforce: 'post',
    closeBundle() {
      if (!building) return;
      const out = resolve(process.cwd(), 'dist');
      const home = readFileSync(resolve(out, 'index.html'), 'utf8');
      for (const page of ['studio', 'letters', 'credits'] as const) {
        mkdirSync(resolve(out, page), { recursive: true });
        writeFileSync(resolve(out, page, 'index.html'), replaceMeta(home, page));
      }
      writeFileSync(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', siteUrl).href}\n`);
      writeFileSync(resolve(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'studio/', 'letters/', 'credits/'].map((path) => `<url><loc>${escape(new URL(path, siteUrl).href)}</loc></url>`).join('')}</urlset>\n`);
    },
  }],
  base: env.VITE_BASE || '/',
  server: { hmr: false },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{
            debugName: 'craft styles',
            name: (id) => id.match(/\/src\/engine\/styles\/([^/]+)\.ts$/)?.[1] ?? null,
            includeDependenciesRecursively: false,
          }],
        },
      },
    },
  },
};
});
