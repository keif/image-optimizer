# Metrics

Squish tracks usage, not people. We count which tools get used, where people
drop off, and which parts of the UI work, so we can fix the UX. Nothing in
our Umami setup is for ad targeting or for following one person around.
Personal data never goes into an event name or event data: no file names, no
image details, no free text.

The site also shows Google AdSense ads on the layout, the home page and the
article pages. AdSense is separate from this setup: Google loads its own
script, and none of the events below are sent to it.

This file is the reference for tagging and tracking in the web app: what we
send today, which funnels we care about, and which events feed them. Add new
events here before (or in the same PR as) the code that sends them.

Server-side usage metrics (the API's `/metrics/*` endpoints, retention and
cleanup) are covered in [METRICS_OPERATIONS.md](METRICS_OPERATIONS.md).

## Setup

Analytics run on our self-hosted Umami at `analytics.fullybakedlabs.com`,
through `@fullybakedlabs/analytics`. The config lives in one place,
[web/lib/analytics.ts](web/lib/analytics.ts).

- **Off by default.** The tracker only loads in a production build with
  `NEXT_PUBLIC_UMAMI_HOST` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID` set at build
  time. Otherwise no script is loaded and `trackEvent` is a no-op.
- **Domains.** `domains: ['sosquishy.io']`. Umami drops hits from any other
  host, so localhost, staging and the standalone binary never record.
- **Do Not Track and Global Privacy Control.** The tracker and the heatmap
  recorder are injected client-side by
  [web/components/Analytics.tsx](web/components/Analytics.tsx), which loads
  neither when the browser sends either signal. The recorder also repeats the
  hostname check, since `recorder.js` reads only `data-website-id`.
- **URL scrubbing.** `excludeSearch` and `excludeHash` in the config set
  `data-exclude-search` and `data-exclude-hash`, so query strings and hashes
  are never recorded.
- **Page views.** Umami's script records a page view on load and on
  client-side route changes. No custom page calls.
- **Heatmaps.** Umami's `recorder.js` masks inputs and does not inline
  images. Anything else that could identify someone (file names, previews)
  carries the `rr-block` or `rr-mask` class.
- **No `id="umami"` on any element.** An element with that id becomes
  `window.umami`, the tracker skips installing its API, and every custom event
  is silently lost (fixed in #89). The injected tracker has no id.

Shared helpers in `web/lib/analytics.ts` keep values coarse:

- `countBucket(n)`: `1`, `2-5`, `6-20`, `21+`
- `savingsBucket(original, optimized)`: `under_25`, `25-50`, `50-75`, `over_75`
- `formatLabel(format)`: `jpeg`, `png`, `webp`, `gif`, `avif`, `other`

## Current events

Every custom event the code sends today.

| Event | Fires when | Where | Data |
| --- | --- | --- | --- |
| `image_optimized` | Optimizer returns a result and the optimized file | [web/app/page.tsx:60](web/app/page.tsx) | `output_format` (formatLabel), `batch` (always `1` today), `savings` (savingsBucket) |
| `image_downloaded` | User clicks Download Optimized Image | [web/app/page.tsx:89](web/app/page.tsx) | `output_format` (formatLabel), `count` (always `1` today) |
| `spritesheet_packed` | Pack (from sprites) or import (sheet + XML) succeeds | [web/app/spritesheet/page.tsx:101](web/app/spritesheet/page.tsx), [:144](web/app/spritesheet/page.tsx) | `mode` (always `smart`) |
| `spritesheet_downloaded` | User downloads sprite sheet output | [web/components/SpritesheetResults.tsx:12](web/components/SpritesheetResults.tsx), called at lines 29, 48, 178, 238 | `kind`: `sheet`, `all_sheets`, `format`, `all_formats` |
| `article_tool_clicked` | User clicks the call-to-action link at the end of an article | `TrackedLink` ([web/components/TrackedLink.tsx:23](web/components/TrackedLink.tsx)) in each `web/app/articles/*/page.tsx` | `article` (the article slug) |
| `donate_clicked` | User clicks a support link | [web/app/layout.tsx:75](web/app/layout.tsx) (nav), [web/components/SupportBanner.tsx:33](web/components/SupportBanner.tsx) and [:43](web/components/SupportBanner.tsx) (banner) | `location`: `nav`, `banner` |

`donate_clicked` uses Umami's `data-umami-event` attributes instead of
`trackEvent`. Both land the same way.

Known gaps in the current events:

- `spritesheet_packed` fires from both the pack and import flows with the
  same data, so the two can't be told apart.
- The banner's two links (Buy Me a Coffee and GitHub Sponsors) send the same
  data.
- Nothing fires when a file is chosen or when a request fails, so we can't
  see drop-off before the first result.

## Funnels

Build these in Umami's Funnels report. Each step is a page view or an event.

### 1. Optimize an image

The main tool on `/`.

| Step | Measured by | Status |
| --- | --- | --- |
| Lands on the optimizer | page view `/` | EXISTS |
| Picks an image | `image_selected` | PROPOSED |
| Gets a result | `image_optimized` | EXISTS |
| Downloads it | `image_downloaded` | EXISTS |

Failure branch: `optimize_failed` with `tool=image` (PROPOSED) shows where
people give up between picking and getting a result.

### 2. Build or optimize a sprite sheet

The tool on `/spritesheet`, in pack or import mode.

| Step | Measured by | Status |
| --- | --- | --- |
| Lands on the sprite sheet tool | page view `/spritesheet` | EXISTS |
| Adds files | `sprites_selected` | PROPOSED |
| Gets a sheet | `spritesheet_packed` (add `source`) | EXISTS, field PROPOSED |
| Downloads output | `spritesheet_downloaded` | EXISTS |

Filter on `source` to compare pack and import. Failure branch:
`optimize_failed` with `tool=spritesheet_pack` or `spritesheet_import`
(PROPOSED).

### 3. Article to tool

Do the articles send people to the tools, and do those people use them?

| Step | Measured by | Status |
| --- | --- | --- |
| Reads an article | page view `/articles/*` | EXISTS |
| Clicks through to a tool | `article_tool_clicked` | EXISTS |
| Uses the tool | `image_optimized` or `spritesheet_packed` | EXISTS |

### 4. Use, then support

Does the support prompt reach people who got value from the tool?

| Step | Measured by | Status |
| --- | --- | --- |
| Downloads a result | `image_downloaded` or `spritesheet_downloaded` | EXISTS |
| Clicks a support link | `donate_clicked` | EXISTS |

Split by `location`. Adding `target` (PROPOSED) splits the banner's two
links.

## Proposed events

Only what the funnels above need. Names follow `object_action` in snake_case.
Use the shared bucket helpers for any count or size.

| Event or field | Fire when | Allowed data | Why |
| --- | --- | --- | --- |
| `image_selected` | `ImageUploader` accepts a file (`handleImageSelected` in `web/app/page.tsx`) | `input_format` (formatLabel of the MIME type) | Funnel 1 step 2: separates "never picked a file" from "picked one and left". |
| `sprites_selected` | Pack mode receives sprites, or import mode has both the sheet and the XML | `source`: `pack`, `import`; `count` (countBucket, pack only) | Funnel 2 step 2. |
| `optimize_failed` | The optimize, pack or import request throws | `tool`: `image`, `spritesheet_pack`, `spritesheet_import`; `reason`: `timeout`, `rejected` (4xx), `server` (5xx or network) | Failure branch for funnels 1 and 2. Never send the error message: it can echo server text. Needs `web/lib/api.ts` to expose the status or a timeout flag. |
| `spritesheet_packed` + `source` | Existing event, new field | `source`: `pack`, `import` | Splits funnel 2 by mode. Keep `mode` as is. |
| `donate_clicked` + `target` | Existing event, new field | `target`: `buymeacoffee`, `github_sponsors` | Funnel 4: which support link works. |

## Never collect

- File names, including the `-optimized` download name and sprite frame
  names from the XML.
- Image contents, previews, dimensions, EXIF or other metadata.
- Exact byte sizes or exact savings. Use `savingsBucket` and `countBucket`.
- Error message text from the API.
- API keys or anything from the API key screens.
- IP addresses, user agents or any user identifier beyond what Umami derives
  on its own. Umami uses the IP only for rough location and does not store it.
- Query strings or hashes (already excluded by the tracker settings).
- Free text of any kind, such as GitHub issue titles on `/feedback`.

## Checking that an event lands

1. Deploy to `sosquishy.io`. Because of the `domains` setting, local and
   staging builds send nothing, even in production mode.
2. Make sure the browser isn't sending Do Not Track and no blocker is
   stopping `analytics.fullybakedlabs.com`.
3. Do the action on the live site.
4. Open the Squish website in Umami and check the Events tab (or Realtime).
   The event should show within a few seconds, with its data on the event's
   properties.
5. Nothing there? In the browser console, `typeof window.umami?.track` should
   be `"function"`. If it isn't, check the script tag id (see Setup) and the
   CSP in `web/next.config.mjs`.
