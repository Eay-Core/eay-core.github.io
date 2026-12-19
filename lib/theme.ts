export type SiteTheme = 'dark' | 'light' | 'ascii';

export const THEME_STORAGE_KEY = 'eay-site-theme';
export const DEFAULT_THEME: SiteTheme = 'dark';

export const THEMES: { id: SiteTheme; label: string; short: string; description: string }[] = [
  {
    id: 'dark',
    label: 'Dark',
    short: 'Dark',
    description: 'Obsidian surfaces with calm contrast and a single warm amber accent',
  },
  {
    id: 'light',
    label: 'Light',
    short: 'Light',
    description: 'Alabaster paper with crisp monochrome ink',
  },
  {
    id: 'ascii',
    label: 'ASCII',
    short: 'ASCII',
    description: 'Monospace terminal grid with phosphor accents',
  },
];

export function isSiteTheme(value: unknown): value is SiteTheme {
  return value === 'ascii' || value === 'dark' || value === 'light';
}
