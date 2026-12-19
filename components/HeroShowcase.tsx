'use client';

import { useState } from 'react';
import { ArrowClockwise, ArrowRight, Lightning } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteTheme } from '@/components/theme/ThemeProvider';

interface PreviewTab {
  id: 'workspace' | 'tasks' | 'routing';
  label: string;
  dark: string;
  light: string;
  alt: string;
}

const PREVIEW_TABS: PreviewTab[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    dark: '/products/workspace-chat-dark.png',
    light: '/products/workspace-chat-light.png',
    alt: 'EAY Workspace multi-model chat with live reasoning trace',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    dark: '/products/workspace-tasks-dark.png',
    light: '/products/workspace-tasks-light.png',
    alt: 'EAY Workspace Kanban task board synced with git worktrees',
  },
  {
    id: 'routing',
    label: 'Routing',
    dark: '/products/workspace-routing-dark.png',
    light: '/products/workspace-routing-light.png',
    alt: 'EAY Workspace provider accounts and automatic failover routing',
  },
];

interface Upstream {
  id: string;
  label: string;
  alias: string;
  icon: string;
  latencyMs: number;
}

const UPSTREAMS: Upstream[] = [
  { id: 'claude', label: 'Claude', alias: 'cc/auto', icon: '/providers/claude.png', latencyMs: 14 },
  { id: 'codex', label: 'Codex', alias: 'cx/auto', icon: '/providers/codex.png', latencyMs: 18 },
  { id: 'gemini', label: 'Gemini', alias: 'gc/auto', icon: '/providers/gemini-cli.png', latencyMs: 12 },
  { id: 'ollama', label: 'Ollama', alias: 'ol/auto', icon: '/providers/ollama.png', latencyMs: 6 },
];

export function HeroShowcase({ markSvg }: { markSvg: string }) {
  const { theme } = useSiteTheme();
  const [activeTab, setActiveTab] = useState<PreviewTab['id']>('workspace');
  const [cooledIds, setCooledIds] = useState<string[]>([]);
  const [pulseKey, setPulseKey] = useState(0);

  const tab = PREVIEW_TABS.find((t) => t.id === activeTab) ?? PREVIEW_TABS[0];
  const imgSrc = theme === 'light' ? tab.light : tab.dark;

  const activeUpstream = UPSTREAMS.find((u) => !cooledIds.includes(u.id)) ?? null;

  const triggerFailover = () => {
    setPulseKey((k) => k + 1);
    if (!activeUpstream) {
      setCooledIds([]);
      return;
    }
    setCooledIds((prev) => [...prev, activeUpstream.id]);
  };

  const resetPool = () => {
    setCooledIds([]);
    setPulseKey((k) => k + 1);
  };

  return (
    <div className="theme-card relative overflow-hidden border border-line bg-surface/95 shadow-[0_24px_80px_-28px_rgba(0,0,0,0.65)] backdrop-blur-md">
      {/* Crisp desktop window chrome with real view switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-raised/70 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
          </div>
          <span className="font-mono text-[11px] font-medium text-ink">eay-workspace</span>
          <span className="hidden rounded border border-line bg-bg/70 px-1.5 py-0.5 font-mono text-[10px] text-faint sm:inline">
            v0.9.1
          </span>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-line bg-bg/70 p-0.5" role="tablist" aria-label="Workspace preview">
          {PREVIEW_TABS.map((item) => {
            const selected = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(item.id)}
                className={`relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-[10.5px] transition-colors ${
                  selected ? 'text-ink font-medium' : 'text-faint hover:text-ink'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="hero-preview-tab"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-md border border-line bg-surface"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real dark/light desktop app screenshot */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={imgSrc}
            src={imgSrc}
            alt={tab.alt}
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full object-cover object-top"
          />
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-surface/95 via-surface/35 to-transparent"
        />
      </div>

      {/* Compact live failover bar: explains EAY's core promise in 1 glance */}
      <div className="border-t border-line bg-surface/95 px-3.5 py-3 sm:px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Live route chain */}
          <div className="flex min-w-0 flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg px-2 py-1 text-ink">
              <span
                className="eay-mark inline-block h-3.5 w-3.5 shrink-0"
                dangerouslySetInnerHTML={{ __html: markSvg }}
              />
              <span>auto</span>
            </span>

            <ArrowRight size={12} className="shrink-0 text-faint" />

            <div className="flex flex-wrap items-center gap-1.5">
              {UPSTREAMS.map((u) => {
                const cooled = cooledIds.includes(u.id);
                const isActive = activeUpstream?.id === u.id;
                return (
                  <motion.span
                    key={`${u.id}-${isActive ? pulseKey : 's'}`}
                    animate={
                      isActive
                        ? { scale: [0.95, 1.03, 1], opacity: 1 }
                        : { scale: 1, opacity: cooled ? 0.45 : 0.7 }
                    }
                    transition={{ duration: 0.24 }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition-colors ${
                      isActive
                        ? 'border-accent/60 bg-accent-soft text-ink'
                        : cooled
                          ? 'border-warn/40 bg-bg text-warn line-through'
                          : 'border-line bg-bg text-muted'
                    }`}
                  >
                    <img
                      src={u.icon}
                      alt=""
                      width={13}
                      height={13}
                      className="h-3.5 w-3.5 shrink-0 rounded-sm object-contain"
                    />
                    <span className="hidden sm:inline">{u.label}</span>
                  </motion.span>
                );
              })}
            </div>
          </div>

          {/* Interactive failover trigger */}
          <div className="flex shrink-0 items-center gap-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={triggerFailover}
              className="theme-pill inline-flex cursor-pointer items-center gap-1.5 border border-accent/45 bg-accent-soft px-2.5 py-1.5 font-mono text-[11px] font-medium text-accent transition hover:border-accent"
            >
              <Lightning size={12} weight="fill" />
              <span>{activeUpstream ? 'Simulate 429' : 'Restore pool'}</span>
            </motion.button>
            {cooledIds.length > 0 && activeUpstream && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={resetPool}
                aria-label="Reset provider pool"
                className="theme-pill inline-flex cursor-pointer items-center border border-line bg-bg p-1.5 text-muted transition hover:text-ink"
              >
                <ArrowClockwise size={12} />
              </motion.button>
            )}
          </div>
        </div>

        {/* Crisp 1-line live route telemetry */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/70 pt-2 font-mono text-[10.5px]">
          <span className="flex min-w-0 items-center gap-2 truncate text-muted">
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: activeUpstream ? 'var(--color-ok)' : 'var(--color-warn)' }}
            />
            {activeUpstream ? (
              <span className="truncate">
                200 OK · routed to{' '}
                <span className="text-ink">{activeUpstream.alias}</span>
                {cooledIds.length > 0 ? ` after ${cooledIds.length}x 429 failover` : ''}
              </span>
            ) : (
              <span className="truncate text-warn">
                All accounts cooling down · click Restore pool
              </span>
            )}
          </span>
          <span className="shrink-0 text-faint">
            {activeUpstream ? `${activeUpstream.latencyMs}ms · local` : '127.0.0.1:20129'}
          </span>
        </div>
      </div>
    </div>
  );
}
