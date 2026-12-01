---
name: UDownloader
description: A quiet Windows utility, in deep graphite, that saves a video or its audio from a link
colors:
  signal-blue: "#0a84ff"
  signal-blue-fill: "#0071e3"
  deep-graphite: "#0d0d0f"
  graphite-glass: "rgba(13, 13, 15, 0.72)"
  ink: "#ededf0"
  ink-secondary: "#a5a5ae"
  ink-muted: "#85858e"
  card: "rgba(255, 255, 255, 0.035)"
  raised: "rgba(255, 255, 255, 0.06)"
  press: "rgba(255, 255, 255, 0.1)"
  hairline: "rgba(255, 255, 255, 0.08)"
  segment-track: "rgba(255, 255, 255, 0.06)"
  segment-thumb: "#34343b"
  progress-track: "rgba(255, 255, 255, 0.14)"
  selected-wash: "rgba(10, 132, 255, 0.08)"
  positive: "#4cc38a"
  negative: "#ff8a80"
  hud: "rgba(26, 26, 30, 0.96)"
typography:
  display:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 300
    lineHeight: "40px"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: "28px"
    letterSpacing: "-0.015em"
  body-large:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "22px"
  body:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  label:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "0.01em"
  caption:
    fontFamily: "Space Grotesk, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "10px"
  card-sm: "12px"
  list: "14px"
  card: "16px"
  full: "50%"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  bar-bottom: "44px"
  bar-top: "48px"
components:
  button-primary:
    backgroundColor: "{colors.signal-blue-fill}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.xl}"
    padding: "0 18px"
    height: "36px"
  button-primary-large:
    backgroundColor: "{colors.signal-blue-fill}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.card-sm}"
    padding: "0 24px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.press}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xl}"
    padding: "0 14px"
    height: "36px"
  button-plain:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 10px"
    height: "32px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.lg}"
    size: "32px"
  link-field:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    typography: "{typography.body-large}"
    rounded: "{rounded.card}"
    padding: "0 6px 0 14px"
    height: "48px"
  segmented-control:
    backgroundColor: "{colors.segment-track}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.xl}"
    padding: "2px"
    height: "36px"
    width: "288px"
  segmented-thumb:
    backgroundColor: "{colors.segment-thumb}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
  option-tile:
    backgroundColor: "rgba(255, 255, 255, 0.04)"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.card-sm}"
    padding: "0 14px"
    height: "56px"
  option-tile-selected:
    backgroundColor: "{colors.selected-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card-sm}"
  preview-card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
    padding: "20px"
  download-list:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.list}"
  download-row:
    typography: "{typography.body}"
    padding: "12px"
    height: "64px"
  toolbar:
    backgroundColor: "{colors.graphite-glass}"
    textColor: "{colors.ink-secondary}"
    padding: "0 16px"
    height: "48px"
  status-bar:
    backgroundColor: "{colors.graphite-glass}"
    textColor: "{colors.ink-muted}"
    padding: "0 12px"
    height: "44px"
  toast:
    backgroundColor: "{colors.hud}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.list}"
    padding: "8px 8px 8px 12px"
    width: "340px"
---

# Design System: UDownloader

## Overview

**Creative North Star: "The quiet utility"**

UDownloader should feel like a well-made utility that lives in the dark. It is deep graphite, exact and unhurried, and it gets out of the way once the file is saved. The interface has nothing to sell, so the chrome never raises its voice. Near-black greys, one blue, a single light-weight typeface and a 4px rhythm do all the work. The colour and life come from the content: each video's own artwork blooms softly behind its card.

**Dark only.** The window is always deep graphite (`#0d0d0f`), whatever the Windows theme. There is no light mode. Depth comes from small steps of white wash over the dark, not from shadows. Glass lives only in the toolbar and status bar, frosted panes that blur what scrolls beneath them. Full-window acrylic is optional (`UDL_ACRYLIC=1`).

**The type carries the edge.** Space Grotesk, a free cousin of the Styrene face Anthropic uses, gives the interface its slightly quirky, technical character. It is used **only at light (300) and regular (400) weights**. Hierarchy comes from size and ink colour, never from bold.

**The window changes with the task.** When nothing is loaded, a light 34px headline introduces the app. Once a link is loaded, the headline steps aside and the link field becomes the top of the window, like a real utility.

Controls are **soft and tactile**: generously sized (36px buttons, a 48px link field, 56px option tiles), rounded but never pill-shaped, with a quick press-in (scale 0.97, 80ms down, 160ms back).

