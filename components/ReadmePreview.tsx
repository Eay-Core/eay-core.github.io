'use client';

import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Copy, FileText } from '@phosphor-icons/react';

interface ReadmePreviewProps {
  filename: string;
  sourceUrl: string;
  markdown: string;
}

type Block =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'blockquote'; text: string }
  | { type: 'hr' }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] };

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  return /^\|?[\s:|\-]+\|?$/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fence = trimmed.match(/^```(\w*)$/);
    if (fence) {
      const lang = fence[1] || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Heading
    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      blocks.push({
        type: 'heading',
        level: heading[1].length as 1 | 2 | 3 | 4,
        text: heading[2].trim(),
      });
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
      continue;
    }

    // GFM table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(raw);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered or ordered list
    const isUl = /^[-*]\s+/.test(trimmed);
    const isOl = /^\d+\.\s+/.test(trimmed);
    if (isUl || isOl) {
      const ordered = isOl;
      const items: string[] = [];
      const matcher = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/;
      while (i < lines.length) {
        const lineTrim = lines[i].trim();
        const m = lineTrim.match(matcher);
        if (!m) break;
        items.push(m[1].trim());
        i += 1;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('#') ||
        next.startsWith('```') ||
        next.startsWith('>') ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(next) ||
        (next.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

const INLINE_PATTERN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

function renderInline(text: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN);
  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-line bg-bg px-1 py-0.5 font-mono text-[11.5px] text-ink break-words"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="text-accent underline decoration-accent/40 underline-offset-2 transition hover:decoration-accent"
        >
          {renderInline(linkMatch[1])}
        </a>
      );
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function ReadmeCodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <div className="my-3 w-full max-w-full overflow-hidden rounded-lg border border-line bg-bg">
      <div className="flex items-center justify-between border-b border-line bg-raised/60 px-3 py-1.5">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-faint">
          {lang}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label="Copy snippet"
          className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10.5px] text-faint transition hover:text-ink"
        >
          {copied ? <Check size={12} className="text-ok" /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="w-full max-w-full overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function ReadmePreview({ filename, sourceUrl, markdown }: ReadmePreviewProps) {
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);

  return (
    <div className="min-w-0 w-full max-w-full overflow-hidden rounded-xl border border-line bg-surface">
      {/* Document chrome header */}
      <div className="flex items-center justify-between gap-3 border-b border-line bg-raised/70 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-ink">
          <FileText size={14} className="shrink-0 text-accent" />
          <span className="truncate font-medium">{filename}</span>
        </div>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-faint transition hover:text-ink"
        >
          <span>Source</span>
          <ArrowUpRight size={12} />
        </a>
      </div>

      {/* Strictly bounded scrollable viewport: never overlaps left rail or sections below */}
      <div className="relative">
        <div
          tabIndex={0}
          aria-label={`${filename} preview`}
          className="max-h-[min(460px,54vh)] w-full max-w-full overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-6"
        >
          <div className="min-w-0 space-y-3 text-[13.5px] leading-relaxed text-muted">
            {blocks.map((block, idx) => {
              switch (block.type) {
                case 'heading': {
                  if (block.level === 1) {
                    return (
                      <h4
                        key={idx}
                        className="border-b border-line pb-2 text-lg font-semibold tracking-tight text-ink"
                      >
                        {renderInline(block.text)}
                      </h4>
                    );
                  }
                  if (block.level === 2) {
                    return (
                      <h5
                        key={idx}
                        className="pt-2 text-sm font-semibold tracking-tight text-ink"
                      >
                        {renderInline(block.text)}
                      </h5>
                    );
                  }
                  return (
                    <h6 key={idx} className="pt-1 text-xs font-semibold uppercase tracking-wide text-faint">
                      {renderInline(block.text)}
                    </h6>
                  );
                }
                case 'paragraph':
                  return (
                    <p key={idx} className="min-w-0 break-words">
                      {renderInline(block.text)}
                    </p>
                  );
                case 'blockquote':
                  return (
                    <blockquote
                      key={idx}
                      className="border-l-2 border-accent/60 bg-bg/60 py-2 pl-3.5 pr-3 text-[13px] text-muted"
                    >
                      {renderInline(block.text)}
                    </blockquote>
                  );
                case 'hr':
                  return <hr key={idx} className="my-4 border-line" />;
                case 'code':
                  return <ReadmeCodeBlock key={idx} lang={block.lang} code={block.code} />;
                case 'list': {
                  const Tag = block.ordered ? 'ol' : 'ul';
                  return (
                    <Tag
                      key={idx}
                      className={`min-w-0 space-y-1.5 pl-5 ${
                        block.ordered ? 'list-decimal' : 'list-disc'
                      }`}
                    >
                      {block.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="break-words pl-0.5 marker:text-faint">
                          {renderInline(item)}
                        </li>
                      ))}
                    </Tag>
                  );
                }
                case 'table':
                  return (
                    <div
                      key={idx}
                      className="my-3 w-full max-w-full overflow-x-auto rounded-lg border border-line"
                    >
                      <table className="w-full min-w-[420px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-line bg-raised/70 text-ink">
                            {block.headers.map((header, hIdx) => (
                              <th key={hIdx} className="whitespace-nowrap px-3 py-2 font-medium">
                                {renderInline(header)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="bg-bg/40">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 align-top text-muted">
                                  {renderInline(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
              }
            })}
          </div>
          {/* Bottom spacer so last line clears the fade gradient */}
          <div className="h-6" aria-hidden="true" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-surface to-transparent"
        />
      </div>
    </div>
  );
}
