'use client';

import { useState } from 'react';
import { Tabs } from '@/components/Tabs';
import { PROVIDERS, WORKS_WITH, type ProviderCategory } from '@/lib/content';

const TABS: { id: ProviderCategory; label: string }[] = [
  { id: 'oauth', label: 'Subscriptions' },
  { id: 'api', label: 'API keys and local' },
  { id: 'media', label: 'Search and media' },
];

export function WorksWithSection() {
  const [category, setCategory] = useState<ProviderCategory>('oauth');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyModelId = async (id: string, alias: string) => {
    try {
      await navigator.clipboard.writeText(`${alias}/auto`);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1300);
    } catch {
      // Clipboard blocked: the id stays visible next to the name.
    }
  };

  return (
    <section id="providers" className="section">
      <h2 className="section-title max-w-[17ch]">Bring what you already pay for.</h2>
      <p className="section-lead">
        19 subscription logins and 70+ providers behind one address. Pick one to copy its model id.
      </p>

      <Tabs
        items={TABS}
        value={category}
        onChange={setCategory}
        label="Provider type"
        className="mt-12 border-b border-line"
      />

      {/* Fixed minimum height so switching tabs does not move the page. */}
      <ul className="mt-4 grid content-start gap-x-12 sm:grid-cols-2 lg:min-h-[440px] lg:grid-cols-3">
        {PROVIDERS.filter((p) => p.category === category).map((provider) => (
          <li key={provider.id}>
            <button
              type="button"
              onClick={() => copyModelId(provider.id, provider.alias)}
              className="group flex w-full cursor-pointer items-center gap-3.5 border-b border-line/70 py-3.5 text-left transition-colors duration-200 hover:border-faint"
            >
              <img
                src={provider.icon}
                alt=""
                width={24}
                height={24}
                loading="lazy"
                className="h-6 w-6 shrink-0 rounded-md bg-white object-contain p-0.5"
              />
              <span className="flex-1 truncate text-[15px]">{provider.name}</span>
              <span
                className={`font-mono text-xs transition-colors duration-200 ${
                  copiedId === provider.id ? 'text-ok' : 'text-faint group-hover:text-ink'
                }`}
              >
                {copiedId === provider.id ? 'copied' : `${provider.alias}/auto`}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-16 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-muted">Works unchanged with your tools</p>
        <ul className="flex flex-wrap gap-4">
          {WORKS_WITH.map((tool) => (
            <li key={tool.name}>
              <img
                src={tool.icon}
                alt={tool.name}
                title={tool.name}
                width={36}
                height={36}
                loading="lazy"
                className="h-9 w-9 rounded-[10px] bg-white object-contain p-1"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
