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

The build produces `dist/`. The tests inspect the built HTML for canonical URLs, indexing, internal links, extension attribution, plan prices, instructions and FAQ markup.

## Content and routing

- `src/pages/index.astro` contains the use cases and page sections. `src/components/DocumentPreview.astro` contains the diagrams and keyboard controls.
- `src/data/product.ts` supplies the product facts, support address, store statistics, plans, instructions and FAQ. Check the public rating and prices before updating these values. The rendered copy and structured data share these fields.
- `src/layouts/Layout.astro` sets metadata and canonical URLs. Update `public/sitemap.xml`, `public/llms.txt` and the social preview when the site changes.
- The indexed pages are `/`, `/terms/`, `/refund/` and `/privacypolicy/`. Netlify redirects the legacy `/privacy` URL with HTTP 301. Astro also emits a static redirect for preview hosts.
- The extension opens `/welcome` on installation and `/uninstall` on removal. Keep both paths working and exclude their canonical pages from search and the sitemap.
- Netlify builds with Node 22 and serves `dist/`. Only hashed files under `/_astro/` receive an immutable cache policy.

## Measuring the installation path

The store link uses `utm_source=site`, `utm_medium=referral`, `utm_campaign=install_home` and the link placement in `utm_content`. For comparisons across the migration, group both the historical `site / cpc` and current `site / referral` traffic under source `site`. Compare store `page_view` and `install` events in the [Chrome Web Store GA4 property](https://developer.chrome.com/docs/webstore/google-analytics). Compare activation separately using the extension’s `first_export_completed` event.

To enable site analytics, supply an active numeric `VITE_METRIKA_ID` at build time and configure the corresponding JavaScript goals in Yandex Metrica. The counter runs only on `combinepdf.now`. With no ID, local previews and the unconfigured build make no Metrica requests. Session replay is disabled.

| Goal | Meaning |
| --- | --- |
| `sample_page` | Selected example page number |
| `video_click` | Opened the YouTube tutorial link |
| `cws_install_click` | Clicked a store link in the header, hero, rating, pricing or footer |
| `welcome_open` | Navigated to the welcome page, excluding reloads |

The welcome event is a proxy. Store installations and first successful exports have their own data sources. Record the deployment date before comparing equal pre- and post-launch windows.
