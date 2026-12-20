export type FrontmatterValue = string | number | boolean | string[];

export interface ParsedMarkdown {
  data: Record<string, FrontmatterValue>;
  content: string;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
  }
  return trimmed;
}

function parseScalar(raw: string): string | number | boolean {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return unquote(trimmed);
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.trim().slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if ((ch === '"' || ch === "'") && inner[i - 1] !== '\\') {
      if (quote === ch) {
        quote = null;
      } else if (!quote) {
        quote = ch;
      } else {
        current += ch;
      }
    } else if (ch === ',' && !quote) {
      const cleaned = unquote(current);
      if (cleaned) items.push(cleaned);
      current = '';
    } else {
      current += ch;
    }
  }

  const last = unquote(current);
  if (last) items.push(last);
  return items;
}

/**
 * Lightweight, browser-safe YAML frontmatter parser.
 * Avoids Node Buffer polyfill issues with gray-matter in Vite production builds.
 */
export function parseFrontmatter(source: string): ParsedMarkdown {
  const normalized = source.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, content: normalized.trim() };
  }

  const closingIndex = normalized.indexOf('\n---\n', 4);
  if (closingIndex === -1) {
    return { data: {}, content: normalized.trim() };
  }

  const rawHeader = normalized.slice(4, closingIndex);
  const content = normalized.slice(closingIndex + 5).trim();
  const data: Record<string, FrontmatterValue> = {};
  const lines = rawHeader.split('\n');

  let activeArrayKey: string | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }

    if (activeArrayKey && /^\s*-\s+/.test(line)) {
      const itemValue = unquote(line.replace(/^\s*-\s+/, ''));
      const current = data[activeArrayKey];
      if (Array.isArray(current)) {
        current.push(itemValue);
      } else {
        data[activeArrayKey] = [itemValue];
      }
      continue;
    }

    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      activeArrayKey = null;
      continue;
    }

    const [, key, rawValue] = match;
    const trimmedValue = rawValue.trim();

    if (trimmedValue === '') {
      data[key] = [];
      activeArrayKey = key;
    } else if (trimmedValue.startsWith('[') && trimmedValue.endsWith(']')) {
      data[key] = parseInlineArray(trimmedValue);
      activeArrayKey = null;
    } else {
      data[key] = parseScalar(trimmedValue);
      activeArrayKey = null;
    }
  }

  return { data, content };
}
