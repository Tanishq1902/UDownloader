# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(An Electron desktop app for Windows. The interface is HTML/CSS in Electron's renderer; there is no browser or mobile version.)

## Users

The public: anyone on Windows who wants to keep a copy of a video or its audio from a link. The typical moment is short and specific: they have a link copied, they want the file on their PC, and they want to get back to what they were doing. They are not assumed to know what yt-dlp, codecs or bitrates are.

## Product Purpose

Paste a link, choose audio (MP3) or video (MP4 at a chosen quality), and get a file in a folder you chose. Saving audio and saving video matter equally. Success means the file arrives, plays in any player, and carries its title and cover art, with no setup or technical choices along the way.

## Positioning

A calm, private, local desktop app around a proven download engine. It has no accounts and no tracking, and it sends nothing anywhere except the request to the video site itself. It aims to feel like a well-made Apple utility instead of the ad-heavy websites and command-line tools people otherwise use for this.

## Operating Context

- Runs on Windows 11 as a desktop window, with Start menu and Desktop shortcuts.
- Typical flow: copy a link in the browser, switch to UDownloader, then Paste (or Ctrl+V), Load, choose a format, Download, and finally Play or Show in folder.
- Several downloads can run at once and show in a list with live progress. Each one can be stopped.
- Files save to a folder the user picks (default `Downloads\UDownloader`). Settings live in `%APPDATA%\UDownloader\settings.json`.

## Capabilities and Constraints

- **Engine:** yt-dlp (bundled, with an in-app **Update** because sites change often), Deno for YouTube's JavaScript challenges, and ffmpeg for converting and merging.
- **Audio:** MP3 at 320 kbps, Variable (best), 192 or 128 kbps, with title, artist and cover art embedded.
- **Video:** MP4 at a picked resolution, preferring H.264/AAC so it plays everywhere.
- **Downloads:** stopping one removes its partial files. Each completed download can be played or shown in Explorer.
- **Dark only:** the app is always dark, whatever the Windows theme is.
- **Sites:** any link is accepted and passed to yt-dlp. YouTube is the tested path. Instagram and other sites are untested, and Instagram may need a login (browser cookies), which the app doesn't support yet.
- **Distribution (decided):** a per-user NSIS installer, `UDownloader-Setup.exe`, published on GitHub Releases by the release workflow. It bundles yt-dlp, Deno and an LGPL FFmpeg, so nothing else needs installing. It isn't code-signed yet, so SmartScreen warns on first run.
- **License (decided):** MIT for UDownloader's own code. Third-party engines keep their own licenses (THIRD_PARTY_NOTICES.md).
- **Still undecided:**
  - auto-update of the app itself
  - code signing
  - whether to support logged-in sites (browser cookies)

## Brand Commitments

- **Name:** UDownloader.
- **Icon:** logo H, "Screen". A graphite tile with a white video frame and a blue down arrow (`scripts/make-icon.js`).
- **Binding look:** a quiet, calm utility look with frosted-glass toolbar and status bar, chosen by the user. The current implementation is the reference.
- **Binding theme:** dark only, in deep graphite shades. There is no light mode (the user's decision).
- **Binding type:** Space Grotesk, chosen by the user as an Anthropic/Styrene-like face. It is used at light and regular weights only, never bold.
- **Windows only:** no macOS or Linux support is planned.
- **Voice:** plain, sentence case, no exclamation marks. Examples: "Save a video or its audio", "Load", "Saved to Songs".

## Evidence on Hand

- A working app (`src/`), with an automated UI test (`scripts/ui-test.js`) that covers loading, MP3, MP4 and stopping a download.
- A README.
- No users yet, no testimonials, no download numbers, no website and no press. Don't fabricate any of these.

## Product Principles

1. **Private by default.** Nothing leaves the PC except the request to the video site. No accounts, analytics or telemetry.
2. **Audio and video are equal.** Neither one is buried behind the other.
3. **The file just works.** It plays in any player and carries its title and artwork, with no technical choices required.
4. **Calm over clever.** The app stays quiet and gets out of the way. Richness comes from the content, like each video's artwork, not from the interface chrome.
5. **The user is responsible for what they save.** A public release should remind people to download only content they have the right to keep.

## Accessibility & Inclusion

No product-specific standard has been set. The app respects the reduced-motion setting, can be used fully from the keyboard (single-Tab-stop radio groups with arrow keys), and announces download status to screen readers.
