// Writes lib/release-data.json from each product's latest GitHub release.
// Runs before every deploy. A product that cannot be read keeps its last good entry,
// so a GitHub outage or a half-uploaded release never publishes a dead download link.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SOURCES_URL = new URL('../lib/release-sources.json', import.meta.url);
const DATA_URL = new URL('../lib/release-data.json', import.meta.url);

/** Turns a GitHub release into the entry the site reads. Throws when it is not usable. */
export function toEntry(source, release, readme = '') {
  if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name)) {
    throw new Error(`unexpected tag "${release.tag_name}"`);
  }
  const prefix = `https://github.com/${source.repo}/releases/download/`.toLowerCase();
  const downloads = source.downloads.map(({ label, meta, match }) => {
    const asset = release.assets.find((a) => new RegExp(match).test(a.name));
    if (!asset) throw new Error(`${release.tag_name} has no file matching ${match}`);
    if (!asset.browser_download_url.toLowerCase().startsWith(prefix)) {
      throw new Error(`unexpected download URL ${asset.browser_download_url}`);
    }
    return { label, meta, href: asset.browser_download_url };
  });
  const facts = {};
  for (const name of source.readmeFacts ?? []) {
    const value = readme.match(new RegExp(`<!-- gen:${name} -->([\\d,]+)<!--`))?.[1];
    if (!value) throw new Error(`README has no "${name}" count`);
    facts[name] = value;
  }
  return { version: release.tag_name, downloads, facts };
}

async function get(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res;
}

async function fetchEntry(source) {
  const token = process.env.GITHUB_TOKEN;
  const res = await get(`https://api.github.com/repos/${source.repo}/releases/latest`, {
    accept: 'application/vnd.github+json',
    ...(token && { authorization: `Bearer ${token}` }),
  });
  if (!res) return { version: null, downloads: [], facts: {} }; // no release yet
  const release = await res.json();
  let readme = '';
  if (source.readmeFacts) {
    const file = await get(
      `https://raw.githubusercontent.com/${source.repo}/${release.tag_name}/README.md`
    );
    readme = file ? await file.text() : '';
  }
  return toEntry(source, release, readme);
}

async function main() {
  const sources = JSON.parse(readFileSync(SOURCES_URL, 'utf8'));
  let previous = {};
  try {
    previous = JSON.parse(readFileSync(DATA_URL, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  const entries = await Promise.all(
    Object.entries(sources).map(async ([id, source]) => {
      try {
        const entry = await fetchEntry(source);
        console.log(`${id}: ${previous[id]?.version ?? 'none'} -> ${entry.version ?? 'none'}`);
        return [id, entry];
      } catch (err) {
        if (!previous[id]) throw new Error(`${id}: ${err.message}`);
        // "::warning::" shows up on the GitHub Actions run page.
        console.log(`::warning::${id}: kept ${previous[id].version ?? 'none'} (${err.message})`);
        return [id, previous[id]];
      }
    })
  );
  writeFileSync(DATA_URL, `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
