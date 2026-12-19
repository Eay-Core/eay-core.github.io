import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { EAY_MARK_SVG } from '@/components/EayMark';
import { HeroParallaxStage, HeroSpotlight } from '@/components/HeroMotion';
import { Reveal } from '@/components/Reveal';
import { AsciiRoutingField } from '@/components/ascii/AsciiRoutingField';
import { CORE_PUBLIC, DISCORD_URL, HERO_METRICS } from '@/lib/content';

const PRIMARY = CORE_PUBLIC
  ? { href: '#install', label: 'Get started' }
  : { href: DISCORD_URL, label: 'Join the Discord' };

export function HeroSection() {
  return (
    <HeroSpotlight>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 [&>*]:min-w-0">
        <div className="[text-shadow:0_2px_28px_var(--color-bg)]">
          <Reveal immediate delay={0}>
            <div className="theme-pill inline-flex items-center gap-2 border border-line bg-surface/90 px-3 py-1 font-mono text-[11px] text-muted backdrop-blur-sm">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: 'var(--color-ok)' }}
              />
              <span>open-source · local-first rust ecosystem</span>
            </div>
          </Reveal>

          <Reveal immediate delay={0.07}>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tighter md:text-6xl">
              Every AI,
              <br />
              <span className="text-accent">yours.</span>
            </h1>
          </Reveal>

          <Reveal immediate delay={0.14}>
            <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-muted sm:text-lg">
              One local Rust runtime for every AI subscription and API key you own, plus eight open-source tools built on top.
            </p>
          </Reveal>

          <Reveal immediate delay={0.21}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={PRIMARY.href}
                className="theme-pill group inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-accent-ink transition hover:opacity-90 active:scale-[0.97]"
              >
                {PRIMARY.label}
                <ArrowRight
                  size={16}
                  weight="bold"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="#products"
                className="theme-pill inline-flex items-center gap-2 border border-line bg-surface/90 px-5 py-3 text-sm font-medium text-ink transition hover:border-faint hover:bg-raised active:scale-[0.97]"
              >
                Browse 8 products
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal immediate delay={0.12}>
          <HeroParallaxStage>
            <AsciiRoutingField markSvg={EAY_MARK_SVG} />
          </HeroParallaxStage>
        </Reveal>
      </div>

      {/* Concise factual metrics grounded in eay-core */}
      <Reveal immediate delay={0.28}>
        <dl className="mt-14 grid grid-cols-2 gap-3 border-t border-line pt-8 sm:grid-cols-4 sm:gap-6">
          {HERO_METRICS.map((m) => (
            <div key={m.label} className="min-w-0">
              <dt className="font-mono text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {m.value}
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-muted">{m.label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </HeroSpotlight>
  );
}
