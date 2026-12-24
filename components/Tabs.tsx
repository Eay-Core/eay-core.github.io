'use client';

import { useId, type KeyboardEvent } from 'react';
import { motion } from 'motion/react';

/** The one tab style on the site: plain text with a sliding underline. Arrow keys move between tabs. */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  className = '',
}: {
  items: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  const underlineId = useId();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const index = items.findIndex((item) => item.id === value);
    const next = (index + step + items.length) % items.length;
    onChange(items[next].id);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`flex gap-6 overflow-x-auto [scrollbar-width:none] ${className}`}
    >
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`relative shrink-0 cursor-pointer py-2.5 text-sm transition-colors duration-200 focus-visible:-outline-offset-2 ${
              selected ? 'text-ink' : 'text-faint hover:text-ink'
            }`}
          >
            {item.label}
            {selected && (
              <motion.span
                layoutId={underlineId}
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                className="absolute inset-x-0 bottom-0 h-[1.5px] bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
