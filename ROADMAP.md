# Roadmap

## Phase 2: Core Functionality (Done)

- Image optimization via libvips/bimg
- Custom dimensions + quality controls
- Format conversion (JPEG, PNG, WebP, AVIF, GIF)
- URL fetching with security controls
- Binary response option
- Batch processing endpoint

## Phase 3: CLI & Tools (Done)

- `imgopt` CLI
- Progress + summary reporting
- `.imgoptrc` config support

## Phase 4: Testing & Quality (Done)

- Unit tests for services (~84% coverage)
- Integration tests for routes (~70% coverage)
- Fixtures + coverage reporting
- GitHub Actions CI

## Phase 4.5: Spritesheet Enhancements (Done)

- Smart packing modes (optimal/smart/preserve)
- Dynamic `imagePath` parameter
- Compression size warnings
- Power-of-two dimension capping
- Transparent frame validation
- Swagger documentation refresh

## Phase 5: API Enhancements (Done)

- OpenAPI/Swagger
- API key authentication
- Rate limiting
- Usage metrics

## Phase 6: Web Interface (Done)

- Next.js frontend with drag-and-drop UI
- Typed API client + responsive design
- Comparison slider, zoom/pan, shareable results
- Dockerized full stack
- Pending: dashboard + history (Phase 6.1)

## Phase 7: SaaS Features (In Progress)

- User auth + roles
- Multi-tenant limits
- Subscriptions/billing
- Cloud storage integrations (S3/GCS)
