'use client';

import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ArrowsOutSimple,
  Broom,
  Browser,
  Cube,
  Database,
  DownloadSimple,
  FileText,
  GithubLogo,
  Globe,
  HardDrives,
  Images,
  Sword,
  Terminal,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { ReadmePreview } from '@/components/ReadmePreview';
import { Reveal } from '@/components/Reveal';
import { useSiteTheme } from '@/components/theme/ThemeProvider';
import { PRODUCTS, type ProductCategory, type ProductId } from '@/lib/content';
import { PRODUCT_READMES } from '@/lib/readmes';

const PRODUCT_ICON: Record<ProductId, React.ComponentType<{ size?: number; className?: string }>> = {
  core: HardDrives,
  workspace: Browser,
  code: Terminal,
  battle: Sword,
  eayui: Cube,
  sweep: Broom,
  scraper: Globe,
  scrapy: Database,
};

const CATEGORY_TABS: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI Stack' },
  { id: 'rust', label: 'Rust UI' },
  { id: 'data', label: 'Data' },
];

export function ProductsSection() {
  const { theme } = useSiteTheme();
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [activeId, setActiveId] = useState<ProductId>('workspace');
  const [shotIdx, setShotIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'screenshots' | 'readme'>('screenshots');
  const [zoomedShot, setZoomedShot] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const visibleProducts =
    category === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
  const activeProduct =
    visibleProducts.find((p) => p.id === activeId) ?? visibleProducts[0] ?? PRODUCTS[0];
  const activeReadme = PRODUCT_READMES[activeProduct.id];
  const hasShots = (activeProduct.screenshots?.length ?? 0) > 0;
  const effectiveView = hasShots ? viewMode : 'readme';

  useEffect(() => {
    setShotIdx(0);
    setViewMode((activeProduct.screenshots?.length ?? 0) > 0 ? 'screenshots' : 'readme');
  }, [activeProduct.id, activeProduct.screenshots?.length]);

  useEffect(() => {
    if (!zoomedShot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedShot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedShot]);

  const activeShots = activeProduct.screenshots ?? [];
  const currentShot = activeShots[shotIdx] ?? activeShots[0];
  const shotSrc = currentShot ? (theme === 'light' ? currentShot.light : currentShot.dark) : null;

  return (
    <section id="products" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 md:py-28">
      <Reveal>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Products</h2>
            <p className="mt-2 max-w-[46ch] text-sm text-muted sm:text-base">
              Eight open-source tools built to run locally.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter products">
            {CATEGORY_TABS.map((tab) => {
              const selected = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setCategory(tab.id);
                    const nextList =
                      tab.id === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === tab.id);
                    if (nextList.length > 0 && !nextList.some((p) => p.id === activeId)) {
                      setActiveId(nextList[0].id);
                    }
                  }}
                  className={`theme-pill relative cursor-pointer border px-3 py-1 font-mono text-xs transition-colors ${
                    selected
                      ? 'border-accent text-accent-ink font-medium'
                      : 'border-line bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="product-category-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="theme-pill absolute inset-0 bg-accent"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Split index + detail view: clean, scannable, zero stacked card clutter */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 [&>*]:min-w-0">
        {/* Left: minimalist product index */}
        <nav
          aria-label="Product directory"
          className="divide-y divide-line border-y border-line lg:self-start"
        >
          {visibleProducts.map((p) => {
            const Icon = PRODUCT_ICON[p.id];
            const selected = p.id === activeProduct.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                aria-pressed={selected}
                className={`group relative flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 pl-3 text-left transition-colors ${
                  selected ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="product-active-bar"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-accent"
                  />
                )}
                <div className="flex min-w-0 items-center gap-3">
                  {p.mark ? (
                    <img
                      src={p.mark}
                      alt=""
                      width={20}
                      height={20}
                      className="h-5 w-5 shrink-0 rounded object-contain"
                    />
                  ) : (
                    <Icon
                      size={18}
                      className={selected ? 'shrink-0 text-accent' : 'shrink-0 text-faint group-hover:text-ink'}
                    />
                  )}
                  <div className="min-w-0">
                    <div className={`truncate font-mono text-sm ${selected ? 'font-medium text-ink' : ''}`}>
                      {p.name}
                    </div>
                    <div className="truncate text-[11px] text-faint">{p.role}</div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {p.downloads && (
                    <DownloadSimple
                      size={13}
                      className={selected ? 'text-accent' : 'text-faint'}
                      aria-label="Downloadable"
                    />
                  )}
                  {p.version && (
                    <span className="font-mono text-[10px] text-faint">{p.version}</span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Right: calm, spacious product detail */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={activeProduct.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            aria-label={`${activeProduct.name} details`}
            className="min-w-0 overflow-x-hidden space-y-6"
          >
            {/* Header row */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  {activeProduct.mark && (
                    <img
                      src={activeProduct.mark}
                      alt={`${activeProduct.name} logo`}
                      width={26}
                      height={26}
                      className="h-6 w-6 rounded object-contain"
                    />
                  )}
                  <h3 className="font-mono text-2xl font-medium tracking-tight text-ink">
                    {activeProduct.name}
                  </h3>
                  {activeProduct.version && (
                    <span className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
                      {activeProduct.version}
                    </span>
                  )}
                </div>
                <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-muted">
                  {activeProduct.summary}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {activeProduct.liveUrl && (
                  <a
                    href={activeProduct.liveUrl.href}
                    target="_blank"
                    rel="noreferrer"
                    className="theme-pill inline-flex items-center gap-1.5 bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-ink transition hover:opacity-90"
                  >
                    <span>{activeProduct.liveUrl.label}</span>
                    <ArrowUpRight size={13} weight="bold" />
                  </a>
                )}
                <a
                  href={activeProduct.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-pill inline-flex items-center gap-1.5 border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-accent hover:text-accent"
                >
                  <GithubLogo size={14} />
                  <span>GitHub</span>
                </a>
              </div>
            </div>

            {/* Direct downloads (replaces git clone!) */}
            {activeProduct.downloads && activeProduct.downloads.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeProduct.downloads.map((dl) => (
                  <motion.a
                    key={dl.href}
                    href={dl.href}
                    whileHover={{ y: -1.5 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                    className="theme-pill inline-flex items-center gap-2 border border-line bg-surface px-3.5 py-2 text-xs text-ink transition-colors hover:border-accent hover:bg-raised"
                  >
                    <DownloadSimple size={14} className="text-accent" />
                    <span className="font-medium">{dl.label}</span>
                    {dl.meta && <span className="font-mono text-[10.5px] text-faint">{dl.meta}</span>}
                  </motion.a>
                ))}
                {activeProduct.releasesUrl && (
                  <a
                    href={activeProduct.releasesUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 font-mono text-[11px] text-faint transition hover:text-ink"
                  >
                    All files →
                  </a>
                )}
              </div>
            )}

            {/* Preview mode toggle when a product has real screenshots */}
            {hasShots && (
              <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                <div
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface p-1"
                  role="tablist"
                  aria-label="Preview mode"
                >
                  {(
                    [
                      { id: 'screenshots', label: 'Screenshots', Icon: Images },
                      { id: 'readme', label: activeReadme.filename, Icon: FileText },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = effectiveView === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setViewMode(id)}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          active ? 'text-ink font-medium' : 'text-faint hover:text-ink'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="product-preview-mode"
                            transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                            className="absolute inset-0 rounded-md border border-line bg-raised"
                          />
                        )}
                        <Icon size={12} className={`relative z-10 ${active ? 'text-accent' : ''}`} />
                        <span className="relative z-10">{label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="hidden font-mono text-[11px] text-faint sm:inline">
                  {activeProduct.stack}
                </span>
              </div>
            )}

            {/* Real screenshot showcase OR strictly contained README preview */}
            {effectiveView === 'screenshots' && currentShot && shotSrc ? (
              <div className="min-w-0 space-y-3">
                <div className="group relative overflow-hidden rounded-xl border border-line bg-surface">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`${activeProduct.id}-${shotSrc}`}
                      src={shotSrc}
                      alt={`${activeProduct.name} ${currentShot.label}`}
                      initial={{ opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.01 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() =>
                        setZoomedShot({
                          src: shotSrc,
                          alt: `${activeProduct.name} ${currentShot.label}`,
                          caption: currentShot.caption,
                        })
                      }
                      className="block w-full cursor-zoom-in object-cover"
                    />
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() =>
                      setZoomedShot({
                        src: shotSrc,
                        alt: `${activeProduct.name} ${currentShot.label}`,
                        caption: currentShot.caption,
                      })
                    }
                    aria-label={`Zoom ${currentShot.label} screenshot`}
                    className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-bg/85 px-2 py-1 font-mono text-[10.5px] text-ink opacity-90 backdrop-blur-sm transition hover:border-accent"
                  >
                    <ArrowsOutSimple size={12} />
                    <span>Zoom</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1" role="tablist" aria-label="Product screenshots">
                    {activeShots.map((shot, idx) => {
                      const active = idx === shotIdx;
                      return (
                        <button
                          key={shot.label}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setShotIdx(idx)}
                          className={`relative cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            active
                              ? 'border-accent text-accent font-medium'
                              : 'border-line bg-surface text-faint hover:text-ink'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="product-shot-pill"
                              transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                              className="absolute inset-0 rounded bg-accent-soft"
                            />
                          )}
                          <span className="relative z-10">{shot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-faint sm:text-right">{currentShot.caption}</p>
                </div>
              </div>
            ) : (
              <div className="min-w-0 space-y-3">
                <ReadmePreview
                  filename={activeReadme.filename}
                  sourceUrl={activeReadme.sourceUrl}
                  markdown={activeReadme.markdown}
                />
                {!hasShots && (
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-faint">
                    <span>{activeProduct.stack}</span>
                    <span>Scroll preview to read</span>
                  </div>
                )}
              </div>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Fullscreen screenshot lightbox */}
      <AnimatePresence>
        {zoomedShot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label={zoomedShot.alt}
            onClick={() => setZoomedShot(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <button
              type="button"
              onClick={() => setZoomedShot(null)}
              aria-label="Close screenshot preview"
              className="fixed right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition hover:bg-black"
            >
              <X size={18} />
            </button>
            <img
              src={zoomedShot.src}
              alt={zoomedShot.alt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[92vw] rounded-lg border border-white/15 object-contain shadow-2xl"
            />
            <p className="mt-3 max-w-[68ch] text-center text-xs text-white/80">
              {zoomedShot.caption}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
