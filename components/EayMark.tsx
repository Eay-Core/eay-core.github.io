// Inlines the official EAY monogram (public/brand/eay-mark.svg) so its ribs/letters follow the theme.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const RAW_EAY_MARK_SVG = readFileSync(join(process.cwd(), 'public/brand/eay-mark.svg'), 'utf8');

export const EAY_MARK_SVG = RAW_EAY_MARK_SVG
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" width="100%" height="100%" ');

function extractGroupPaths(groupId: string): string[] {
  const groupMatch = RAW_EAY_MARK_SVG.match(
    new RegExp(`<g[^>]*id="${groupId}"[^>]*>([\\s\\S]*?)<\\/g>`)
  );
  if (!groupMatch) return [];
  return [...groupMatch[1].matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);
}

export const EAY_MARK_PATHS = {
  ribs: extractGroupPaths('eay-hex-ribs'),
  letters: extractGroupPaths('eay-letters'),
};

export function EayMark({ className = '' }: { className?: string }) {
  return <span className={`eay-mark inline-block ${className}`} dangerouslySetInnerHTML={{ __html: EAY_MARK_SVG }} />;
}
