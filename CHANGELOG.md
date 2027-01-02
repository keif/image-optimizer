# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed

- The "Compression effort" and "Encoding method" sliders for WebP in the web app. Neither changed the file. The API still accepts `effort` and `webpMethod`.
- The "Compression level" and "OxiPNG level" sliders for PNG in the web app. Neither changed the file. The API still accepts `compression` and `oxipngLevel`.

### Fixed

- Lossless mode no longer runs OxiPNG at its highest level, which timed out on large sprite sheets and gave back a much bigger file. A PNG now gets the same OxiPNG level with lossless mode on or off, and `oxipngLevel` is no longer ignored in lossless mode.

## [0.2.4] - 2026-12-31

### Added

- The web app has an about page and a compression test page that lists the file sizes from three test images.
- The hosted web app skips analytics, heatmaps and ads for visitors who send Do Not Track or Global Privacy Control.

### Changed

- The web app is redesigned, in light and dark mode. Images are optimized as soon as they are chosen, and the result says so when a file grows or stays the same size. The support popup, share button, side-by-side view and technical details grid are gone.
- Sprite sheets that fit on one sheet use a smaller canvas when one holds them, instead of always packing on the largest. `maxWidth` and `maxHeight` are now hard limits.
- `/optimize-spritesheet` applies the same limits as `/pack-sprites`: `maxWidth` and `maxHeight` from 256 to 12288, and `padding` from 0 to 32. Values outside them return a 400 error.

### Fixed

- AVIF output no longer uses the slowest encoder speed. A 1400 × 924 photo that took 39 seconds takes about 4, for a file about 2% larger.
- The web app sends each image to the API once. It used to send it twice, once for the sizes and once for the file, so every image was optimized twice and counted twice in the usage metrics and rate limits.
- Rate limiting and security logs use each visitor's own address behind a reverse proxy. Previously all visitors shared one limit. Set `TRUSTED_PROXIES` to the proxy's address; forwarded headers from any other peer are ignored.
- `/pack-sprites` ignored `compressionQuality`. It now returns the compressed sheet.
- "Keep frame order" in the sprite sheet tool had no effect.
- Sprite sheet data files downloaded from the web app named an image that did not match the downloaded one.
- Packing in the web app waits for a dropped folder to finish loading, so sprites are no longer left out.
- The feedback page can load the open issues from GitHub. The site's security policy blocked the request, so the list always looked empty.
- The privacy policy, README and guides no longer make claims that were wrong or had no source.

### Security

- `POST /api/keys` was open to anyone, so a stranger could create a key and use it on the admin and key-management routes. It now works without a key only while no active key exists. If your API was reachable from the internet, list your keys and revoke any you don't recognize.
- `docker-compose.prod.yml` no longer sets `TRUSTED_ORIGINS`. Any client can send a matching `Origin` header, which skipped the API key check on every route. Remove the setting from your own configuration if you copied it.

## [0.2.3] - 2026-12-15

### Changed

- The API Docker image builds and runs on Alpine 3.25 (libvips 8.19), up from 3.24.
- The hosted web app uses self-hosted Umami analytics instead of GoatCounter. Builds without the `NEXT_PUBLIC_UMAMI_*` variables, including the standalone downloads, no longer load an analytics script.

### Fixed

- Resizing without changing the format returned the original image at its original dimensions whenever the resized file was larger. The resized image is now returned.
- Sprite sheet data files downloaded from the web app had a doubled dot in their names (`spritesheet..json`).

### Security

- Update `klauspost/compress` to 1.20.2 and `go-openapi/swag/yamlutils` to 0.27.1, each fixing a high-severity advisory.

## [0.2.2] - 2026-12-13

### Fixed

- `imgopt --version` reported `1.0.0` in every release because the version was a constant, which `-ldflags -X` cannot set. It now reports the release tag, or `dev` for local builds.

## [0.2.1] - 2026-12-13

### Fixed

- Build against libvips 8.19, which no longer installs the deprecated `vips7compat.h` header by default. bimg is pinned to upstream commit `28a4cce` (v1.1.9 plus the header removal), because no tagged bimg release includes it.
- INSTALL.md listed downloads that were never published (Linux ARM and Windows standalone/server); it now lists only real release assets.

### Removed

- Intel macOS (darwin-amd64) builds of the standalone app and API server. Homebrew no longer ships libvips bottles for Intel macOS, so they can't be built reliably in CI. The Intel Mac CLI (`imgopt-darwin-amd64`) is still released; for the app or API on an Intel Mac, use Docker or build from source.

### Security

- Manual release runs pass the version input through an environment variable and reject anything that is not a `vX.Y.Z[-suffix]` version, closing a shell injection in the release workflow.

## [0.2.0] - 2026-12-10

### Added

#### Spritesheet optimizer

- **Smart Packing Mode** - Three-tiered packing strategy for optimal efficiency vs frame order
  - `packingMode` parameter with options: `optimal` (default), `smart`, `preserve`
  - `optimal`: Maximum efficiency (85-95%), height-based sorting
  - `smart`: Balanced efficiency (60-80%) with frame order preservation via chunk sorting
  - `preserve`: Exact frame order preservation (may sacrifice efficiency)
  - Ideal for animations requiring specific frame sequences
- **Dynamic Image Path Parameter** - Customize output image filename
  - `imagePath` parameter for all spritesheet output formats
  - Fixes hardcoded "spritesheet-0.png" references in Sparrow, TexturePacker, etc.
  - Allows proper asset naming in game engines
- **Compression Size Warnings** - Intelligent feedback when optimization increases size
  - Automatic warning when output size exceeds input size
  - Shows percentage difference in `warnings` array
  - Helps users optimize settings (powerOfTwo, maxWidth/maxHeight, quality)
