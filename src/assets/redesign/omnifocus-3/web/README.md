# OmniFocus 3 editorial web variants

These are derivatives of the approved SVG masters one directory above. The masters and original PNG enlargements remain intact. Do not substitute the schematic editorial mockup for product evidence.

| Web variant | Master SHA-256 | ViewBox |
|---|---|---|
| `omnifocus-tag-density-refined-web.svg` | `0c3a0ab23f524b446fe8909d1a161c6c5c6ec3f7fad4749fcd25acc9d6fecef0` | `96 230 1280 526` |
| `omnifocus-forecast-integration-web.svg` | `f1545303652c64e4c0ddc398c997770a04442251169f328b5131ff69f1254b03` | `48 266 1344 518` |

Removed: repeated project identifiers, large editorial headlines, redundant introductory text, decorative numbering, surrounding framing rules and excess canvas padding. Original title/description accessibility metadata remains. All explanatory primitives, comparison text, calendar colors, tag capsules, overflow indicators, row-height braces, shared-width annotation and Forecast legend are retained without redrawing. The source footer notes are native HTML next to the original captions in `omnifocus-3.mdx`.

`derive.py` reproduces the variants using Python's standard library. Source geometry is unchanged; tighter viewBoxes preserve the diagram's proportions. The on-page variants use Geist. An adjacent keyboard-accessible enlargement button opens the unchanged approved master PNG, including its full framing.

During reference review, the tag-density variant's right-hand annotation column was moved to x=800, its headings set to 24 SVG units, and its explanatory copy reflowed without changing the wording. This keeps the annotations within the page's body-copy measure while retaining the task-row artwork and overall 1280 × 526 viewBox scale. The two row separators are rendered at the same vertical positions by CSS so their width follows the responsive body-copy measure independently of the artwork. Masters remain unchanged.

The Forecast variant was subsequently compacted during reference review: outer row widths 628→460 SVG units, inner row widths 626→458, second column translated left by 168 units, and canvas width 1344→1008. Explanatory sentences wrap onto two lines without copy changes. Its 720px desktop cap preserves the former text/icon rendering scale while fitting inside the body-copy measure. Original master geometry remains unchanged.
