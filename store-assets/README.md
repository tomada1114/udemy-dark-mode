# Store assets

Keep artwork uploaded through the Chrome Web Store and Microsoft Edge Add-ons dashboards
here. This directory is outside WXT's `public/` and `src/` inputs, so its contents are
not included in either extension build or zip.

Use these names when preparing the real extension's uploads:

| File or directory       | Dashboard upload                            |
| ----------------------- | ------------------------------------------- |
| `chrome-icon.png`       | Chrome store icon, with transparent padding |
| `edge-logo.png`         | Edge extension logo                         |
| `screenshots/<locale>/` | Screenshots, named in display order         |
| `small-promo.png`       | Small promotional tile                      |
| `large-promo.png`       | Chrome marquee or Edge large promo tile     |

The dimensions and store-specific requirements live in
[`docs/store-listing.md`](../docs/store-listing.md). These uploads are separate from the
extension icons in `public/icon/`; replacing an upload does not replace an installed
icon.

`icon.svg` is the source artwork for the five packaged PNG icons in `public/icon/`.
Regenerate them after editing it:

```sh
for s in 16 32 48 96 128; do rsvg-convert -w $s -h $s store-assets/icon.svg -o public/icon/$s.png; done
```