- **PowerOfTwo Dimension Capping** - Respects max dimensions when rounding
  - Prevents 51% size inflation at maxWidth/maxHeight boundaries
  - Caps power-of-two rounding to specified max dimensions
  - Improves predictability of output dimensions
- **Transparent Frame Validation** - Detects fully transparent frames during trimming
  - Returns descriptive error with frame name and remediation steps
  - Prevents silent failures that create invalid spritesheets
  - Error message: "Frame '{name}' is fully transparent after trimming. Disable trimTransparency or check source image."
- **Comprehensive Swagger Documentation** - Interactive API docs at `/swagger/index.html`
  - All Phase 4 parameters documented with examples
  - Deprecation warnings for old parameters (`preserveFrameOrder`)
  - Request/response schemas with validation rules
- New `preserveFrameOrder` query parameter for spritesheet endpoints
  - Available on `/pack-sprites` (default: false) and `/optimize-spritesheet` (default: true)
  - Preserves sprite upload order instead of height-based sorting
  - Critical for maintaining animation frame sequences
  - **DEPRECATED**: Use `packingMode=preserve` instead
- New `compressionQuality` query parameter for spritesheet endpoints
  - Options: `fast`, `balanced` (default), `best`
  - Controls PNG compression level and OxiPNG optimization level
  - Trade-off between processing speed and file size
- Comprehensive test suite for spritesheet service (76 total tests, up from 72)
  - Frame order preservation tests
  - Duplicate frame handling tests
  - Compression quality tests
  - Real spritesheet optimization tests
  - Transparent frame validation tests (4 new tests)
  - Packing mode tests (optimal/smart/preserve)
  - PowerOfTwo capping tests
  - Compression warning tests
- Documentation for `/optimize-spritesheet` endpoint in README
- Troubleshooting guide for animation issues in README
- **Selective frame trimming** - `trimOnly` and `trimExcept` glob patterns choose which frames get trimmed, on both `/pack-sprites` and `/optimize-spritesheet`, with matching controls in the web UI

#### Image optimizer and web app

- AVIF uploads in the web uploader, with a message naming any file that isn't a supported image type
- Warning banner for uploads over 10MB
- AdSense ad slots on the homepage and articles, with the matching Content Security Policy entries

### Fixed

- **Shape distortion bug**: Fixed "<" pattern appearing in optimized spritesheets
  - Root cause: Height-based sorting destroyed original spatial layout
  - Solution: Added `PreserveFrameOrder` option to skip sorting
- **File size increase bug**: Fixed ~1MB file size bloat in optimized spritesheets
  - Root cause: Fast PNG compression (level 1) with low OxiPNG level
  - Solution: Added configurable compression quality settings
- **XML frame order bug**: Fixed frames appearing out of sequence in Sparrow XML
  - Root cause: Packing algorithm reordered sprites without preserving original index
  - Solution: Added `OriginalIndex` tracking to `Sprite` struct
- **Animation framerate bug**: Fixed duplicate frames being removed from animations
  - Root cause: Deduplication removed duplicate frame entries from XML
  - Solution: Preserve all frame names in XML via reverse name mapping
- **PowerOfTwo size inflation**: Fixed 51% size increase when using powerOfTwo with maxWidth/maxHeight
  - Root cause: Power-of-two rounding ignored max dimension constraints
  - Solution: Cap power-of-two dimensions to specified maxWidth/maxHeight
- **Silent trim failures**: Fixed fully transparent frames causing invalid spritesheets
  - Root cause: TrimTransparency didn't validate if frame became completely empty
  - Solution: Return error when frame is fully transparent after trimming
- **Canvas inflation**: The packer no longer allocates the full maxWidth/maxHeight canvas when the sprites need much less
- **Spritesheet downloads**: Output files now carry their extension and MIME type, and the web app reads the new structure instead of throwing a TypeError
- **AVIF output in Docker**: The API image now includes the AV1 encoder, so converting to AVIF no longer fails with `Unsupported compression`

### Changed

- Default compression quality changed from "fast" to "balanced"
- Spritesheet imports (`/optimize-spritesheet`) now default to `preserveFrameOrder=true`
- Enhanced Swagger documentation for spritesheet endpoints
- `preserveFrameOrder` parameter deprecated in favor of `packingMode` (backward compatible)
- Spritesheet defaults are now 4096x4096 with `packingMode=smart` (previously 2048x2048 with `optimal`)
- Maximum upload size raised from 10MB to 500MB; the 121-megapixel decompression-bomb limit still applies
- Toolchain: Go 1.26+, Node.js 26, and the API Docker image pinned to Alpine 3.24
- Removed the unused Render deployment config; production runs on Hetzner via Docker Compose

### Deprecated

- `preserveFrameOrder` parameter - Use `packingMode="preserve"` instead
  - Still functional for backward compatibility
  - Will be removed in v2.0.0

## [0.1.1-beta.3] - 2025-10-28

### Added

- Initial spritesheet optimization functionality
- MaxRects bin packing algorithm
- Multiple output format support (JSON, CSS, CSV, XML, Sparrow, Unity, Godot)

[Unreleased]: https://github.com/keif/image-optimizer/compare/v0.2.4...HEAD
[0.2.4]: https://github.com/keif/image-optimizer/compare/v0.2.3...v0.2.4
[0.2.3]: https://github.com/keif/image-optimizer/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/keif/image-optimizer/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/keif/image-optimizer/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/keif/image-optimizer/compare/v0.1.2-beta.4...v0.2.0
[0.1.1-beta.3]: https://github.com/keif/image-optimizer/releases/tag/v0.1.1-beta.3
