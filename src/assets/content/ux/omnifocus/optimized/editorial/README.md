# Caption preview derivatives

Lossless derivatives of the approved preview WebPs one directory above. Only completely transparent rows were removed; every retained visible pixel and alpha value was verified unchanged. Source previews and full-size enlargement files remain intact. No product content, shadow pixels, or side padding was removed. The hero retains exactly 10 transparent top rows; other previews retain their original top padding.

- omnifocus-3-ipad: 1400 × 1078 → 1400 × 857; 104 transparent top rows and 117 transparent bottom rows removed, leaving 10 transparent top rows.
- tags-sidebar: 1400 × 1066 → 1400 × 1058; 8 transparent bottom rows removed.
- omnifocus-inspectors: 1400 × 1402 → 1400 × 1363; 39 transparent bottom rows removed.

## Dark-mode Tags window

`omnifocus-tags-window-{preview,large}.webp` derive from `../../omnifocus-tags.png`. The window crop is x=130, y=108, width=2115, height=1557 in the 2375 × 1845 original. Red backdrop pixels are made transparent only within the four 16px corner squares, preserving the observed rounded window border. Interface RGB pixels remain unchanged in the lossless full-size derivative; the preview is resized to 1400px wide. The original red-background source and prior optimized files remain intact.

## Custom Perspectives window and open menu

`omnifocus-perspectives-window-{preview,large}.webp` derive from `../../omnifocus-perspectives.png`. The plum surround is masked outside the observed light-neutral window/menu edges, preserving all pixels between each row’s outer edges, including the complete menu extending below the window. A one-pixel edge allowance retains the rounded border. Crop: {"left":278,"top":189,"width":2102,"height":2054}. The full-size derivative uses lossless encoding; preview width is 1400px. The original source and prior optimized files remain intact.

## Forecast window

`omnifocus-forecast-window-{preview,large}.webp` derive from `../../omnifocus-forecast.png`. Crop: {"left":158,"top":111,"width":2292,"height":1688}. Gold backdrop pixels outside the rounded border are made transparent only within the four 16px corner squares. The full Calendar Events callout, outline highlight, window border and interface RGB pixels remain intact. Full-size encoding is lossless; preview width is 1400px. Original source and prior optimized files remain intact.

## iOS inspector comparison

`omnifocus-inspectors-panels-{preview,large}.webp` derive from `../../omnifocus-inspectors.png`. Crop: {"left":250,"top":234,"width":1870,"height":1905}. Both complete screen rectangles are preserved, including the status bars, existing rounded sheets, bottom controls and home indicators. Only the plum surround and the 108px gap between the screens are removed/made transparent; original panel spacing is retained. Panel RGB pixels are unchanged in the lossless full-size derivative. Preview width is 1400px. Original source and prior optimized files remain intact.

## Tags sidebar window

`tags-sidebar-window-{preview,large}.webp` derive from `../../tags-sidebar.png`. Crop: {"left":112,"top":76,"width":2112,"height":1554}. The original window’s opaque bounds define the crop; only residual translucent shadow below alpha 128 is removed within its four 16px corner squares. Rounded window edges and interface content remain intact. The full-size derivative uses lossless encoding, and the preview is 1400px wide. Original source and earlier optimized assets remain unchanged.
