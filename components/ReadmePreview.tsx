'use client';

import { Fragment, useMemo, type ReactNode } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { CodeBlock } from '@/components/CodeBlock';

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

export function ReadmePreview({ filename, sourceUrl, markdown }: ReadmePreviewProps) {
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);

  return (
    <div className="min-w-0 space-y-4 leading-relaxed text-muted">
            {blocks.map((block, idx) => {
              switch (block.type) {
                case 'heading': {
                  if (block.level === 1) {
                    return (
                      <h4
                        key={idx}
                        className="text-xl font-medium tracking-[-0.02em] text-ink"
                      >
                        {renderInline(block.text)}
                      </h4>
                    );
                  }
                  if (block.level === 2) {
                    return (
                      <h5
                        key={idx}
                        className="pt-5 text-[17px] font-medium tracking-[-0.01em] text-ink"
                      >
                        {renderInline(block.text)}
                      </h5>
                    );
                  }
                  return (
                    <h6 key={idx} className="pt-2 font-medium text-ink">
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
                      className="border-l border-faint pl-5 text-ink"
                    >
                      {renderInline(block.text)}
                    </blockquote>
                  );
                case 'hr':
                  return <hr key={idx} className="my-4 border-line" />;
                case 'code':
                  return <CodeBlock key={idx} label={block.lang} code={block.code} />;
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
                      className="overflow-x-auto"
                    >
                      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-line text-faint">
                            {block.headers.map((header, hIdx) => (
                              <th key={hIdx} className="whitespace-nowrap py-2.5 pr-6 font-normal">
                                {renderInline(header)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="py-2.5 pr-6 align-top">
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
      <a href={sourceUrl} target="_blank" rel="noreferrer" className="text-link pt-4">
        Read the full {filename} on GitHub
        <ArrowUpRight size={13} />
      </a>
    </div>
  );
}
