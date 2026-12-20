import { parseFrontmatter } from './frontmatter';
import { siteConfig } from '../config/site';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Tutorial {
  title: string;
  slug: string;
  date: string;
  updatedDate: string;
  category: string;
  tags: string[];
  summary: string;
  readingTime: string;
  author: string;
  featured: boolean;
  coverImage?: string;
  content: string;
  toc: TocHeading[];
}

const rawMarkdownFiles = import.meta.glob<string>('../content/tutorials/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

export function extractToc(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let inCodeFence = false;
  const seenIds = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const text = stripInlineMarkdown(match[2]);
    const baseId = slugifyHeading(text) || 'section';
    const count = seenIds.get(baseId) ?? 0;
    seenIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    headings.push({ id, text, level });
  }

  return headings;
}

function estimateReadingTime(content: string): string {
  const words = content
    .replace(/```[\s\S]*?```/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));
  return `${minutes} min read`;
}

function getString(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function getTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function parseTutorialFile(filePath: string, raw: string): Tutorial {
  const { data, content } = parseFrontmatter(raw);
  const fileName = filePath.split('/').pop()?.replace(/\.md$/, '') ?? 'tutorial';
  const slug = getString(data.slug, fileName);
  const date = getString(data.date, new Date().toISOString().slice(0, 10));

  return {
    title: getString(data.title, fileName),
    slug,
    date,
    updatedDate: getString(data.updatedDate, date),
    category: getString(data.category, 'Web Development'),
    tags: getTags(data.tags),
    summary: getString(data.summary, ''),
    readingTime: getString(data.readingTime, estimateReadingTime(content)),
    author: getString(data.author, siteConfig.author.name),
    featured: data.featured === true || data.featured === 'true',
    coverImage: typeof data.coverImage === 'string' ? data.coverImage : undefined,
    content,
    toc: extractToc(content),
  };
}

const allTutorials: Tutorial[] = Object.entries(rawMarkdownFiles)
  .map(([path, raw]) => parseTutorialFile(path, raw))
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export function getAllTutorials(): Tutorial[] {
  return allTutorials;
}

export function getTutorialBySlug(slug: string): Tutorial | undefined {
  return allTutorials.find((tutorial) => tutorial.slug === slug);
}

export function getFeaturedTutorials(): Tutorial[] {
  const featured = allTutorials.filter((tutorial) => tutorial.featured);
  return featured.length > 0 ? featured : allTutorials.slice(0, 2);
}

export function getRelatedTutorials(current: Tutorial, limit = 3): Tutorial[] {
  return allTutorials
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === current.category) score += 3;
      const sharedTags = candidate.tags.filter((tag) => current.tags.includes(tag)).length;
      score += sharedTags * 2;
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.candidate.date).getTime() - new Date(a.candidate.date).getTime();
    })
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function getCategoriesWithCounts(): Array<{
  name: string;
  slug: string;
  description: string;
  count: number;
}> {
  const configured = siteConfig.categories.map((cat) => ({
    ...cat,
    count: allTutorials.filter((tutorial) => tutorial.category === cat.name).length,
  }));

  const extras: Array<{ name: string; slug: string; description: string; count: number }> = [];
  for (const tutorial of allTutorials) {
    const known = configured.some((cat) => cat.name === tutorial.category);
    if (!known) {
      const existing = extras.find((cat) => cat.name === tutorial.category);
      if (existing) {
        existing.count += 1;
      } else {
        extras.push({
          name: tutorial.category,
          slug: slugifyHeading(tutorial.category),
          description: `Technical guides and references on ${tutorial.category}.`,
          count: 1,
        });
      }
    }
  }

  return [...configured, ...extras];
}

export function formatTutorialDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/**
 * Splits a Markdown document cleanly on an H2 heading outside code fences
 * so a mid-article ad unit renders cleanly between major sections without interrupting prose or code.
 */
export function splitMarkdownForAdSlot(markdown: string): [string, string] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const h2LineIndices: number[] = [];
  let inCodeFence = false;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (!inCodeFence && /^##\s+/.test(lines[i])) {
      h2LineIndices.push(i);
    }
  }

  if (h2LineIndices.length < 3) {
    return [markdown, ''];
  }

  const splitHeadingIdx = h2LineIndices[Math.floor(h2LineIndices.length / 2)];
  return [
    lines.slice(0, splitHeadingIdx).join('\n').trim(),
    lines.slice(splitHeadingIdx).join('\n').trim(),
  ];
}
