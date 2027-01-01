# Combine PDF

[combinepdf.now](https://combinepdf.now/) is the static Astro site for the Combine PDF Chrome extension. The homepage contains an illustrated example. The [web merger](https://combinepdf.now/tools/merge-pdf/) joins two complete PDFs locally. The Chrome extension handles larger batches, photos, page editing, splitting and extraction.

## Local development

Use Node.js 22.19+ or 24 LTS and npm.

```sh
npm ci
npm run dev
npm test
npm run preview
```

`npm test` runs Astro checks, builds the static site in `dist/` and tests the generated HTML, file selection, PDF output and analytics. Analytics tests use a local queue and never send visits to Yandex.

## Content and routing

- The six original routes remain available. Netlify redirects the legacy `/privacy` URL to `/privacypolicy/` with HTTP 301. Astro emits a static redirect for preview hosts.
- The extension opens `/welcome` on installation and `/uninstall` on removal. Keep both paths working. Crawlers must be able to read their noindex tags. Omit these pages and the redirect from the sitemap.
- The homepage, store listing facts, plans, instructions and FAQ use `src/data/product.ts`. Check the public rating and prices before updating these values. The demo in `DocumentPreview.astro` has keyboard controls and uses no personal files.
- The web merger and three extension guides use `src/data/workflows.ts`. The screenshots show the extension with fictional examples. Capture replacements with test documents only.
- For a new landing page, register its route and campaign in `src/data/paths.ts`. Keep the rendered content, `src/data/structuredData.ts`, social card, `public/sitemap.xml`, `public/llms.txt` and route tests in sync.
- Netlify builds with Node 22 and serves `dist/`. Only hashed files under `/_astro/` receive an immutable cache policy.

## Web merger

The picker accepts two PDFs together or one at a time. If a batch would exceed two, it shows the store prompt and keeps the previous selection unchanged. It never forwards files to the extension. An explicit return restores the selection.

The worker starts only when the visitor clicks Merge PDFs. It loads the bundled pdf-lib, checks the file count again and copies pages in the selected order. Password-protected documents and interactive forms require separate handling and are rejected. The web version does not preserve document-level features such as bookmarks. Cancel, timeout or page exit stops the worker. Starting over or leaving revokes the result URL. There is no upload endpoint or persistent document storage.

For a browser check, use two PDFs with different page counts. Reverse their order, download the result and inspect the join. Try three PDFs in one selection, then add a third to an existing pair. Both paths should offer the extension without producing a partial PDF. Check that the network carries no document data.

## Measuring the installation path

Store links use `utm_source=site`, `utm_medium=referral`, `utm_campaign=install_<page>` and the link placement in `utm_content`. The homepage retains `install_home`. The trial uses `install_merge_pdf`. Compare the `tool`, `limit` and `result` placements separately.

[Yandex Metrica counter 116694959](https://metrika.yandex.ru/stat/conversion_rate?id=116694959&goalsConversionViewKind=List) runs only on `combinepdf.now`. Local and hosted previews skip analytics. Set `VITE_METRIKA_ID=0` to disable tracking at build time or supply another counter with matching goals.

Keep field recording off in [Metrica settings](https://metrika.yandex.ru/settings?tab=common&id=116694959). Webvisor, click maps and automatic link tracking are disabled on the web merger. Both its file area and the embedded feedback form on `/uninstall/` use `ym-hide-content`. Only send fixed event names and approved page and placement values. Keep file names, file contents, result URLs and raw errors out of event parameters.

| Goal | Meaning |
| --- | --- |
| `sample_page` | Turned a page in the example, with `page_number` |
| `video_click` | Clicked the YouTube tutorial link |
| `preview_started` | Requested a two-PDF merge |
| `preview_succeeded` | The browser produced a PDF |
| `preview_download` | Clicked Download PDF. The site cannot confirm the save |
| `preview_limit` | Saw the prompt after selecting too many files or choosing Merge 3+ files |
| `cws_install_click` | Clicked a store link, with `placement` |
| `welcome_open` | Navigated to the welcome page, excluding reloads and history traversal |
| `cws_welcome_24h` | Opened welcome from outside the site within 24 hours of a store click, with the last clicked `placement` and `source_page` |

Every goal includes `page` and `locale`. The two welcome goals overlap. The attributed goal is a subset of fresh opens. The browser stores only the most recent source page, link placement and timestamp for attribution. A qualifying visit consumes that marker once. The next visit clears expired markers. Blocked storage prevents attribution but general click and welcome goals still work.

Record the release date and compare equal windows before and after deployment. Group historical `site / cpc` and current `site / referral` traffic under source `site`. Compare store `page_view` and `install` events in the [Chrome Web Store GA4 property](https://developer.chrome.com/docs/webstore/google-analytics). Compare activation separately using the extension’s `first_export_completed` event.
