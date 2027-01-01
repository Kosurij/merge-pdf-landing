# Combine PDF

[combinepdf.now](https://combinepdf.now/) is the static Astro site for the Combine PDF Chrome extension. The [tools directory](https://combinepdf.now/tools/) distinguishes local file processing from the three sample-only pages. Merge accepts two complete PDFs. Split accepts one PDF with at least two pages. The Chrome extension handles larger batches, photos and custom page editing.

## Local development

Use Node.js 22.19+ or 24 LTS and npm.

```sh
npm ci
npm run dev
npm test
npm run preview
```

`npm test` runs Astro checks, builds the static site in `dist/` and tests the generated HTML, navigation, redirects, PDF and ZIP output, file selection and analytics. Analytics tests use a local queue and never send visits to Yandex.

## Content and routing

- The site builds 20 English pages. The sitemap lists 18, with no redirects or installation lifecycle pages. The old `/privacy`, `/privacypolicy/`, `/terms/` and `/refund/` URLs redirect directly to their counterparts under `/legal/`. Netlify and Vercel use HTTP 301. Static preview servers use the HTML redirects emitted by Astro.
- After production deployment, check that [the privacy policy](https://combinepdf.now/legal/privacy/) returns 200 and that the previous URLs redirect there. Then update the Privacy Policy URL in the Chrome Web Store developer dashboard to `https://combinepdf.now/legal/privacy/`.
- The extension opens `/welcome` on installation and `/uninstall` on removal. Keep both paths working. Crawlers must be able to read their noindex tags. Omit these pages and the redirect from the sitemap.
- The homepage, store listing facts, plans, instructions and FAQ use `src/data/product.ts`. Check the public rating and prices before updating these values. The demo in `DocumentPreview.astro` has keyboard controls and uses no personal files.
- The Tools menu and directory use the same groups in `src/data/tools.ts`. The footer and section indexes use `src/data/sections.ts`. For the three guides, see `src/data/workflows.ts`. The example pages use synthetic receipts, a fictional monthly report and illustrations paired with static sample PDFs.
- The Demo page loads its YouTube player on click. Local clips in `src/assets/demos/` show the extension with synthetic documents. The file tools request their respective clips only after a selection. Playback respects reduced motion and the visitor can pause or replay the clip.
- For a new landing page, register its route and campaign in `src/data/paths.ts`. Keep the rendered content, `src/data/structuredData.ts`, social card, `public/sitemap.xml`, `public/llms.txt` and route tests in sync.
- Netlify builds with Node 22 and serves `dist/`. Only hashed files under `/_astro/` receive an immutable cache policy.

## Local file tools

### Merge PDF

The picker accepts two PDFs together or one at a time. If a batch would exceed two, it shows the store prompt and keeps the previous selection unchanged. It never forwards files to the extension. An explicit return restores the selection.

The worker starts only when the visitor clicks Merge PDFs. It loads the bundled pdf-lib, checks the file count again and copies pages in the selected order. Password-protected documents and interactive forms require separate handling and are rejected. The web version does not preserve document-level features such as bookmarks. Cancel, timeout or page exit stops the worker. Starting over or leaving revokes the result URL. There is no upload endpoint or persistent document storage.

For a browser check, use two PDFs with different page counts. Reverse their order, download the result and inspect the join. Try three PDFs in one selection, then add a third to an existing pair. Both paths should offer the extension without producing a partial PDF. Check that the network carries no document data.

### Split PDF

The split picker accepts a single PDF. A separate worker reads the page count on selection, holds the parsed source and waits for a valid interval. It copies consecutive page ranges into numbered PDFs and uses fflate to package them into one ZIP. The intervals must create at least two parts. A second file opens the Chrome extension prompt without replacing the first file. Reset, cancellation and page exit release the worker and any result URL.

For a browser check, split an eight-page document every three pages. Expect three PDFs of three, three and two pages. Confirm that the last page and rotations survive. Test an invalid interval, one page, a form, multiple files dropped at once and another file dropped after selection.

## Measuring the installation path

Store links use `utm_source=site`, `utm_medium=referral`, `utm_campaign=install_<page>` and the link placement in `utm_content`. The homepage retains `install_home`. The local trials use `install_merge_pdf` and `install_tool_split_pdf`. The guide uses `install_split_pdf`. Compare the `tool`, `limit` and `result` placements separately.

[Yandex Metrica counter 116694959](https://metrika.yandex.ru/stat/conversion_rate?id=116694959&goalsConversionViewKind=List) runs only on `combinepdf.now`. Local and hosted previews skip analytics. Set `VITE_METRIKA_ID=0` to disable tracking at build time or supply another counter with matching goals.

Keep field recording off in [Metrica settings](https://metrika.yandex.ru/settings?tab=common&id=116694959). Webvisor, click maps and automatic link tracking are disabled on both local file tools. Both file areas and the embedded feedback form on `/uninstall/` use `ym-hide-content`. Only send fixed event names and approved page and placement values. Keep file names, file contents, result URLs and raw errors out of event parameters.

| Goal | Meaning |
| --- | --- |
| `sample_page` | Turned a page in the example, with `page_number` |
| `video_click` | Opened the demo from the homepage or started the tutorial from the demo page. Filter by page |
| `preview_started` | Requested a merge or split |
| `preview_succeeded` | The browser produced a PDF or ZIP |
| `preview_download` | Clicked Download PDF or Download ZIP. The site cannot confirm the save |
| `preview_limit` | Saw the prompt after selecting too many files or choosing Merge 3+ files |
| `cws_install_click` | Clicked a store link, with `placement` |
| `welcome_open` | Navigated to the welcome page, excluding reloads and history traversal |
| `cws_welcome_24h` | Opened welcome from outside the site within 24 hours of a store click, with the last clicked `placement` and `source_page` |

Every goal includes `page` and `locale`. The two welcome goals overlap. The attributed goal is a subset of fresh opens. The browser stores only the most recent source page, link placement and timestamp for attribution. A qualifying visit consumes that marker once. The next visit clears expired markers. Blocked storage prevents attribution but general click and welcome goals still work.

Record the release date and compare equal windows before and after deployment. Group historical `site / cpc` and current `site / referral` traffic under source `site`. Compare store `page_view` and `install` events in the [Chrome Web Store GA4 property](https://developer.chrome.com/docs/webstore/google-analytics). Compare activation separately using the extension’s `first_export_completed` event.
