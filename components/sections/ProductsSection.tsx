'use client';

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowsOutSimple,
  Broom,
  Browser,
  Cube,
  Database,
  GithubLogo,
  Globe,
  HardDrives,
  Images,
  Sword,
  Terminal,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeBlock } from '@/components/CodeBlock';
import { Reveal } from '@/components/Reveal';
import { useSiteTheme } from '@/components/theme/ThemeProvider';
import { PRODUCTS, type Product, type ProductCategory, type ProductId } from '@/lib/content';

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
  { id: 'all', label: 'All (8)' },
  { id: 'ai', label: 'AI Stack' },
  { id: 'rust', label: 'Native Rust' },
  { id: 'data', label: 'Data & Crawling' },
];

export function ProductsSection() {
  const { theme } = useSiteTheme();
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [activeId, setActiveId] = useState<ProductId>('workspace');
  const [shotIdx, setShotIdx] = useState(0);
  const [zoomedShot, setZoomedShot] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const visibleProducts =
    category === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
  const activeProduct =
    visibleProducts.find((p) => p.id === activeId) ?? visibleProducts[0] ?? PRODUCTS[0];

  useEffect(() => {
    setShotIdx(0);
  }, [activeProduct.id]);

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
    <section id="products" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 md:py-24">
      <Reveal>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-faint">Ecosystem</p>
            <h2 className="mt-2 max-w-[22ch] text-3xl font-semibold tracking-tight md:text-5xl">
              Eight tools. One local stack.
            </h2>
            <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-muted sm:text-base">
              Every app, CLI, UI crate, and data engine we ship in the EAY organization. Select any product below to inspect its architecture, screenshots, and quick start.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Filter EAY products by category"
          >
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
                  className={`theme-pill cursor-pointer border px-3 py-1.5 font-mono text-xs transition-colors ${
                    selected
                      ? 'border-accent bg-accent text-accent-ink font-medium'
                      : 'border-line bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Clean 8-product directory grid */}
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {visibleProducts.map((p) => {
          const Icon = PRODUCT_ICON[p.id];
          const selected = p.id === activeProduct.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveId(p.id)}
              aria-pressed={selected}
              className={`theme-card group flex h-full cursor-pointer flex-col border p-4 text-left transition-colors ${
                selected
                  ? 'border-accent bg-accent-soft/80'
                  : 'border-line bg-surface hover:border-faint/60 hover:bg-raised/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.mark ? (
                    <img
                      src={p.mark}
                      alt={`${p.name} mark`}
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] shrink-0 rounded object-contain"
                    />
                  ) : (
                    <Icon
                      size={20}
                      className={selected ? 'shrink-0 text-accent' : 'shrink-0 text-muted group-hover:text-ink'}
                    />
                  )}
                  <span className="truncate font-mono text-sm font-medium text-ink">{p.name}</span>
                </div>
                {p.screenshots && p.screenshots.length > 0 && (
                  <span
                    title={`${p.screenshots.length} screenshots`}
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-accent shrink-0"
                  >
                    <Images size={12} />
                    {p.screenshots.length}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-faint">{p.role}</p>
              <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">{p.summary}</p>
              <div className="mt-auto flex flex-wrap gap-1 pt-3">
                {p.stack.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-line/80 bg-bg/60 px-1.5 py-0.5 font-mono text-[10px] text-faint"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Product Detail Showcase */}
      <div className="mt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={activeProduct.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            aria-label={`${activeProduct.name} details`}
            className="theme-card border border-line bg-surface p-6 sm:p-9"
          >
            <ProductDetailBody
              product={activeProduct}
              shotIdx={shotIdx}
              onSelectShot={setShotIdx}
              shotSrc={shotSrc}
              onZoomShot={(src, alt, caption) => setZoomedShot({ src, alt, caption })}
            />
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

function ProductDetailBody({
  product,
  shotIdx,
  onSelectShot,
  shotSrc,
  onZoomShot,
}: {
  product: Product;
  shotIdx: number;
  onSelectShot: (idx: number) => void;
  shotSrc: string | null;
  onZoomShot: (src: string, alt: string, caption: string) => void;
}) {
  const Icon = PRODUCT_ICON[product.id];
  const shots = product.screenshots ?? [];
  const currentShot = shots[shotIdx] ?? shots[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] lg:gap-10 [&>*]:min-w-0">
      {/* Left: Editorial product specification */}
      <div className="flex flex-col">
        <div className="flex items-center gap-3">
          {product.mark ? (
            <img
              src={product.mark}
              alt={`${product.name} logo`}
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-md object-contain"
            />
          ) : (
            <span className="theme-card flex h-9 w-9 shrink-0 items-center justify-center border border-accent/30 bg-accent-soft text-accent">
              <Icon size={20} />
            </span>
          )}
          <div>
            <h3 className="font-mono text-xl font-medium tracking-tight text-ink">{product.name}</h3>
            <p className="text-xs text-faint">{product.role}</p>
          </div>
        </div>

        <p className="mt-5 max-w-[48ch] text-sm leading-relaxed text-ink/90 sm:text-base">
          {product.summary}
        </p>

        <ul className="mt-6 grid gap-2.5 text-sm text-muted">
          {product.points.map((pt) => (
            <li key={pt} className="flex gap-2.5">
              <ArrowRight size={14} className="mt-1 shrink-0 text-accent" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {product.stack.map((tech) => (
            <span
              key={tech}
              className="rounded border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
          <a
            href={product.repo}
            target="_blank"
            rel="noreferrer"
            className="theme-pill inline-flex items-center gap-2 border border-line bg-bg px-4 py-2 text-xs font-medium text-ink transition hover:border-accent hover:text-accent"
          >
            <GithubLogo size={15} />
            <span>View source</span>
          </a>
          {product.liveUrl && (
            <a
              href={product.liveUrl.href}
              target="_blank"
              rel="noreferrer"
              className="theme-pill inline-flex items-center gap-1.5 bg-accent px-4 py-2 text-xs font-medium text-accent-ink transition hover:opacity-90"
            >
              <span>{product.liveUrl.label}</span>
              <ArrowUpRight size={14} weight="bold" />
            </a>
          )}
        </div>
      </div>

      {/* Right: Real Screenshot Gallery (when available) + Code Snippet */}
      <div className="flex flex-col justify-center gap-4">
        {currentShot && shotSrc ? (
          <div className="space-y-3">
            <div className="group relative overflow-hidden rounded-lg border border-line bg-bg">
              <img
                src={shotSrc}
                alt={`${product.name} ${currentShot.label}`}
                onClick={() =>
                  onZoomShot(shotSrc, `${product.name} ${currentShot.label}`, currentShot.caption)
                }
                className="block w-full cursor-zoom-in object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  onZoomShot(shotSrc, `${product.name} ${currentShot.label}`, currentShot.caption)
                }
                aria-label={`Zoom ${currentShot.label} screenshot`}
                className="absolute right-2.5 top-2.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-bg/85 px-2 py-1 font-mono text-[10.5px] text-ink opacity-90 backdrop-blur-sm transition hover:border-accent"
              >
                <ArrowsOutSimple size={12} />
                <span>Zoom</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">{currentShot.caption}</p>
              <div className="flex flex-wrap gap-1 shrink-0" role="tablist" aria-label="Product screenshots">
                {shots.map((shot, idx) => {
                  const active = idx === shotIdx;
                  return (
                    <button
                      key={shot.label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectShot(idx)}
                      className={`cursor-pointer rounded border px-2 py-1 font-mono text-[10.5px] transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent font-medium'
                          : 'border-line bg-bg text-faint hover:text-ink'
                      }`}
                    >
                      {shot.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <CodeBlock label={product.snippet.label} code={product.snippet.code} />
        )}

        {currentShot && (
          <CodeBlock label={product.snippet.label} code={product.snippet.code} />
        )}
      </div>
    </div>
  );
}
