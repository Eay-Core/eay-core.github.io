# eay-core.github.io

Landing page for the EAY ecosystem, live at **https://eay-core.github.io/**.

Next.js (static export) + Tailwind v4 + Motion. The same build runs on GitHub Pages and Vercel.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm test         # checks the built page (run after build)
npm run sync     # refresh versions and download links from GitHub
```

- **Copy** lives in `lib/content.ts` and the README excerpts in `lib/readmes.ts`. Change text there, not in components.
- **Versions, download links and eayui's component counts are automatic.** `scripts/sync-releases.mjs` reads each product's latest GitHub release into `lib/release-data.json`; never edit that file by hand. If a release cannot be read or misses a file, the product keeps its last good entry and the workflow run shows a warning.
- **New product**: add it to `lib/release-sources.json` (repo and download file patterns), `lib/content.ts` and `lib/readmes.ts`, then run `npm run sync`. When a product gets its first downloads, add their patterns to `lib/release-sources.json`.
- **Deploy**: `.github/workflows/deploy.yml` syncs, builds and publishes on every push to `main` and every 6 hours. To publish a release right away, run "Deploy site" by hand in the Actions tab. GitHub pauses the schedule after 60 days without commits in this repo; the Actions tab has a button to turn it back on.
- **Vercel later**: import the repo and set the build command to `npm run sync && npm run build`.
