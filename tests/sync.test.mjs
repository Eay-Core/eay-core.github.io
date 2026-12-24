import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toEntry } from '../scripts/sync-releases.mjs';

const source = {
  repo: 'Eay-Core/eay-demo',
  downloads: [{ label: 'macOS', meta: 'Universal', match: '-macos$' }],
};
const asset = (name, tag = 'v1.2.3') => ({
  name,
  browser_download_url: `https://github.com/Eay-Core/eay-demo/releases/download/${tag}/${name}`,
});

test('picks the matching file and ignores signatures', () => {
  const entry = toEntry(source, {
    tag_name: 'v1.2.3',
    assets: [asset('demo-macos.minisig'), asset('demo-macos')],
  });
  assert.equal(entry.version, 'v1.2.3');
  assert.deepEqual(entry.downloads, [
    { label: 'macOS', meta: 'Universal', href: asset('demo-macos').browser_download_url },
  ]);
});

test('rejects a release whose files are not all uploaded yet', () => {
  assert.throws(() => toEntry(source, { tag_name: 'v1.2.3', assets: [] }), /no file matching/);
});

test('rejects odd tags and downloads outside the product repo', () => {
  assert.throws(() => toEntry(source, { tag_name: 'nightly', assets: [] }), /unexpected tag/);
  const foreign = { name: 'demo-macos', browser_download_url: 'https://example.com/demo-macos' };
  assert.throws(
    () => toEntry(source, { tag_name: 'v1.2.3', assets: [foreign] }),
    /unexpected download URL/
  );
});

test('reads counts from the README and fails when they are gone', () => {
  const withFacts = { ...source, downloads: [], readmeFacts: ['icons'] };
  const release = { tag_name: 'v1.2.3', assets: [] };
  const readme = 'with <!-- gen:icons -->1,064<!-- /gen:icons --> icons';
  assert.deepEqual(toEntry(withFacts, release, readme).facts, { icons: '1,064' });
  assert.throws(() => toEntry(withFacts, release, 'no markers'), /no "icons" count/);
});
