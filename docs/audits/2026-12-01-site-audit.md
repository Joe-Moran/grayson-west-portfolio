# Site audit — December 1, 2026

Scope: source review, production HTML for homepage, UX listing and Album Art, live image response headers, build, lint, stylelint and unit tests. No implementation changes. This is not a browser Lighthouse run or a WCAG conformance certification. Network totals below are referenced original assets, not measured initial transfers; lazy loading delays offscreen images.

## Priority 1: Image delivery

- Homepage four card PNGs total 10.21 MB. Live UX card response confirms image/png, 2,381,833 bytes.
- UX listing references 36.34 MB of raw image assets. Largest backgrounds include 27.jpg (9.24 MB) and 18.jpg (8.32 MB).
- Album Art references 122.51 MB of originals, including 14.99 MB album-1.png, 13.67 MB album-3.png, 13.57 MB album-2.png and 12.37 MB dark-reward.jpg.
- No img srcset attributes on these three production pages. WorkCard, LightboxImage and ScreenshotImage use raw img URLs. Thumbnails and lightboxes share the same source.
- LightboxImage has no intrinsic width/height. WorkCard image tags also omit dimensions. ScreenshotImage does preserve imported image dimensions.
- Hero Picture defaults to lazy loading; prominent above-fold imagery should be prioritized. Its transformation requests have format but no responsive widths.
- Inventory: 188 raster assets across src/assets and public, totaling 563.3 MB; this is repository content, not a page download.

Recommended: generate appropriately sized WebP/AVIF previews and responsive srcsets; retain a larger optimized enlargement fetched on click. Optimize card backgrounds separately. Set dimensions and correct hero loading priority. Decide build-time vs Cloudflare transformation strategy after confirming account limits; avoid assuming paid features.

## Priority 2: JavaScript, fonts, caching

- Header and scrolling text use client:only React. Their content depends on successful JavaScript loading; marquee library returns null until mounted. This creates a plausible blank-state failure mode, not proof of the previously reported intermittent issue.
- vite.build.minify is explicitly false. Enable minification and compare output. React client chunk from current build is approximately 142 KB uncompressed.
- Fonts use external CSS @imports; Poppins requests all weights and italics. Reduce to needed styles and consider local fonts.
- Live fingerprinted card assets have a four-hour cache lifetime with revalidation; consider immutable caching for hashed assets only.
- CaseStudyVideo correctly defers the MP4 source until Play, uses preload=none, posters and a noscript link. Preserve this behavior.

## Priority 2: Accessibility and markup

- Skip link CSS hides it without a focus-visible reveal rule.
- Lightbox has Escape dismissal but lacks dialog semantics, initial focus, focus containment and focus restoration.
- Mobile navigation locks body scrolling but lacks Escape handling and focus containment/restoration.
- Layout owns a main landmark while several page components add nested main elements.
- No prefers-reduced-motion handling found for scrolling text.
- Decorative trait images omit alt attributes.
- Many MDX figures wrap LightboxImage, which renders another figure, creating unnecessary nested figures.
- Shared meta description remains the placeholder Astro description.

## Priority 3: Checks and maintenance

- Build passes: 0 errors, 0 warnings in Astro diagnostics, 325 hints. Many hints come from dist being included in checking. Adapter also emits an unused-chunk cleanup warning.
- ESLint passes, but script extensions exclude .tsx and .jsx; passing does not cover all React files.
- Unit tests: 4 pass, 5 fail across two files. Rerun outside sandbox reproduced failures. Assertions use obsolete mobile-menu props and accessible labels; inspect and update meaningful behavior tests.
- Stylelint: 131 errors. Includes formatting/order and broader existing configuration issues; inspect before bulk fixing.
- Playwright config has no active baseURL/webServer. No browser performance scores or visual QA claimed.
- Unused UX draft diagrams and standalone persona portraits remain untracked; do not mix them into cleanup commits without deciding retention.
- Portfolio route supplies an unnamed image slot that PostPageLayout does not render. Review and remove redundant route code.

## Baked-background migration

Inventory candidates using existing LightboxImage: older OmniGraffle screenshots, older OmniFocus feature screenshots, legacy UX preview cards. LightboxImage usage alone does not establish a baked background; photographs, finished print artwork, logos and approved diagrams should not automatically receive frames.

Inspect each candidate, locate an original unframed source, record frame color and sizing, then migrate to ScreenshotImage / WorkCard frameColor. Preserve existing captions and enlargement. Do not crop away artwork or put a second colored frame around an already composed image.

## Suggested implementation sequence

1. Responsive optimized image delivery for shared components; homepage and UX cards first, then galleries. Compare original and optimized payloads and visual quality.
2. Stable rendered navigation/scrolling text, minification and font loading.
3. Keyboard accessibility, landmarks and metadata.
4. Repair check coverage and outdated tests; scope style cleanup to source files.
5. Review the baked-background inventory with original source images, migrating in small groups.

No dependency security audit, full link crawl, throttled-browser timing, or complete accessibility certification was performed.
