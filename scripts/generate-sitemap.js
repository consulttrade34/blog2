import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const siteConfigPath = path.join(projectRoot, 'src', 'config', 'site.ts');
const tutorialsDir = path.join(projectRoot, 'src', 'content', 'tutorials');
const publicDir = path.join(projectRoot, 'public');

function readSiteUrl() {
  if (fs.existsSync(siteConfigPath)) {
    const configSource = fs.readFileSync(siteConfigPath, 'utf8');
    const urlMatch = configSource.match(/url:\s*['"]([^'"]+)['"]/);
    if (urlMatch && urlMatch[1]) {
      return urlMatch[1].replace(/\/$/, '');
    }
  }
  return 'https://example.com';
}

function parseFrontmatterField(rawContent, fieldName) {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return null;
  const endIndex = normalized.indexOf('\n---\n', 4);
  if (endIndex === -1) return null;
  const header = normalized.slice(4, endIndex);
  const regex = new RegExp(`^${fieldName}:\\s*(.+)$`, 'm');
  const match = header.match(regex);
  if (!match) return null;
  return match[1].trim().replace(/^['"]|['"]$/g, '');
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generate() {
  const siteUrl = readSiteUrl();
  const today = new Date().toISOString().slice(0, 10);

  const staticRoutes = [
    { path: '/', changefreq: 'weekly', priority: '1.0', lastmod: today },
    { path: '/tutorials', changefreq: 'weekly', priority: '0.9', lastmod: today },
    { path: '/about', changefreq: 'monthly', priority: '0.6', lastmod: today },
    { path: '/contact', changefreq: 'monthly', priority: '0.5', lastmod: today },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3', lastmod: today },
    { path: '/terms', changefreq: 'yearly', priority: '0.3', lastmod: today },
  ];

  const tutorialEntries = [];
  if (fs.existsSync(tutorialsDir)) {
    const files = fs
      .readdirSync(tutorialsDir)
      .filter((file) => file.endsWith('.md'))
      .sort();

    for (const file of files) {
      const raw = fs.readFileSync(path.join(tutorialsDir, file), 'utf8');
      const slug = parseFrontmatterField(raw, 'slug') || file.replace(/\.md$/, '');
      const updatedDate =
        parseFrontmatterField(raw, 'updatedDate') ||
        parseFrontmatterField(raw, 'date') ||
        today;

      tutorialEntries.push({
        path: `/tutorials/${slug}`,
        changefreq: 'monthly',
        priority: '0.8',
        lastmod: updatedDate,
      });
    }
  }

  const allEntries = [...staticRoutes, ...tutorialEntries];

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allEntries.map(
      (entry) => `  <url>
    <loc>${escapeXml(`${siteUrl}${entry.path}`)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `[sitemap] Generated public/sitemap.xml (${allEntries.length} URLs) and public/robots.txt for ${siteUrl}`
  );
}

generate();
