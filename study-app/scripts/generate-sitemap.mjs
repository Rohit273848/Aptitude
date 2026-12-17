import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const seoRoutesPath = path.join(rootDir, 'src', 'data', 'seoRoutes.ts');
const sitemapOutPath = path.join(rootDir, 'public', 'sitemap.xml');

const SITE_URL = 'https://readyforplac.vercel.app';
const source = fs.readFileSync(seoRoutesPath, 'utf8');

const pathMatches = [...source.matchAll(/path:\s*'([^']+)'/g)].map(m => m[1]);
const uniquePaths = Array.from(new Set(['/', ...pathMatches]));

const urlsXml = uniquePaths
  .map(routePath => {
    const loc = routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
    const priority = routePath === '/' ? '1.0' : '0.8';
    const changefreq = routePath === '/' ? 'weekly' : 'monthly';
    return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;

fs.writeFileSync(sitemapOutPath, xml, 'utf8');
console.log(`Generated sitemap.xml with ${uniquePaths.length} URLs at ${sitemapOutPath}`);
