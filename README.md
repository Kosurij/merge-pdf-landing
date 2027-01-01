# Combine PDF

[combinepdf.now](https://combinepdf.now/) is the static Astro site for the Combine PDF Chrome extension. The homepage has a three-page illustrated example. Personal files are handled in the extension.

## Local development

Use Node.js 22.19+ or 24 LTS and npm.

```sh
npm ci
npm run dev
npm run type-check
npm test
npm run preview
```

The build produces `dist/`. The tests inspect the built HTML for canonical URLs, indexing, internal links, extension attribution, plan prices, instructions and FAQ markup. Analytics tests use a local queue and never send visits to Yandex.

## Content and routing

- `src/pages/index.astro` contains the use cases and page sections. `src/components/DocumentPreview.astro` contains the diagrams and keyboard controls.
- `src/data/product.ts` supplies the product facts, support address, store statistics, plans, instructions and FAQ. Check the public rating and prices before updating these values. The rendered copy and structured data share these fields.
- `src/layouts/Layout.astro` sets metadata and canonical URLs. Update `public/sitemap.xml`, `public/llms.txt` and the social preview when the site changes.
- The indexed pages are `/`, `/terms/`, `/refund/` and `/privacypolicy/`. Netlify redirects the legacy `/privacy` URL with HTTP 301. Astro also emits a static redirect for preview hosts.
- The extension opens `/welcome` on installation and `/uninstall` on removal. Keep both paths working and exclude their canonical pages from search and the sitemap.
- Netlify builds with Node 22 and serves `dist/`. Only hashed files under `/_astro/` receive an immutable cache policy.

## Measuring the installation path

The store link uses `utm_source=site`, `utm_medium=referral`, `utm_campaign=install_home` and the link placement in `utm_content`. For comparisons across the migration, group both the historical `site / cpc` and current `site / referral` traffic under source `site`. Compare store `page_view` and `install` events in the [Chrome Web Store GA4 property](https://developer.chrome.com/docs/webstore/google-analytics). Compare activation separately using the extension’s `first_export_completed` event.

[Yandex Metrica counter 116694959](https://metrika.yandex.ru/stat/conversion_rate?id=116694959&goalsConversionViewKind=List) runs only on `combinepdf.now`. Local and hosted previews skip analytics. The public counter ID is the build default. Set `VITE_METRIKA_ID=0` to disable tracking, or supply another counter ID with matching goals.

Webvisor session replay is enabled in the [counter settings](https://metrika.yandex.ru/settings?tab=common&id=116694959) and in `src/analytics.ts`. Keep field recording off in Metrica. The feedback form on `/uninstall/` is wrapped in `ym-hide-content`. Follow [Yandex’s masking instructions](https://yandex.ru/support/metrica/ru/webvisor/settings) for any new visitor-supplied content.

| Goal | Meaning |
| --- | --- |
| `sample_page` | Turned a page in the example, with `page_number` |
| `video_click` | Clicked the YouTube tutorial link |
| `cws_install_click` | Clicked a store link, with `placement` set to header, hero, rating, pricing or footer |
| `welcome_open` | Navigated to the welcome page, excluding reloads and history traversal |
| `cws_welcome_24h` | Opened welcome from outside the site within 24 hours of a store click, with the last clicked `placement` |

Every goal includes `page` and `locale`. The two welcome goals overlap. Use `welcome_open` to count all fresh opens and `cws_welcome_24h` for the subset attributed to the site. Neither confirms a store installation. Record the deployment date before comparing equal pre- and post-launch windows.

The browser stores only the most recent link placement and timestamp for attribution. A qualifying visit consumes that marker once. The next visit clears expired markers. If storage is blocked, the general click and welcome goals still work.