**Key Characteristics:**
- Deep graphite, dark only, with a single Signal Blue accent
- Space Grotesk at 300 and 400 only: no bold anywhere
- The video's artwork as the only rich colour, behind a dark scrim that keeps every label legible
- Frosted toolbar and status bar over a solid window
- A headline only in the empty window, with the link field on top once a video is loaded
- One easing curve. Only live progress loops.

## Colors

A near-black neutral ramp with one blue that means "act here", "this is chosen" or "this is moving".

### Primary
- **Signal Blue** (`signal-blue`, `signal-blue-fill`): the only chromatic colour in the chrome.
  - The bright tone draws the progress ring and its stop square, the selected tile's outline and tick badge, the input caret and the Play icon.
  - The filled tone is the one primary button, with white text (about 4.6:1).

### Neutral
- **Deep Graphite** (`deep-graphite`): the window, and the title-bar backdrop.
- **Graphite Glass** (`graphite-glass`): the toolbar and status bar, always with a blur of 24px and saturation of 160%.
- **Ink, three steps:**
  - `ink`: titles and primary text.
  - `ink-secondary`: supporting copy, tile sizes, notes, row subtitles. It reaches about 7:1 on the window.
  - `ink-muted`: placeholders, icons, the fine print. It reaches about 5:1 on cards.
- **White washes** (`card`, `raised`, `press`): cards and the list, fields and hovered tiles, and quiet buttons.
- **Hairline** (`hairline`): every border and divider.

### Semantic
- **Positive** (`positive`): the engine dot, the success toast icon, and the card's "✓ Saved".
- **Negative** (`negative`): error hints and failed rows. Never a fill.

### Named Rules
**The One Blue Rule.** Signal Blue is the only hue in the chrome. Keyboard focus is white or neutral, never blue, so focus and selection can't be confused. The link field's focus is a neutral hairline with a faint white halo. Only its caret is blue.

**The Artwork Owns the Colour Rule.** The thumbnail is blurred 56px at 45% opacity behind the preview card. A window-coloured scrim (30% at the artwork edge, rising to 72–80% under the controls) keeps all text legible, even on a near-white thumbnail. Never add a gradient, glow or tinted wash of your own.

**The Dark Only Rule.** No light theme and no light surfaces. A new surface is a white wash of at most 10% over the graphite, not a lighter grey fill.

## Typography

**Font:** Space Grotesk (variable, self-hosted in `src/renderer/fonts/`, SIL Open Font License), falling back to Segoe UI Variable.

**Character:** a geometric grotesk with quirky, slightly technical letterforms. That gives an edgy, editorial feel at light weights, close to Anthropic's Styrene.

### Hierarchy
- **Display** (300, 34px, 40px line height, −0.025em): the headline "Save a video or its audio", shown only while the window is empty.
- **Title** (400, 21px, 28px line height, −0.015em): the video title, clamped to two lines.
- **Body large** (400, 15px, 22px line height): the line under the headline and the link field.
- **Body** (400, 14px, 20px line height): row titles and tile values.
- **Label** (400, 13px, +0.01em): buttons, the segmented control, the "Downloads" header, metadata.
- **Caption** (400, 12px, 16px line height, tabular figures): sizes, notes, subtitles, the fine print, the duration badge.

### Named Rules
**The No Bold Rule.** Only weights 300 and 400 exist in this interface. Emphasis comes from size and ink colour.

**The Sentence Case Rule.** Every label is in sentence case, with no uppercase tracking and no exclamation marks.

**The Tabular Figures Rule.** Every number that can change uses tabular figures.

## Layout

- **Window:** one scroll area under two fixed glass bars: a 48px toolbar, which is the drag region with Windows' controls on its right, and a 44px status bar. The scroll gutter is always present, so the column never jumps when content grows.
- **Content:** one centred column, at most 800px wide, with 72px of padding on top, 32px at the sides and 84px at the bottom.
- **States:**
  - **Empty:** headline, then the line under it, 20px of space, then the link field.
  - **Loaded:** the link field at the top, then the preview card 12px below it. The headline stays in the page for screen readers, visually hidden.
- **Folder:** the save folder appears only in the status bar ("UDownloader in Downloads") and in the empty-state line ("the UDownloader folder in Downloads"), never on the card.
  - **After the card:** the downloads section 32px below, then the fine print 12px under the list.
- **Preview card:**
  - **Grid:** a two-column grid, 24px apart. On the left, 256px of artwork with the uploader and duration under it, then what the file will be ("Saves as MP3 with its title and cover art"). The title and controls are on the right. Below 880px of window width, the artwork is 200px with a 20px gap.
  - **Note:** two lines are reserved under the tiles, so a longer note doesn't move Download.
  - **Option tiles:** always one row of exactly four. Video sizes below 360p wait behind "More sizes (n)", so switching between Audio and Video never changes the card's height.
