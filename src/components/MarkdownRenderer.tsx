import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { slugifyHeading } from '../lib/tutorials';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
  /** Optional map tracking heading occurrences across split Markdown chunks */
  headingCounts?: Map<string, number>;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return '';
}

function resolveHeadingId(children: ReactNode, counts: Map<string, number>): string {
  const text = extractNodeText(children);
  const baseId = slugifyHeading(text) || 'section';
  const count = counts.get(baseId) ?? 0;
  counts.set(baseId, count + 1);
  return count === 0 ? baseId : `${baseId}-${count}`;
}

export function MarkdownRenderer({ content, headingCounts }: MarkdownRendererProps) {
  const localCounts = headingCounts ?? new Map<string, number>();

  return (
    <div className="editorial-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
        components={{
          h2({ children, ...props }) {
            const id = resolveHeadingId(children, localCounts);
            return (
              <h2 id={id} {...props}>
                {children}
              </h2>
            );
          },
          h3({ children, ...props }) {
            const id = resolveHeadingId(children, localCounts);
            return (
              <h3 id={id} {...props}>
                {children}
              </h3>
            );
          },
          pre({ children }) {
            let language: string | undefined;
            if (isValidElement<{ className?: string }>(children)) {
              const className = children.props.className ?? '';
              const match = className.match(/language-([a-zA-Z0-9_-]+)/);
              if (match) {
                language = match[1];
              }
            }
            return <CodeBlock language={language}>{children}</CodeBlock>;
          },
          table({ children, ...props }) {
            return (
              <div className="my-6 overflow-x-auto rounded-lg border border-slate-200">
                <table className="my-0!" {...props}>
                  {children}
                </table>
              </div>
            );
          },
          a({ href, children, ...props }) {
            const isExternal =
              typeof href === 'string' &&
              (href.startsWith('http://') || href.startsWith('https://'));
            return (
              <a
                href={href}
                {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
