'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Tabs } from '@/components/Tabs';
import { useSiteTheme } from '@/components/theme/ThemeProvider';
import { PRODUCTS } from '@/lib/content';

const WORKSPACE_VERSION = PRODUCTS.find((p) => p.id === 'workspace')?.version;

const PREVIEWS = [
  { id: 'chat', label: 'Chat', alt: 'Multi-model chat in EAY Workspace' },
  { id: 'tasks', label: 'Tasks', alt: 'Kanban task board in EAY Workspace' },
  { id: 'routing', label: 'Routing', alt: 'Provider accounts and routing in EAY Workspace' },
] as const;

const ACCOUNTS = [
  { id: 'claude', label: 'Claude', alias: 'cc/auto', icon: '/providers/claude.png' },
  { id: 'codex', label: 'Codex', alias: 'cx/auto', icon: '/providers/codex.png' },
  { id: 'gemini', label: 'Gemini', alias: 'gc/auto', icon: '/providers/gemini-cli.png' },
  { id: 'ollama', label: 'Ollama', alias: 'ol/auto', icon: '/providers/ollama.png' },
];

export function HeroShowcase() {
  const { theme } = useSiteTheme();
  const [previewId, setPreviewId] = useState<(typeof PREVIEWS)[number]['id']>('chat');
  const [limited, setLimited] = useState(0);

  const preview = PREVIEWS.find((p) => p.id === previewId) ?? PREVIEWS[0];
  const src = `/products/workspace-${preview.id}-${theme}.png`;
  const active = ACCOUNTS[limited];

  return (
    <div className="overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
      <div className="flex items-center justify-between gap-6 border-b border-line px-5">
        <p className="hidden text-sm text-muted sm:block">
          eay-workspace <span className="ml-1.5 text-faint">{WORKSPACE_VERSION}</span>
        </p>
        <Tabs items={PREVIEWS} value={previewId} onChange={setPreviewId} label="Workspace preview" />
      </div>

      <div className="relative aspect-[16/10] bg-bg">
        <AnimatePresence initial={false}>
          <motion.img
            key={src}
            src={src}
            alt={preview.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        </AnimatePresence>
      </div>

      {/* Failover, shown instead of explained */}
      <div className="flex flex-col gap-5 border-t border-line px-5 py-5 md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {ACCOUNTS.map((account, i) => (
            <li
              key={account.id}
              className={`flex items-center gap-2 text-sm transition-opacity duration-300 ${
                i === limited ? 'text-ink' : i < limited ? 'text-faint line-through' : 'text-faint'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                  i === limited ? 'bg-accent' : i < limited ? 'bg-warn' : 'bg-line'
                }`}
              />
              <img
                src={account.icon}
                alt=""
                width={16}
                height={16}
                className={`h-4 w-4 rounded-sm bg-white object-contain transition-opacity duration-300 ${
                  i === limited ? '' : 'opacity-50'
                }`}
              />
              {account.label}
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-6">
          <p className="text-sm text-muted" aria-live="polite">
            {active ? (
              <>
                Answered by <span className="font-mono text-[13px] text-ink">{active.alias}</span>
              </>
            ) : (
              'All accounts are cooling down'
            )}
          </p>
          <button
            type="button"
            onClick={() => setLimited((n) => (n >= ACCOUNTS.length ? 0 : n + 1))}
            className="btn-quiet shrink-0 cursor-pointer"
          >
            {active ? 'Simulate 429' : 'Start again'}
          </button>
        </div>
      </div>
    </div>
  );
}
