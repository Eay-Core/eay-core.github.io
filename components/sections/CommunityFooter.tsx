import { EayMark } from '@/components/EayMark';
import { DISCORD_URL, DOCS_URL, ORG_URL } from '@/lib/content';

export function CommunitySection() {
  return (
    <section className="section flex flex-col items-start justify-center gap-10 lg:min-h-[80svh]">
      <div className="lg:max-w-[50%]">
        <h2 className="section-title">Build it with us.</h2>
        <p className="section-lead">
          Questions, provider setups, bug reports and release notes all live in the community.
        </p>
      </div>
      <div className="flex shrink-0 gap-3">
        <a href={DISCORD_URL} className="btn-primary px-5 py-3">
          Join the Discord
        </a>
        <a href={ORG_URL} className="btn-quiet px-5 py-3">
          GitHub
        </a>
      </div>
    </section>
  );
}

export function FooterSection() {
  return (
    <footer className="relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-5 pb-12 pt-4 text-sm text-faint sm:px-8 md:flex-row md:items-center md:justify-between">
      <span className="flex items-center gap-2.5 text-muted">
        <EayMark className="h-6 w-6" /> Every AI, yours.
      </span>
      <span>Product names and logos belong to their owners.</span>
      <span className="flex gap-6">
        <a href={DOCS_URL} className="text-link">
          Docs
        </a>
        <a href={`${ORG_URL}/eay-core/blob/main/LICENSE`} className="text-link">
          MIT License
        </a>
      </span>
    </footer>
  );
}
