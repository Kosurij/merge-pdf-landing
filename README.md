# Combine PDF

[combinepdf.now](https://combinepdf.now/) is the static Astro site for the Combine PDF Chrome extension. All seven [web tools](https://combinepdf.now/tools/) process the visitor’s files in browser memory. Limits apply per operation. There is no daily quota, account check or shared allowance with the extension. The Chrome extension supports larger batches, more image formats, page editing and custom breaks.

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

- The site builds 22 English pages. The sitemap lists 20, with no redirects or installation lifecycle pages. The old `/privacy`, `/privacypolicy/`, `/terms/` and `/refund/` URLs redirect directly to their counterparts under `/legal/`. Netlify and Vercel use HTTP 301. Static preview servers use the HTML redirects emitted by Astro.
- After production deployment, check that [the privacy policy](https://combinepdf.now/legal/privacy/) returns 200 and that the previous URLs redirect there. Then update the Privacy Policy URL in the Chrome Web Store developer dashboard to `https://combinepdf.now/legal/privacy/`.
- The extension opens `/welcome` on installation and `/uninstall` on removal. Keep both paths working. Crawlers must be able to read their noindex tags. Omit these pages and the redirect from the sitemap.
- The homepage, store listing facts, plans, instructions and FAQ use `src/data/product.ts`. Check the public rating and prices before updating these values. The demo in `DocumentPreview.astro` has keyboard controls and uses no personal files.
- The Tools menu and directory use the same groups in `src/data/tools.ts`. The footer and section indexes use `src/data/sections.ts`. For the three guides, see `src/data/workflows.ts`. The examples use synthetic receipts, an eight-page report and illustrations paired with sample PDFs.
- The Demo page loads its YouTube player on click. Local clips in `src/assets/demos/` show the extension with synthetic documents. The file tools request their respective clips only after a selection. Playback respects reduced motion and the visitor can pause or replay the clip.
- For a new public landing page, register its route and campaign in `src/data/paths.ts`. Include the content in `src/data/structuredData.ts`, the social card, the text references and route tests.
- Netlify builds with Node 22 and serves `dist/`. Only hashed files under `/_astro/` receive an immutable cache policy.

## Search and AI discovery

Astro generates [robots.txt](https://combinepdf.now/robots.txt) and [sitemap.xml](https://combinepdf.now/sitemap.xml) from the configured site and public routes. The sitemap includes screenshots, examples and the Demo video. Update the relevant editorial dates in `src/data/revisions.ts` when content changes. The sitemap and WebPage JSON-LD share those dates. Deployment time alone never changes them.

Each indexable page links to [llms.txt](https://combinepdf.now/llms.txt). Its [full reference](https://combinepdf.now/llms-full.txt) adds the tool instructions, Chrome guides and FAQ. Both files use `src/data/llms.ts` and the same product data as the pages. Keep private documents and temporary download URLs out of both references.

### Bing Webmaster Tools

Keep the public `msvalidate.01` verification tag on the root page in `src/layouts/Layout.astro`. Check the production sitemap in [Bing Webmaster Tools](https://www.bing.com/webmasters/) and [Google Search Console](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Acombinepdf.now). Both services use the same canonical URLs.

### IndexNow

The Astro build checks the sitemap against the canonical and robots tags in the rendered HTML. It writes the public host proof and `indexnow.json` to `dist/`. The manifest contains only a deploy ID, canonical URLs and fingerprints of each title, description and main text. Local builds and tests never notify search engines.

On a production release, the Netlify `deploy-succeeded` function verifies the deploy ID on [the live domain](https://combinepdf.now/indexnow.json). The first submission covers the sitemap. Later submissions include only new, edited or removed URLs. CSS, scripts and asset filenames are ignored.

Check the function log for the IndexNow HTTP status, URL count and deploy ID. A 200 or 202 response saves the snapshot in Netlify Blobs under `indexnow/submitted`. A rejected request leaves changes pending for the next production deploy. Check actual indexing separately in Bing Webmaster Tools.

## Local file tools

### Merge PDF

The picker accepts two PDFs together or one at a time. If a batch would exceed two, it shows the store prompt and keeps the previous selection unchanged. It never forwards files to the extension. An explicit return restores the selection.

The worker starts only when the visitor clicks Merge PDFs. It loads the bundled pdf-lib, checks the file count again and copies pages in the selected order. Password-protected documents and interactive forms require separate handling and are rejected. The web version does not preserve document-level features such as bookmarks. Cancel, timeout or page exit stops the worker. Starting over or leaving revokes the result URL. There is no upload endpoint or persistent document storage.

For a browser check, use two PDFs with different page counts. Reverse their order, download the result and inspect the join. Try three PDFs in one selection, then add a third to an existing pair. Both paths should offer the extension without producing a partial PDF. Check that the network carries no document data.

### Split PDF

The split picker accepts a single PDF. The worker reads the page count on selection, holds the parsed source and waits for a valid interval. It copies consecutive page ranges into numbered PDFs and uses fflate to package them into one ZIP. The intervals must create at least two parts. A second file opens the Chrome extension prompt without replacing the first file. Reset, cancellation and page exit release the worker and any result URL.

For a browser check, split an eight-page document every three pages. Expect three PDFs of three, three and two pages. Confirm that the last page and rotations survive. Test an invalid interval, one page, a form, multiple files dropped at once and another file dropped after selection.

### Extract PDF pages

Choose a single PDF or open the sample report, then select one or two pages. The sample loads only on request and uses the same export path as personal documents. PDF.js and its worker load after the file passes validation. The picker renders up to eight thumbnails at a time and still works by page number when previews are unavailable. The export worker keeps its own source until export or reset. The worker rejects duplicates and out-of-range selections and copies the selected pages in source order. A third selection shows the extension prompt. Returning keeps the previous two pages.

### Combine PDF and JPG

Add a PDF and a JPG or JPEG together or in either order. Swap the files to put the photo first or last. Both the picker and worker check the pair. Verify a rotated camera image and a multi-page PDF in both orders.

### JPG, PNG and WebP to PDF

The three converters have individual URLs and accept one image per operation. JPG and JPEG share the same page. Each converter checks the actual image format and converts on selection. Animated PNG and WebP files are rejected. The image tools decode the file locally, apply its orientation, render it on white, limit its longest edge to 4,096 pixels and preserve its proportions. The preview uses the same image as the output PDF. Start over or leave the page to release the preview and download URLs.

### Build and privacy checks

The worker and extension videos load on demand. Run `npm test` to build, check document handling, compare titles and instructions with the seven WebApplication and HowTo entries, and verify the generated `/llms.txt` against indexable URLs. Use a browser for the image checks and confirm no input data appears in the network requests or storage.

## Measuring the installation path

Store links use `utm_source=site`, `utm_medium=referral`, `utm_campaign=install_<page>` and the link placement in `utm_content`. The homepage retains `install_home`. The seven tools use `install_merge_pdf`, `install_tool_split_pdf`, `install_tool_extract_pages`, `install_tool_combine_pdf_jpg`, `install_tool_jpg_to_pdf`, `install_tool_png_to_pdf` and `install_tool_webp_to_pdf`. The split guide uses `install_split_pdf`. Compare the `tool`, `limit` and `result` placements separately.

[Yandex Metrica counter 116694959](https://metrika.yandex.ru/stat/conversion_rate?id=116694959&goalsConversionViewKind=List) runs only on `combinepdf.now`. Local and hosted previews skip analytics. Set `VITE_METRIKA_ID=0` to disable tracking at build time or supply another counter with matching goals.

Keep field recording off in [Metrica settings](https://metrika.yandex.ru/settings?tab=common&id=116694959). Webvisor, click maps and automatic link tracking are disabled on all seven local file tools. All file areas and the embedded feedback form on `/uninstall/` use `ym-hide-content`. Only send fixed event names and approved page and placement values. Keep file names, file contents, result URLs and raw errors out of event parameters.

| Goal | Meaning |
| --- | --- |
| `sample_page` | Turned a page in the example, with `page_number` |
| `video_click` | Opened the demo from the homepage or started the tutorial from the demo page. Filter by page |
| `preview_started` | Started a local export or image conversion |
| `preview_succeeded` | The browser produced a PDF or ZIP |
| `preview_download` | Clicked Download PDF or Download ZIP. The site cannot confirm the save |
| `preview_limit` | Saw the prompt after selecting too many files or pages, or choosing Merge 3+ files |
| `cws_install_click` | Clicked a store link, with `placement` |
| `welcome_open` | Navigated to the welcome page, excluding reloads and history traversal |
| `cws_welcome_24h` | Opened welcome from outside the site within 24 hours of a store click, with the last clicked `placement` and `source_page` |

Every goal includes `page` and `locale`. Extract adds `example: true` to the four preview events only while working with the supplied report. The two welcome goals overlap. The attributed goal is a subset of fresh opens. The browser stores only the most recent source page, link placement and timestamp for attribution. A qualifying visit consumes that marker once. The next visit clears expired markers. Blocked storage prevents attribution but general click and welcome goals still work.

Record the release date and compare equal windows before and after deployment. Group historical `site / cpc` and current `site / referral` traffic under source `site`. Compare store `page_view` and `install` events in the [Chrome Web Store GA4 property](https://developer.chrome.com/docs/webstore/google-analytics). Compare activation separately using the extension’s `first_export_completed` event.
