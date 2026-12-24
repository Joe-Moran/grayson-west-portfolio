# Grayson G West Portfolio Website

## Adding Content

### Images

**IMPORTANT**: Image files **MUST NOT** contain spaces or else Cloudflare's ImageService will not load them properly. Why? I have no idea. But the power of trial and error has led me to this conclusion.

#### Formats

- `.jpeg` (**NOT** `.jpg`)
  - Use this format for normal images, especially ones with complex colors and transitions
- `.png`
  - Use this format for anything that has a transparent background. This will be for any screenshots or samples of your work on phones.

## Redesign development

The Product Design homepage and six case studies share `PortfolioLayout`, `CaseStudyLayout`, and project metadata in `src/lib/projects.ts`. Creative Work lives under `/creative`; existing portfolio detail URLs remain available. Original media and approved copy remain the source of truth. Source/provenance notes accompany the approved diagrams, Geist font, and About photos.

```sh
npm run dev
npm run lint
npm run stylelint
npm test -- --run
npm run build
npm run test:e2e
```

Install a Playwright Chromium browser before the browser suite. If the repository's older bundled browser cannot run on the host OS, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a compatible Chromium/Chrome Headless Shell executable. Accessibility checks use the `axe-core` dev dependency. The suite includes desktop/tablet/mobile navigation and media checks, axe checks, legacy routes, 200% CSS zoom/reduced motion, and a seven-width sweep. Review screenshots are written to `/tmp/portfolio-redesign-previews`.

No deployment command is part of these checks. Production deployment requires separate approval.