- **Rhythm:** everything sits on a 4px grid. Spacing within a group (4–12px) is always smaller than spacing between groups (16–32px).

## Elevation & Depth

Depth comes from white-wash steps and hairlines, not shadows. There are four exceptions:
- **Artwork:** it gets a soft shadow, because it's a real object.
- **Segmented thumb:** it gets a contact shadow, so it reads as a sliding piece.
- **Toasts:** they float as a heads-up panel.
- **Preview scrim:** it sits between the blurred artwork and the content.

### Shadow Vocabulary
- **Artwork lift** (`box-shadow: 0 8px 24px rgba(0,0,0,0.5)`): the preview thumbnail.
- **Thumb contact** (`box-shadow: 0 1px 2px rgba(0,0,0,0.4), inset 0 0.5px 0 rgba(255,255,255,0.1)`): the segmented thumb.
- **HUD float** (`box-shadow: 0 12px 32px rgba(0,0,0,0.45)`): toasts.

### Named Rules
**The Hairline Appears on Scroll Rule.** The toolbar's bottom hairline is hidden at rest and appears only once content has scrolled beneath the glass.

## Shapes

Corners are rounded and nested, and never pill-shaped except for truly round things (the ring, the status dot and the tick badge):
- **4–6px:** badges and row thumbnails.
- **8px:** plain and icon buttons, and the segmented thumb.
- **10px:** buttons, the segmented track and artwork.
- **12px:** Download and the option tiles.
- **14px:** the list and toasts.
- **16px:** the link field and the preview card.

Icons are 16px Lucide-style line icons with a 1.5px stroke, in the ink colour of their text. "Show in folder" is an open folder, never a magnifier.

## Components

### Buttons
- **Shape:** 10px corners. Download is 12px.
- **Primary:** Signal Blue fill, white text, 36px tall with 18px side padding. Download is 40px tall with 24px padding at 14px.
  - **One filled button at a time:**
    - Paste, on an empty window with an empty field.
    - Load, when the field holds a new link: before anything is loaded, or while the card is stale.
    - Download, otherwise.
  - **Shortcut:** Download carries its shortcut as a quiet keycap ("Ctrl+Enter", 12px, 1px hairline, 75% opacity).
- **Hover / Focus / Active:**
  - Hover darkens the fill (to `#0064ca`).
  - Focus is a 2px **white** outline, 2px out.
  - Active presses in to 0.97.
  - Disabled fades to 40%.
- **Secondary:** the press wash with ink text. Used for Paste, Load once a video is loaded, and toast actions.
- **Plain:** transparent and 32px tall, with ink-secondary text. In download rows it becomes "▷ Play", with ink text and a blue icon.
- **Text link:** underlined ink-secondary text at 12–13px, used for "Details" and "More sizes".

### Option tiles (quality picker)
- **Style:** 56px tall with a 12px radius, a 4% white wash and a hairline border. A plain word (14px) sits over the size (12px ink-secondary, for example "22.8 MB").
- **Plain words:**
  - **Audio:** Best (320 kbps), Great (variable bitrate), Good (192 kbps), Basic (128 kbps).
  - **Video:** Ultra HD (2160p), Quad HD (1440p), Full HD (1080p), HD (720p), Standard (480p), Low (360p), Very low (240p), Tiny (144p).
  - The number lives in the note, the tooltip and the screen-reader name ("Best, 320 kbps, 22.8 MB").
- **State:**
  - **Selected:** a Signal Blue border plus an inset 1px ring, an 8% blue wash, and a 16px blue tick badge in the top-right corner.
  - **Hover:** raises to the `raised` wash.
- **Keyboard:** a radio group with a single Tab stop. The arrow keys, Home and End move the selection.
- **Note:** a 12px note under the tiles describes the **selected** tile, for example "Best: a 320 kbps MP3, the fullest sound. Plays everywhere." or "Full HD: 1080p. Sharp on TVs and laptops." When a lower option is bigger than a sharper one, the note says why ("Bigger than Full HD here: the site only has it in an older format.").

### Segmented control (Audio / Video)
A 288×36 track with a 10px radius and a hairline border. The 8px-radius thumb slides over 220ms. It's a radio group with arrow-key support.

