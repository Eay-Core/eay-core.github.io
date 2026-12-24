import { DiscordLogo, GithubLogo } from '@phosphor-icons/react/dist/ssr';
import { EayMark } from '@/components/EayMark';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { DISCORD_URL, DOCS_URL, ORG_URL } from '@/lib/content';

const LINKS = [
  { href: '#products', label: 'Tools' },
  { href: '#providers', label: 'Providers' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#install', label: 'Quick start' },
  { href: DOCS_URL, label: 'Docs' },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-xl">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8"
        aria-label="Main"
      >
        <a href="#top" className="flex items-center gap-2.5 font-medium">
          <EayMark className="h-7 w-7" />
          EAY
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-link">
              {link.label}
            </a>
          ))}
        </div>

        <div className="-mr-2 flex items-center">
          <ThemeSwitcher />
          <a
            href={ORG_URL}
            aria-label="GitHub"
            className="rounded-lg p-2 text-faint transition-colors duration-200 hover:text-ink"
          >
            <GithubLogo size={18} />
          </a>
          <a
            href={DISCORD_URL}
            aria-label="Discord"
            className="rounded-lg p-2 text-faint transition-colors duration-200 hover:text-ink"
          >
            <DiscordLogo size={18} />
          </a>
        </div>
      </nav>
    </header>
  );
}
