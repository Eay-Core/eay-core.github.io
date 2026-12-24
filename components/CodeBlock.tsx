'use client';

import { useState } from 'react';
import { Check, Copy } from '@phosphor-icons/react/dist/ssr';

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: text remains selectable.
    }
  };

  return (
    <div className="min-w-0 rounded-xl bg-surface ring-1 ring-inset ring-line">
      <div className="flex items-center justify-between gap-3 pl-5 pr-2.5 pt-2.5">
        <span className="truncate text-xs text-faint">{label}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'Copied' : 'Copy code'}
          className="cursor-pointer rounded-md p-2 text-faint transition-colors duration-200 hover:bg-raised hover:text-ink"
        >
          {copied ? <Check size={15} className="text-ok" /> : <Copy size={15} />}
        </button>
      </div>
      <pre className="overflow-x-auto px-5 pb-5 pt-1.5 font-mono text-[12.5px] leading-[1.75] text-ink/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}
