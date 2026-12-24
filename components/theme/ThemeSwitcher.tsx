'use client';

import { MoonStars, Sun } from '@phosphor-icons/react';
import { THEMES, type SiteTheme } from '@/lib/theme';
import { useSiteTheme } from './ThemeProvider';

const THEME_ICON: Record<SiteTheme, typeof MoonStars> = {
  dark: MoonStars,
  light: Sun,
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useSiteTheme();

  return (
    <div role="radiogroup" aria-label="Visual theme" className="flex items-center">
      {THEMES.map((item) => {
        const Icon = THEME_ICON[item.id];
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={item.label}
            title={item.label}
            onClick={() => setTheme(item.id)}
            className={`cursor-pointer rounded-lg p-2 transition-colors duration-200 ${
              active ? 'text-ink' : 'text-faint hover:text-ink'
            }`}
          >
            <Icon size={17} weight={active ? 'fill' : 'regular'} />
          </button>
        );
      })}
    </div>
  );
}
