# Squish Design System

The visual and voice direction for sosquishy.io and any companion surfaces (CLI website, docs, marketing).

Canonical reference: `~/.gstack/projects/keif-image-optimizer/designs/design-system-20261217/preview.html` (2026-12-17). It replaces the June 2026 homepage mockup, which covered only the empty homepage. Where the two differ, this file wins: the preview still shows an older upload limit, privacy line and paler input borders.

## Voice

Squish is a high-performance image optimizer that doesn't feel corporate. The brand name is a verb. Use it as one. Copy should be plainspoken, short, slightly playful, and confident — never salesy.

| Use | Avoid |
|---|---|
| "Squish your images." | "Optimize your visual assets." |
| "Drop an image here." | "Please select a file to upload." |
| "This one grew by 504 KB." | "Optimization complete!" (when it wasn't) |
| "Images are deleted once your request finishes." | "Privacy-first." / "No tracking." |

No marketing jargon (`leverage`, `robust`, `comprehensive`, `solutions`). No happy talk. No interjections (`Hey there!`, `Welcome!`). If a sentence sounds like it could ship in any product's marketing, rewrite it.

### Say what actually happened

- **Privacy copy must be true.** Images are deleted once the request finishes, but large uploads can use a temp file while it runs, so never claim "in memory only" or "never written to disk". The site does run Umami analytics and AdSense, so never claim "no tracking". Link the privacy line to a page that names both.
- **Results must be true.** If the output is larger than the input, say so in the result, show it growing, and offer "Keep my original" plus one concrete fix. Never present a bigger file as a success.
- **Errors say what to do next** and keep the user's image and settings so they can retry.

## Color Tokens

Light (default):

```text
cream         #fffaf3   page background
cream-100     #fff4e6   panels, chips, notes
white         #ffffff   raised surfaces: drop zone, inputs, toggle buttons
mint          #88e6b8   primary action background
mint-700      #4cc88a   action hover + press shadow, drop zone dash, range/checkbox accent, link underline
peach         #ffc4a3   the blob, highlight block, one format chip
peach-700     #e5a385   blob shade
ink           #2a2f3a   all primary text, secondary buttons, selected toggles
ink-soft      #6b7080   secondary text (4.8:1 on cream)
line          #e6dccd   hairlines, card borders
line-strong   #968a78   input, toggle and ghost-button borders (3.1:1 or better on every ground)
good          #146b45   savings text ("77% smaller"), 6.3:1 on cream
bad           #a63d2f   growth and error text, 6.1:1 on cream
bad-bg        #fde9e4   error note background
```

Dark (`prefers-color-scheme: dark`, overridable by the user):

```text
night         #20242d   page background
surface       #2a2f3a   panels
raised        #313744   drop zone, inputs
text          #fff4e6   primary text (13.6:1 on night)
text-muted    #b9bfcc   secondary text
line          #3d4452
line-strong   #7d8696   (3.2:1 or better on every ground)
good          #88e6b8
bad           #ffaaa0
bad-bg        #3a2b2d
```

Mint, mint-700, peach and peach-700 are the same in both modes.

**Rules:**

- **Mint and peach are backgrounds, never text.** Mint-700 on cream is 2.0:1. Text on them is always ink, in both light and dark mode; cream on either is only about 1.4:1. Ink on mint is 9.0:1 and ink on peach is 8.7:1.
- **Flat page background.** The June radial mint/peach glows are gone. Colour comes from the drop zone, the blob, the highlight block and the action button, not from the page.
- **No gradients on buttons, wordmarks or backgrounds.** The only two-colour fill is the headline highlight block.

## Typography

- **Family:** [DM Sans](https://fonts.google.com/specimen/DM+Sans) for everything. One family keeps the page light and fast; personality comes from the blob and the layout, not a display face. Anybody was previewed as a display face on 2026-12-17 and not chosen.
- **Weights used:** 400 (body), 500 (nav, inputs), 600 (labels), 700 (buttons, chips, card titles), 800 (headlines, wordmark, result figure)
- **Numbers:** file sizes, dimensions and percentages use `font-variant-numeric: tabular-nums` so they don't jitter while a result updates.
- **Code:** the system monospace stack, only for inline code in articles.

```text
hero h1         clamp(2.75rem, 5.6vw, 4.6rem)   800   line-height 1.0    tracking -0.035em
article h1      clamp(2.1rem, 4vw, 3.1rem)      800   line-height 1.08   tracking -0.03em
section h2      30px                            800   line-height 1.1    tracking -0.02em
article h2      26px                            800   line-height 1.2
result figure   36px                            800   line-height 1      tracking -0.03em
card title      22-24px                         700-800
article body    18px                            400   line-height 1.7
lead            19px                            400   ink-soft
body            16px                            400   line-height 1.6
label           15px                            600
meta, hints     13-14px                         500   ink-soft
```

## Spacing & Radius

Spacing follows an 8px grid (`8, 16, 24, 32, 48, 64, 96`), with 6px and 10px allowed inside dense controls (chip gaps, toggle rows).

Radius is round but no longer bubble-everything. Controls share one radius so a row of inputs and buttons lines up:

```text
sm       6px    inline code
md       12px   chips' container, ad slots, thumbnails, toggle buttons
control  14px   buttons, inputs, selects, the headline highlight block
panel    20px   image stage, sprite canvas, settings rail, notes (16px)
zone     28px   the drop zone (the showpiece)
pill     999px  format chips only
```

## Shadows

Two shadows, both quiet:

```css
/* signature: drop zone and phone-frame mockups only */
box-shadow: 0 2px 0 rgba(42, 47, 58, 0.08),
            0 12px 32px -10px rgba(76, 200, 138, 0.28);

/* quiet: image stage, ink buttons */
box-shadow: 0 2px 0 rgba(42, 47, 58, 0.07);
```

The primary button uses a solid press shadow instead: `0 3px 0 #4cc88a`. The compare handle uses `0 3px 0 #e5a385`. In dark mode both elevation shadows switch to black at 0.3-0.5 opacity.

## Signature Moves

These details make Squish feel hand-placed. Lose them and it flattens into another upload form.

1. **Subtle rotation.** Logo blob `-3deg`, headline highlight block `-1.5deg`, drop zone `-1.2deg` that straightens on hover. Never more than 3 degrees; never on body text, images or controls. Drop the drop-zone tilt below 720px.
2. **Two-colour highlight block** under one word of the headline ("Squish your **images.**": mint top half, peach bottom half, 14px radius). This is the brand moment. Use it once per page.
3. **The blob does real work.** It's an SVG asset (peach body, peach-700 shade offset 5px down, two ink eyes 10×15 with 5px radius), not a CSS border-radius shape, so it scales cleanly. It appears as:
   - **Logo mark** next to the DM Sans 800 wordmark.
   - **Drop zone companion**, leaning on the bottom-left corner, rotated `6deg`.
   - **Compare handle** on before/after images: a 54×44 peach pill with just the two eyes, dragged or moved with the arrow keys.
   - **Size meter.** A dashed mint-700 outline of the blob shows the original file at full size. The peach blob inside is scaled by `sqrt(newSize / originalSize)` from its bottom edge, so its *area* matches the new file's share of the original. When the file grew, the blob overflows the outline; past 15% wider the outline shrinks instead, so the blob never covers the figures beside it.
   - **Working state**, squashing on the image while the request runs.
   - **Error state**, flattened with its eyes half-closed.

## Component Patterns

### Logo

The blob SVG (34×30) rotated `-3deg`, then "Squish" in DM Sans 800, 22px, tracking `-0.02em`.

### Buttons

- **Primary (mint):** mint background, ink text, 14px radius, `0 3px 0 mint-700` press shadow, `padding: 14px 22px`, 16px 700. Hover: mint-700 background. Active: `translateY(1px)`. One per screen: the action that finishes the job ("Download WebP", "Pack 24 sprites", "Try again").
- **Ink:** ink background, cream text, quiet shadow. In dark mode it flips to a cream background with night text. For starting things ("Choose an image") and committing despite a warning ("Download anyway").
- **Ghost:** transparent, 2px line-strong border, ink text; border turns ink on hover. For alternatives ("Keep my original", "Source on GitHub").
- **Focus:** every control gets a 3px outline, 3px away, in ink (cream in dark mode). The compare handle uses ink in both modes because it sits on the image.
- **Disabled:** 45% opacity, no shadow, and the label says what's happening ("Squishing…").

### Nav

Plain links, `padding: 8px 14px`, 10px radius, cream-100 background on hover and on the current page. Below 720px the links collapse behind a "Menu" ghost button. No gradient CTA in the nav; donations live in the footer and after a successful download.

### Drop zone

The hero element on the empty state. White (raised) background, 3px dashed mint-700 border, 28px radius, signature shadow, `-1.2deg` tilt. Contains:

- "Drop an image here" (24px, 800)
- "or choose one from your computer, up to 20 MB" (15px, ink-soft)
- Ink "Choose an image" button
- Format chips
- "or try a sample photo" link

### Format chips

`padding: 5px 11px`, pill radius, 12px 700, ink text. Most use cream-100, with one mint and one peach for rhythm. Display only; they are not controls.

### Format and option toggles

Single-choice options (output format on the image tool) are a row of toggle buttons: 12px radius, `padding: 8px 9px` so all six formats fit the 360px rail, 1.5px line-strong border, white background; the selected one is ink with cream text. Expose them with `aria-pressed`. Multiple-choice options (sprite export formats) stay as checkboxes, grouped under small ink-soft headings.

### Inputs

White (raised) background, 1.5px line-strong border, 14px radius, `padding: 11px 14px`, 16px 500 text (16px stops iOS zooming on focus). Range sliders and checkboxes use `accent-color: mint-700`. Advanced options sit inside a native `<details>` named "More options".

### Image stage and compare

The image sits on a checkerboard (cream-100 / cream, 20px) so transparency is visible, with a 20px radius and 1px line border. The frame follows the image's shape between 1:2 and 3:1, and letterboxes anything longer. Before and after are layered; the after image is clipped from the split point, and the blob handle sits on a 3px cream divider. Small ink labels (78% opacity, cream text, 8px radius) mark each side, and a matching "Zoom in" button enlarges the image 3x to scroll around.

### Result panel

Order, top to bottom: size meter with the new size (36px 800), "was 1.8 MB" (ink-soft) and a delta badge ("77% smaller" in good, or "28% larger" in bad), the primary download button, a one-line thanks with the donation link, then "Change and squish again" with the settings.

### Notes

16px radius, cream-100 background, 15px text with a bold first line. Errors use bad-bg. Use `role="alert"` for errors.

### Sprite tool

The packed sheet is the page: a large checkerboard canvas with the sheet outlined in ink. Before packing, the canvas holds the drop zone, then a grid of the chosen sprites, and it takes drops throughout. Two toggles at its top switch between "Pack sprites" and "Fix up a sheet". The files are listed under it. Settings live in a 340px cream-100 rail split into three `<details>` groups (Fit, Sprites, Export). The facts line (sheet size, fill %, file count) and the primary "Pack N sprites" button are pinned to the bottom of the rail. Once packed, the primary button becomes "Download N files" and "Pack again" sits below it. A fixed-up sheet that came out bigger follows the result rules above: say so, and offer the original.

### Articles

A 680px reading column with a 260px sticky sidebar: a small dashed drop target ("Got one to squish?") and the on-page contents. Links are underlined in mint-700 (2px, 3px offset). Ad slots reserve their height while an ad loads and collapse, border and label included, when none does. A filled slot has a dashed border and an "Advertisement" label. Slots never sit beside a control.

Build guides with `ArticleLayout`, which adds the header, sidebar, contents, tool link and further reading. Plain elements inside it (and inside any `.article` block, such as the privacy page) are styled in `globals.css`, so guides need almost no classes. When the columns stack, the drop target moves below the article and the contents hide.

### Donations

One line after a successful download ("Saved you 1.4 MB. Want to buy the blob a snack? Chip in") and a "Help keep Squish free" link in the footer. No banners, no popups, no gradient Support button.

## Layout

- **Container:** max-width `1160px`, centered, 32px side padding (18px below 720px).
- **Image tool, empty:** two columns at `0.85fr 1.15fr` (headline and privacy line left, drop zone right), vertically centred. Settings are hidden until there's an image.
- **Image tool, with an image:** `1fr 360px`, image left, result and settings right. Choosing an image squishes it straight away; changing a setting enables "Squish again".
- **Sprite tool:** `1fr 340px`.
- **Articles:** `680px 260px` with a 64px gap.
- **Breakpoints:** at ≤960px every two-column layout stacks. At ≤720px the nav collapses, the drop zone straightens and article thumbnails hide.
- **Phone:** after upload the order is image, result, settings, with the primary action fixed to the bottom of the viewport. No horizontal scrolling at 320px.

## Motion

Quiet by default: 120ms `cubic-bezier(.16,1,.3,1)` on button press and hover, 300ms on the drop-zone tilt. One authored moment: the blob squashes (`scale(1.14, .8)` and back, 1.1s loop, anchored at its base) while an image is processing. Under `prefers-reduced-motion: reduce` the squash stops and the blob stays still; nothing else depends on motion.

## Mode

Light and dark, both designed (tokens above). Follow `prefers-color-scheme` by default. Mint, peach and the blob stay the same in both; only grounds, text and lines change.

## Implementation Notes

The web app uses Tailwind 4. The tokens live in `web/app/globals.css` as a Tailwind `@theme` block, with the dark values switched in one `prefers-color-scheme` query. Use the role names (`bg-page`, `text-fg`), which need no `dark:` variants:

```css
@theme {
  /* the same in both modes */
  --color-cream: #fffaf3;
  --color-mint: #88e6b8;
  --color-mint-700: #4cc88a;
  --color-peach: #ffc4a3;
  --color-peach-700: #e5a385;
  --color-ink: #2a2f3a;
  /* switched in dark mode, so named by role */
  --color-page: #fffaf3;
  --color-panel: #fff4e6;
  --color-raised: #ffffff;
  --color-fg: #2a2f3a;
  --color-muted: #6b7080;
  --color-line: #e6dccd;
  --color-line-strong: #968a78;
  --color-good: #146b45;
  --color-bad: #a63d2f;
  --radius-control: 14px;
  --radius-panel: 20px;
  --radius-zone: 28px;
  --font-sans: "DM Sans", ui-sans-serif, system-ui, sans-serif;
}
```

Load DM Sans with `next/font/google` (`DM_Sans`, weights 400-800) so it's self-hosted at build time and works in the standalone downloads.

## What This Is Not

Directions explicitly rejected:

- **Not a dev-tool aesthetic** (monospace, dark, terminal-green): too cold for an indie, sponsor-funded project. (2026-06-15)
- **Not editorial brutalism** (massive condensed display, monochrome, yellow accent): too aggressive; the brand is "squish," not "shout." (2026-06-15)
- **Not generic SaaS** (blue-to-purple gradients, gradient text, centred hero over a 2/3 + 1/3 form, gradient Support button): what the site looked like before this system was applied. (2026-12-17)

If a future iteration drifts toward any of these, that's a redesign, not a tweak.
