# Portfolio release review

- Candidate: [Cloudflare QA preview](https://7f8b0a36.grayson-west-portfolio.pages.dev/). The working source and public assets were compared with the QA build inputs.
- User sign-off: The header and navigation work on the user's phone. The 24 Brix Vimeo embed plays in Safari.
- Verification: [Production migration QA](./production-migration-qa.md) and [route inventory](./production-route-inventory.csv). The latest mobile header and diagram changes received targeted preview checks.
- Rollback baseline: Cloudflare Pages production deployment `c8907349-91ba-4541-89a1-05c9e464f103`; Git commit `25783bd`. Reconfirm it is current immediately before launch. If a release fails, restore that Pages deployment and verify the homepage, case study, gallery and an asset.
- Host redirect: Match only `http.host eq "www.graysongwest.com"`. Return 301 to `concat("https://graysongwest.com", http.request.uri.path)` with query preservation enabled. Verify both HTTP and HTTPS against a path with a query string. This is a zone rule, separate from the Pages deployment. To undo it independently, disable only that rule.
- Release gate: Record the final commit and build output, confirm the current production rollback target, and obtain approval before publishing the site to production.

## Review candidate and host verification

- Frozen source commit: `2a35eaad3352afd28ca2ed33ba58123136ef4a7f`. Clean dependency installation and production build passed.
- [Exact candidate preview](https://0592cd8b.grayson-west-portfolio.pages.dev/). Both revised Three-Pane diagrams, the in-flow mobile menu, and preview `noindex` passed hosted checks.
- Cloudflare enabled the rule `Portfolio www to apex`. The actual wildcard is `http*://www.graysongwest.com/*`, destination `https://graysongwest.com/${2}`, status 301, and query preservation enabled. All four HTTP/HTTPS root and path/query redirect checks matched. Following the www homepage redirect with curl reaches the production apex and returns 200. No DNS records were changed.
- The production deployment remained `c8907349-91ba-4541-89a1-05c9e464f103` when checked during release preparation. No production site deploy or Git push was performed.

## Production release

- Released the approved build from `2a35eaad3352afd28ca2ed33ba58123136ef4a7f` to Cloudflare Pages production on `main`. Deployment ID: `e7a5328e-8e4d-46e7-ace8-020144b20674`.
- Verified the live homepage, Creative Work, Omni overview, 24 Brix embed, Three-Pane case study, About, and Writing returned HTTP 200 without preview noindex. Missing and development-only routes returned 404. The live stylesheet matched the approved preview and retained immutable caching.
- Mobile touch and narrow desktop click tests in WebKit opened and closed the in-flow menu, restored the layout, and reached About with JavaScript disabled. The site name aligned with the header divider in both tests.
- Both HTTP and HTTPS requests to www returned 301 to the HTTPS apex, preserving the requested path and query. The prior production deployment `c8907349-91ba-4541-89a1-05c9e464f103` remained listed for rollback.
