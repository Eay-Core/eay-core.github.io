'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { CodeBlock } from '@/components/CodeBlock';
import { Tabs } from '@/components/Tabs';
import { CAPABILITIES, type CapabilityId } from '@/lib/content';

const TABS = CAPABILITIES.map((c) => ({ id: c.id, label: c.tab }));

export function CapabilitiesSection() {
  const [activeId, setActiveId] = useState<CapabilityId>('routing');
  const active = CAPABILITIES.find((c) => c.id === activeId) ?? CAPABILITIES[0];

  return (
    <section id="capabilities" className="section">
      <h2 className="section-title max-w-[16ch]">Built in Rust. Local by default.</h2>

      <Tabs
        items={TABS}
        value={activeId}
        onChange={setActiveId}
        label="eay-core capabilities"
        className="mt-12 border-b border-line"
      />

      <motion.div
        key={active.id}
        role="tabpanel"
        aria-label={active.tab}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="grid gap-12 pt-12 lg:min-h-[480px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20"
      >
        <div>
          <h3 className="text-balance text-2xl font-medium leading-snug tracking-[-0.02em]">
            {active.title}
          </h3>
          <p className="mt-5 leading-relaxed text-muted">{active.summary}</p>
        </div>
        <div className="min-w-0">
          <CodeBlock label={active.snippetLabel} code={active.snippet} />
          <ul className="mt-6 divide-y divide-line text-[15px] text-muted">
            {active.bullets.map((bullet) => (
              <li key={bullet} className="py-3.5">
                {bullet}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
