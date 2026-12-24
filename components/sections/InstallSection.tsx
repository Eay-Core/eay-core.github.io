'use client';

import { useState } from 'react';
import { CodeBlock } from '@/components/CodeBlock';
import { Tabs } from '@/components/Tabs';
import {
  CORE_PUBLIC,
  DISCORD_URL,
  INSTALL_METHODS,
  SETUP_STEPS,
  type InstallMethodId,
} from '@/lib/content';

export function InstallSection() {
  const [methodId, setMethodId] = useState<InstallMethodId>('homebrew');
  const method = INSTALL_METHODS.find((m) => m.id === methodId) ?? INSTALL_METHODS[0];

  return (
    <section id="install" className="section">
      <h2 className="section-title">Running in three steps.</h2>
      {!CORE_PUBLIC && (
        <p className="section-lead">
          eay-core is in private preview. Ask for early access on{' '}
          <a href={DISCORD_URL} className="text-ink underline underline-offset-4">
            Discord
          </a>
          .
        </p>
      )}

      <ol className="mt-14 divide-y divide-line border-t border-line md:mt-20">
        <Step number={1} title="Install the daemon" body={method.note}>
          <Tabs
            items={INSTALL_METHODS}
            value={methodId}
            onChange={setMethodId}
            label="Install method"
            className="mb-4"
          />
          <CodeBlock label={method.label} code={method.code} />
        </Step>
        {SETUP_STEPS.map((step, i) => (
          <Step key={step.title} number={i + 2} title={step.title} body={step.body}>
            <CodeBlock label="Terminal" code={step.code} />
          </Step>
        ))}
      </ol>
    </section>
  );
}

function Step({
  number,
  title,
  body,
  children,
}: {
  number: number;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-20">
      <div className="flex gap-6">
        <span className="w-3 shrink-0 text-lg tabular-nums text-faint">{number}</span>
        <div>
          <h3 className="text-lg font-medium tracking-[-0.01em]">{title}</h3>
          <p className="mt-2 max-w-[38ch] leading-relaxed text-muted">{body}</p>
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </li>
  );
}
