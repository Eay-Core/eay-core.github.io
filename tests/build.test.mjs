// Run after `npm run build`: checks the exported page, not the source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync(new URL('../out/index.html', import.meta.url), 'utf8');

test('no em or en dashes in visible copy', () => {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  assert.ok(!/[—–]/.test(text), 'found an em/en dash');
});

test('every local asset referenced by the page exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)]
    .map((m) => m[1])
    .filter((p) => !p.startsWith('/_next/'));
  assert.ok(refs.length > 0);
  for (const ref of new Set(refs)) {
    const path = ref.endsWith('/') ? `${ref}index.html` : ref;
    assert.ok(existsSync(new URL(`../out${path}`, import.meta.url)), `missing ${ref}`);
  }
});

test('in-page anchors point at sections that exist', () => {
  for (const [, id] of html.matchAll(/href="#([a-z-]+)"/g)) {
    assert.ok(html.includes(`id="${id}"`), `no section #${id}`);
  }
});

test('mentions all 8 existing EAY products and uses direct download links instead of git clone', () => {
  for (const name of [
    'eay-core',
    'eay-workspace',
    'eay-code',
    'eay-battle',
    'eayui',
    'eay-sweep',
    'eay-engine-scraper',
    'eay-scrapy',
  ]) {
    assert.ok(html.includes(name), `missing product ${name}`);
  }
  assert.ok(html.includes('workspace-chat-dark.png'), 'missing real workspace screenshot in product detail');
  assert.ok(!html.includes('git clone'), 'found git clone in landing page copy');
  assert.ok(html.includes('/releases/download/v0.9.1/EAY.Workspace_0.9.1_aarch64.dmg'), 'missing direct eay-workspace macOS download link');
});

test('renders default dark theme and interactive failover controls', () => {
  assert.ok(html.includes('data-theme="dark"'), 'missing default dark theme attribute');
  assert.ok(html.includes('Simulate 429'), 'missing interactive failover button');
  assert.ok(html.includes('Visual theme'), 'missing theme switcher radiogroup');
  assert.ok(!html.includes('Monospace terminal grid'), 'ascii theme mode should be removed');
  assert.ok(!html.includes('href="https://discord.gg/"'), 'empty placeholder discord invite link');
});

test('includes README preview switcher and clean static README data', () => {
  assert.ok(html.includes('Preview mode'), 'missing Screenshots/README preview mode switcher');
  assert.ok(html.includes('README.md'), 'missing README.md tab label');
  const readmesSrc = readFileSync(new URL('../lib/readmes.ts', import.meta.url), 'utf8');
  assert.ok(!/[—–]/.test(readmesSrc), 'found em/en dash in lib/readmes.ts');
  assert.ok(!/git clone/i.test(readmesSrc), 'found git clone in lib/readmes.ts');
  for (const id of ['workspace', 'core', 'code', 'battle', 'eayui', 'sweep', 'scraper', 'scrapy']) {
    assert.ok(readmesSrc.includes(`${id}: {`), `missing README entry for ${id}`);
  }
});
