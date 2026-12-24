'use client';

import { useState } from 'react';
import { ProductDetail } from '@/components/ProductDetail';
import { PRODUCTS, type ProductCategory, type ProductId } from '@/lib/content';

const GROUPS: { id: ProductCategory; label: string }[] = [
  { id: 'ai', label: 'AI stack' },
  { id: 'rust', label: 'Built in Rust' },
  { id: 'data', label: 'Data' },
];

export function ProductsSection() {
  const [activeId, setActiveId] = useState<ProductId>('workspace');
  const active = PRODUCTS.find((p) => p.id === activeId) ?? PRODUCTS[0];

  return (
    <section id="products" className="section">
      <h2 className="section-title max-w-[16ch]">One core, and the tools around it.</h2>
      <p className="section-lead">
        Every tool talks to the same local eay-core, so accounts, agents and usage live in one place.
      </p>

      <div className="mt-14 grid gap-x-20 md:mt-20 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="space-y-9 lg:sticky lg:top-24 lg:self-start">
          {GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="mb-2 text-sm text-faint">{group.label}</h3>
              <ul>
                {PRODUCTS.filter((p) => p.category === group.id).map((product) => {
                  const selected = product.id === active.id;
                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setActiveId(product.id)}
                        className={`group flex w-full cursor-pointer items-baseline justify-between gap-3 py-2 text-left transition-colors duration-200 ${
                          selected ? 'text-ink' : 'text-muted hover:text-ink'
                        }`}
                      >
                        <span className="flex items-baseline text-[17px]">
                          <span
                            aria-hidden="true"
                            className={`h-1.5 self-center overflow-hidden rounded-full bg-accent transition-all duration-300 ${
                              selected ? 'mr-2.5 w-1.5' : 'mr-0 w-0'
                            }`}
                          />
                          {product.name}
                        </span>
                        <span className="text-xs tabular-nums text-faint">{product.version}</span>
                      </button>
                      {/* On small screens the detail opens right under the tapped row. */}
                      {selected && (
                        <div className="border-b border-line pb-12 pt-5 lg:hidden">
                          <ProductDetail key={product.id} product={product} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="hidden min-h-[640px] lg:block">
          <ProductDetail key={active.id} product={active} />
        </div>
      </div>
    </section>
  );
}
