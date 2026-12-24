import { ArrowDown } from '@phosphor-icons/react/dist/ssr';
import { HeroShowcase } from '@/components/HeroShowcase';
import { Reveal } from '@/components/Reveal';
import { CORE_PUBLIC, DISCORD_URL, PRODUCTS } from '@/lib/content';

const PRIMARY = CORE_PUBLIC
  ? { href: '#install', label: 'Get started' }
  : { href: DISCORD_URL, label: 'Join the Discord' };

const CORE_VERSION = PRODUCTS.find((p) => p.id === 'core')?.version;

export function HeroSection() {
  return (
    <section id="top" className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* The ASCII monogram stands in the space above (small screens) or beside (large) this copy. */}
      <div className="flex min-h-[calc(100svh-4rem)] items-end pb-10 pt-[calc(46svh-4rem)] lg:min-h-[min(calc(100svh-9rem),760px)] lg:items-center lg:py-0">
        <Reveal className="lg:max-w-[52%]">
          <h1 className="text-[clamp(3.5rem,9vw,7rem)] font-medium leading-[0.94] tracking-[-0.055em]">
            Every AI,
            <br />
            yours.
          </h1>
          <p className="mt-8 max-w-[42ch] text-pretty text-lg leading-relaxed text-muted md:text-xl">
            One local Rust daemon for every AI subscription and API key you own. When an account
            hits its limit, the next one answers.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={PRIMARY.href} className="btn-primary px-5 py-3">
              {PRIMARY.label}
            </a>
            <a href="#products" className="text-link">
              See the tools <ArrowDown size={14} />
            </a>
          </div>
          <p className="mt-9 text-sm text-faint">
            eay-core {CORE_VERSION} for macOS, Windows and Linux. Open source, MIT.
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.12} className="relative">
        <HeroShowcase />
      </Reveal>
    </section>
  );
}
