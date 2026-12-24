# Production preview and migration QA

The release candidate was built from an isolated snapshot of the current working tree, including new files and excluding ignored files. Dependencies were installed with `npm ci`. The built Cloudflare Pages Worker was served locally with Wrangler at `http://127.0.0.1:4382/`. No remote environment was changed.

## Route inventory

See [production-route-inventory.csv](./production-route-inventory.csv) for the request paths, HTTP statuses, and redirect destinations. The crawl found 102 successful responses, 33 permanent redirects, and eight expected 404s, with no broken requests across 141 HTML-referenced local assets. It covered the six product case studies, creative listing and its filters, individual creative works, Omni overview, About, writing, prior collection URLs, and negative cases. The 102 successful responses include filter URL variants. The crawl checked linked local pages and static HTML references to images, scripts, styles, icons, media, and the résumé. It checked for a single H1, a title and description, and the expected canonical URL on each successful page.

## Migration findings

- Legacy Product Design and Creative Work collection URLs return permanent redirects. The old creative detail pages lead to the corresponding collection or individual work. The dynamic case study route now serves only the six curated product case studies after checking legacy redirects.
- Missing paths, the previous screenshot preview URL in production, and the unlisted writing template return a branded 404 at the original address. Prototype property names cannot be mistaken for redirect entries. Invalid encoded fragments no longer interrupt the creative gallery.
- The redesigned page routes use the portfolio layout. The older layout, navigation components, styles, and creative MDX source still exist in the repository. They were retained as source material and where referenced by existing component tests. The clean build excludes ignored local files such as `.DS_Store`.
- The degree case study uses the site's accessible accent for small Results labels. Gallery layout writes run outside ResizeObserver delivery to avoid WebKit resize warnings.
- The Three-Pane iPad preview is roughly 74 KB, down from 1.03 MB. The Particle Bunni cover preview is roughly 455 KB, down from 1.42 MB. The lightboxes retain full-size originals.

## Browser and regression verification

- The clean Astro build completed with zero errors and zero warnings from Astro check. The Cloudflare adapter emitted its existing bundle cleanup warning.
- The desktop and mobile Chromium suite passed 83 tests on the production build with five project-specific skips. Its last two failures came from a stale photo lightbox button selector. Both tests passed when rerun on the same build with the selector corrected. The broad viewport sweep covered 102 public destinations and filter URLs at 12 widths on both Chromium profiles.
- Chromium, Firefox, and WebKit each passed 70 layout checks across 14 representative routes and five widths. Chromium's automated accessibility checks on those routes reported no violations after the contrast fix. The Vimeo module error in Firefox remains an external media finding.
- All 16 unit tests passed. The production suite also exercised the original local video recordings, keyboard focus, image enlargement, responsive navigation, and creative filters.

## Mobile performance sample

One cold Chromium load per route used a 390px viewport, 150ms latency, 1.6 Mbps download, and a simulated 4× CPU slowdown. Results are local lab observations. The Creative Work feature rotates, so before and after figures for that route can reflect different images.

| Route | Largest contentful paint after fixes | Local transfer | Layout shift |
| --- | ---: | ---: | ---: |
| Home | 0.71 s | 2,101 KiB | 0.001 |
| Creative Work | 2.62 s | 1,560 KiB | 0.002 |
| The Omni Group | 5.14 s | 918 KiB | 0 |
| OmniFocus 3 | 1.67 s | 253 KiB | 0.001 |
| OmniFocus Three-Pane | 1.54 s | 235 KiB | 0.001 |

The Three-Pane page started at 6.36 s and 1,170 KiB in the same setup. The Omni Group overview remains the slowest sampled page. Measure it again on the hosted preview before judging the effect of production caching and network timing.

## Release checks still needed on a hosted preview

- Verify Vimeo playback against the intended hostname. Direct requests to Vimeo player endpoints returned 401 during the audit, while corresponding watch links returned 200 and tested thumbnails resolved. Firefox also reported an intermittent Vimeo player module loading error. Check embed domain permissions and playback in a real browser. The LinkedIn profile blocked the automated request and needs a human check.
- Recheck real-device Safari, production-domain redirects and headers, and mobile performance using the hosting configuration. The local preview used the repository's installed Wrangler runtime and its supported compatibility date.
- Review search indexing and social cards on the hosted preview. Canonical URLs and metadata passed the local crawl. The repository has no sitemap or robots file.
- Capture the reviewed changes as a release revision before shipping and identify the previous deployment as the rollback target.

## Hosted preview and rollback

- Preview branch: `portfolio-release-qa`. [Open hosted preview](https://portfolio-release-qa.grayson-west-portfolio.pages.dev/). Cloudflare lists this branch as Preview and `main` as Production.
- Native macOS Safari 27.3 loaded the hosted 24 Brix Vimeo player with its Play and Watch on Vimeo controls. Direct HTTP probes were rejected by Vimeo, so their responses do not establish an embed failure in Safari. Continuous playback was not exercised. Safari also opened Creative Work and the Photography filter returned all 24 works.
- Hosted smoke checks returned 200 for the main pages, 301 for the old product and photography listings, and 404 for missing routes and the development screenshot preview. Fingerprinted static assets use a one-year immutable cache policy. The live apex redirects HTTP to HTTPS and returns 200 on HTTPS. The live `www` hostname returns 404. Resolve the preferred-host redirect before launch. The live apex homepage did not send HSTS, CSP, or nosniff in the checked response. Set and verify the desired production policies separately.
- The current successful production deployment is `c8907349-91ba-4541-89a1-05c9e464f103` from `main` at commit `25783bd`. Its [deployment URL](https://c8907349.grayson-west-portfolio.pages.dev/) returned 200. Reconfirm it is current immediately before any later release. If the release fails, select this deployment in [Cloudflare Pages Deployments](https://dash.cloudflare.com/62a830a07759a4737d0246346a063c03/pages/view/grayson-west-portfolio/c8907349-91ba-4541-89a1-05c9e464f103) and choose **Rollback to this deployment**. After rollback, check the live homepage, case study, creative gallery, and an asset. No rollback was executed. DNS and zone-level settings require their own rollback.
- The final preview build is [deployment 47342738](https://47342738.grayson-west-portfolio.pages.dev/). Its rendered pages, redirects, and 404s now send `X-Robots-Tag: noindex`, matching the indexing policy already sent for preview static assets. The middleware targets only subdomains of the project's Pages hostname, leaving the apex production domain outside its scope.

The preview branch was refreshed with the two trimmed Three-Pane diagrams in [deployment 8301f7a0](https://8301f7a0.grayson-west-portfolio.pages.dev/). Both diagrams passed local desktop and mobile checks. The hosted case study returned 200 and `X-Robots-Tag: noindex`, and its HTML contained both revised view boxes and labels with no captions or enlarge controls.
