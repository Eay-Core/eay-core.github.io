'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight, DownloadSimple, X } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { CodeBlock } from '@/components/CodeBlock';
import { ReadmePreview } from '@/components/ReadmePreview';
import { Tabs } from '@/components/Tabs';
import { useSiteTheme } from '@/components/theme/ThemeProvider';
import type { Product, ProductScreenshot } from '@/lib/content';
import { PRODUCT_READMES } from '@/lib/readmes';

type View = 'overview' | 'screenshots' | 'readme';

export function ProductDetail({ product }: { product: Product }) {
  const readme = PRODUCT_READMES[product.id];
  const views: { id: View; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    ...(product.screenshots ? [{ id: 'screenshots' as const, label: 'Screenshots' }] : []),
    { id: 'readme', label: 'README' },
  ];
  const [view, setView] = useState<View>(product.screenshots ? 'screenshots' : 'overview');

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      aria-label={product.name}
      className="min-w-0"
    >
      <p className="max-w-[30ch] text-balance text-2xl font-medium leading-snug tracking-[-0.02em] md:text-[2rem] md:leading-[1.2]">
        {product.summary}
      </p>
      <p className="mt-4 text-sm text-faint">
        {product.role}, {product.stack.replace(' · ', ' and ')}
      </p>

      {product.downloads && (
        <div className="mt-7 flex flex-wrap gap-2">
          {product.downloads.map((dl) => (
            <a key={dl.href} href={dl.href} className="btn-quiet">
              <DownloadSimple size={15} className="text-faint" />
              {dl.label}
              <span className="font-normal text-faint">{dl.meta}</span>
            </a>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <ExternalLink href={product.repo}>GitHub</ExternalLink>
        {product.liveUrl && (
          <ExternalLink href={product.liveUrl.href}>{product.liveUrl.label}</ExternalLink>
        )}
        {product.releasesUrl && (
          <ExternalLink href={product.releasesUrl}>All downloads</ExternalLink>
        )}
      </div>

      <Tabs
        items={views}
        value={view}
        onChange={setView}
        label={`${product.name} details`}
        className="mt-10 border-b border-line"
      />

      <div className="pt-6">
        {view === 'overview' && (
          <>
            <ul className="divide-y divide-line">
              {product.points.map((point) => (
                <li key={point} className="py-4 leading-relaxed text-ink/90 first:pt-1">
                  {point}
                </li>
              ))}
            </ul>
            {product.snippet && (
              <div className="mt-5">
                <CodeBlock label={product.snippet.label} code={product.snippet.code} />
              </div>
            )}
          </>
        )}
        {view === 'screenshots' && product.screenshots && (
          <Screenshots name={product.name} shots={product.screenshots} />
        )}
        {view === 'readme' && (
          <ReadmePreview
            filename={readme.filename}
            sourceUrl={readme.sourceUrl}
            markdown={readme.markdown}
          />
        )}
      </div>
    </motion.article>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-link">
      {children}
      <ArrowUpRight size={13} />
    </a>
  );
}

function Screenshots({ name, shots }: { name: string; shots: ProductScreenshot[] }) {
  const { theme } = useSiteTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const shot = shots[index];
  const src = shot[theme];
  const alt = `${name}: ${shot.caption}`;

  return (
    <div>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Enlarge ${shot.label} screenshot`}
        className="block w-full cursor-zoom-in overflow-hidden rounded-xl bg-surface ring-1 ring-line transition duration-200 hover:ring-faint"
      >
        <img src={src} alt={alt} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
      </button>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
        {shots.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={`cursor-pointer py-1 text-sm transition-colors duration-200 ${
              i === index ? 'text-ink' : 'text-faint hover:text-ink'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-1 text-sm text-muted">{shot.caption}</p>

      {/* Native dialog: Escape, focus trap and focus return come for free. */}
      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={() => dialogRef.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-black/85"
      >
        <img src={src} alt={alt} loading="lazy" className="max-h-[88vh] max-w-[94vw] rounded-xl" />
        <button
          type="button"
          aria-label="Close"
          className="fixed right-5 top-5 cursor-pointer rounded-lg bg-black/60 p-2.5 text-white"
        >
          <X size={18} />
        </button>
      </dialog>
    </div>
  );
}
