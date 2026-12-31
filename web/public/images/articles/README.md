# Article images: sources and licenses

Every file in this folder was made by the project or derives from a public-domain source.
Nothing here needs attribution, but the source photo is credited below anyway.

Regenerate the raster figures with `python3 web/scripts/article-images/build.py`
(needs `vips` with JPEG/WebP/AVIF support and `rsvg-convert`). The SVG diagrams are
hand-written; edit them directly.

## Source photo

| | |
|---|---|
| File | `web/scripts/article-images/source/grand-prismatic.jpg` (not served) |
| Title | Grand Prismatic Spring (Yellowstone NPS catalog #20163d) |
| Author | Curtis Akin, Yellowstone National Park (National Park Service), August 2013 |
| Source | <https://commons.wikimedia.org/wiki/File:Grand_Prismatic_Spring_(18650461993).jpg> (1920px rendition) |
| License | Public domain: work of a U.S. federal employee (`PD-USGov-NPS`), license confirmed by the Commons Flickr review |
| Checked | 2026-12-13 |

A 1400px copy is served as `/images/sample.jpg` for the homepage's "try a sample photo" link.

## Files

| File | Used in | Origin | License |
|---|---|---|---|
| `compression-quality-ladder.webp` | compression-guide | Crops of the source photo, re-encoded by `build.py` | Public domain (derivative of PD photo) |
| `compression-artifacts.webp` | compression-guide | Photo crop plus generated text and gradient, `build.py` | Public domain photo + own work |
| `chroma-subsampling.webp` | compression-guide | Crops of the source photo, `build.py` | Public domain (derivative of PD photo) |
| `format-comparison.webp` | image-formats-explained | Crops of the source photo, `build.py` | Public domain (derivative of PD photo) |
| `png8-vs-png24.webp` | image-formats-explained | Crops of the source photo, `build.py` | Public domain (derivative of PD photo) |
| `transparency-jpeg-vs-png.webp` | image-formats-explained | Generated illustration, `build.py` | Own work |
| `sprite-sheet-grid.png` | what-are-sprite-sheets | Generated pixel art, `build.py` | Own work |
| `grid-vs-packed.svg` | what-are-sprite-sheets, sprite-sheet-optimization | Hand-written SVG | Own work |
| `request-waterfall.svg` | sprite-sheets-vs-individual-images | Hand-written SVG (illustrative timings) | Own work |
| `lcp-filmstrip.svg` | web-performance-guide | Hand-written SVG (illustrative) | Own work |
| `layout-shift.svg` | web-performance-guide | Hand-written SVG | Own work |
| `test-photo.webp` | compression-tests | 640px preview of `/images/sample.jpg` | Public domain (derivative of PD photo) |
| `test-screenshot.webp` | compression-tests | 640px preview of a sosquishy.io home page screenshot, 2026-12-30 | Own work |
| `test-illustration.webp` | compression-tests | 640px preview of the project's old social banner | Own work |
| `srcset-sizes.svg` | best-practices | Hand-written SVG; byte sizes printed by `build.py` | Own work |

"Own work" files are released under the repository's MIT license (see `/LICENSE`).