### Cards / Containers
- **Corner Style:** 16px for the preview card, 14px for the list.
- **Background:** the `card` wash. The preview adds the blurred artwork and the scrim.
- **Border:** a 1px hairline.
- **Internal Padding:** 20px for the preview, 12px for list rows.
- **Stale state:**
  - **When:** the link field no longer matches the card.
  - **What changes:** the card dims to 40%, with the bloom dropping to 15%. Its controls become inert, Download turns grey and disabled, and Load becomes the filled button.
  - **The line next to Download:** "Press Load to see the new link" for a valid link, or "This card is for the last video" otherwise.
  - **Auto-load:** a typed link loads on its own after a 900ms pause.
- **The card follows its download:**
  - **While it downloads:** the line next to Download reads "Saving… 42%" in ink, with a spinning blue icon, then "Converting to MP3…" or "Joining video and sound…", and the button is disabled.
  - **When it's done:** "✓ Saved" in positive ink, or "Saved on 1 Dec" for an earlier one, with "▷ Play" and an open-folder button. Download becomes the grey "Download again".
  - **If it fails:** "Couldn't save. The reason is in Downloads below", and the button reads "Try again".

### Inputs / Fields
- **Style:** the link field is 48px tall with a 16px radius (its 36px buttons sit 6px in), on the `raised` wash with a hairline border.
- **Focus:** a neutral border (32% white) with a 3px halo at 7%. Only the caret is blue.
- **Error:** a plain sentence in negative ink sits on a reserved 20px line. A "Details" link reveals yt-dlp's raw message in a muted panel.
- **Notes:** the playlist note, "Cleared the link" and "Closed the video" use ink-secondary. The last two carry an "Undo" link. Esc clears the field, and a second Esc closes the card.

### Navigation
There is no navigation.
- **Toolbar:** the 16px app mark and "UDownloader".
- **Status bar:** the save folder as "UDownloader in Downloads", with the parent in muted ink (it opens the folder). Then "Change…", a spacer, the engine status, and Update.
  - The engine status is a 6px dot plus a word: Ready, Engine missing, Converter missing or Updating…. Hovering it shows the yt-dlp version.

### Download list and ring (signature)
- **Rows:** at least 64px tall, with 64×36 artwork, the title, and a 12px subtitle that reads like a sentence ("MP3 · Best (320 kbps) · Saved").
- **History:** finished downloads are kept, up to 100, and come back after a restart ("· Saved 1 Dec"). Clear finished removes them from the list only, never from disk, and its toast offers Undo.
- **Files:** every filename carries its quality ("Title (320 kbps).mp3", "Title (720p).mp4"), so one video saved at two qualities makes two files.
- **Errors:** a plain sentence in two lines, with the raw text in the tooltip.
- **The ring:**
  - A 28px Signal Blue progress ring in a 32px button, with an 8px stop square in the centre.
  - It tells screen readers how far along the download is ("Stop download, 42% done").
  - While converting, it becomes a short arc that spins.
- **When finished:** the ring gives way to "▷ Play" and an open-folder button. Failed or stopped rows offer Retry and Remove instead.
- **Announcements:** a polite live region announces every finish, stop and error.

### Toasts
- **Position and style:** 340px panels in the bottom-left corner, just above the status bar, clear of the list's Play buttons. They have a 14px radius, the HUD fill and a hairline border, with a status icon and up to two lines of text.
- **Actions:** a "Saved" toast carries a Play button.
- **Timing:** toasts stay while hovered. They slide up 8px over 220ms and fade out over 180ms.

## Do's and Don'ts

### Do:
- **Do** keep the window deep graphite (`#0d0d0f`), and build surfaces from white washes of at most 10%.
- **Do** use Space Grotesk at 300 for the display headline and 400 for everything else.
- **Do** keep every margin, padding and fixed height on the 4px grid.
- **Do** keep Signal Blue to the primary action, the selection, the caret and live progress, and make keyboard focus white.
- **Do** put the window-coloured scrim between artwork and text, and test with a near-white thumbnail.
- **Do** show yt-dlp's raw errors only behind "Details". The visible message is a plain sentence with a next step.
- **Do** use `cubic-bezier(0.22, 1, 0.36, 1)` for every transition: 150ms for colour, 80ms down and 160ms back for presses, 200–320ms for entering.
- **Do** honour reduced-motion: every animation and transition collapses to 1ms.

### Don't:
- **Don't** use a weight above 400 anywhere, or bring back a light theme.
- **Don't** add gradients between hues, glows, coloured shadows, gradient text, or tinted blobs.
- **Don't** make controls pill-shaped, or use container radii above 16px.
- **Don't** use uppercase tracked labels, emoji, or exclamation marks.
- **Don't** let the quality picker grow beyond one row of four tiles before "More sizes".
- **Don't** add looping or decorative animation. Only live progress may loop.
