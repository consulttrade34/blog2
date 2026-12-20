import { useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  language?: string;
  children: ReactNode;
}

const LANGUAGE_LABELS: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  jsx: 'JSX',
  bash: 'Bash',
  sh: 'Shell',
  nginx: 'Nginx',
  yaml: 'YAML',
  yml: 'YAML',
  html: 'HTML',
  xml: 'XML',
  css: 'CSS',
  json: 'JSON',
  md: 'Markdown',
  plaintext: 'Text',
};

export function CodeBlock({ language, children }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const [copied, setCopied] = useState(false);

  const normalizedLang = (language ?? '').toLowerCase().trim();
  const displayLabel = LANGUAGE_LABELS[normalizedLang] ?? (normalizedLang || 'Code');

  async function handleCopy() {
    const rawText = preRef.current?.innerText ?? '';
    if (!rawText) return;

    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = rawText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="code-block-surface my-6 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-4 py-2">
        <span className="font-mono text-xs font-medium text-slate-400">
          {displayLabel}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[30px] items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
          aria-label={copied ? 'Code copied' : 'Copy code to clipboard'}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre ref={preRef} className="m-0 font-mono text-sm leading-relaxed text-slate-200">
          {children}
        </pre>
      </div>
    </div>
  );
}
