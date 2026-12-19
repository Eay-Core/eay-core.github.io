import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { EAY_MARK_SVG } from '@/components/EayMark';
import { HeroParallaxStage, HeroSpotlight } from '@/components/HeroMotion';
import { HeroShowcase } from '@/components/HeroShowcase';
import { Reveal } from '@/components/Reveal';
import { CORE_PUBLIC, DISCORD_URL, HERO_METRICS } from '@/lib/content';

const PRIMARY = CORE_PUBLIC
  ? { href: '#install', label: 'Get started' }
  : { href: DISCORD_URL, label: 'Join the Discord' };

export function HeroSection() {
  return (
    <HeroSpotlight>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-12 [&>*]:min-w-0">
        {/* Left: sculptural headline with soft readability halo over the ASCII monogram */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10 rounded-full opacity-80"
            style={{
              background:
                'radial-gradient(ellipse at 32% 52%, color-mix(in srgb, var(--color-bg) 78%, transparent) 0%, transparent 72%)',
            }}
          />

          <Reveal immediate delay={0}>
            <div className="theme-pill inline-flex items-center gap-2 border border-line bg-bg/75 px-3 py-1 font-mono text-[11px] text-muted backdrop-blur-md">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ background: 'var(--color-ok)' }}
              />
              <span>local-first · rust · open source</span>
            </div>
          </Reveal>

          <Reveal immediate delay={0.07}>
            <h1 className="mt-6 text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-[4.35rem]">
              <span className="block bg-gradient-to-b from-ink to-ink/70 bg-clip-text text-transparent">
                Every AI,
              </span>
              <span
                className="mt-0.5 block bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(105deg, color-mix(in srgb, var(--color-accent) 72%, var(--color-ink)) 0%, var(--color-accent) 48%, color-mix(in srgb, var(--color-accent) 78%, #9a3412) 100%)',
                }}
              >
                yours.
              </span>
            </h1>
          </Reveal>

          <Reveal immediate delay={0.14}>
            <p className="mt-5 max-w-[40ch] text-base leading-relaxed text-ink/80 sm:text-[17px]">
              One local Rust daemon unifying every AI subscription and API key you own, with{' '}
              <span className="font-medium text-ink">instant 429 failover</span> and eight native tools built on top.
            </p>
          </Reveal>

          <Reveal immediate delay={0.21}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={PRIMARY.href}
                className="theme-pill group inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-accent-ink shadow-[0_8px_30px_-10px_color-mix(in_srgb,var(--color-accent)_65%,transparent)] transition hover:opacity-90 active:scale-[0.97]"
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
                className="theme-pill inline-flex items-center gap-2 border border-line bg-bg/75 px-5 py-3 text-sm font-medium text-ink backdrop-blur-md transition hover:border-faint hover:bg-raised active:scale-[0.97]"
              >
                Explore 8 products
              </a>
            </div>
          </Reveal>
        </div>

        {/* Right: real desktop app preview + interactive live failover bar */}
        <Reveal immediate delay={0.12}>
          <HeroParallaxStage>
            <HeroShowcase markSvg={EAY_MARK_SVG} />
          </HeroParallaxStage>
        </Reveal>
      </div>

      {/* Crisp factual metrics grounded in eay-core */}
      <Reveal immediate delay={0.28}>
        <dl className="mt-14 grid grid-cols-2 gap-4 border-t border-line pt-8 sm:grid-cols-4 sm:gap-6">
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
