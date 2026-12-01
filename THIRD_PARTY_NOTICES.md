# Third-party notices

UDownloader's own code is MIT-licensed (see `LICENSE`). The Windows installer also bundles these
programs, unmodified, each under its own license. They're fetched from their official releases and
checked against the published SHA-256 checksums by `npm run engines` (`scripts/fetch-engines.js`).

| Component | Version | License | Source |
|---|---|---|---|
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | 2026.11.23 | [Unlicense](https://github.com/yt-dlp/yt-dlp/blob/master/LICENSE) | https://github.com/yt-dlp/yt-dlp |
| [Deno](https://deno.com) | 2.9.8 | [MIT](https://github.com/denoland/deno/blob/main/LICENSE.md) | https://github.com/denoland/deno |
| [FFmpeg](https://ffmpeg.org) | n9.1, LGPL shared build | [LGPL v2.1 or later](https://www.ffmpeg.org/legal.html) | https://github.com/FFmpeg/FFmpeg (build scripts: https://github.com/BtbN/FFmpeg-Builds, release `autobuild-2026-11-30-12-45`) |
| [Electron](https://www.electronjs.org) | 45 | [MIT](https://github.com/electron/electron/blob/main/LICENSE) | https://github.com/electron/electron |
| [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) | variable | [SIL Open Font License 1.1](https://openfontlicense.org) | https://github.com/floriankarsten/space-grotesk |

FFmpeg is used as separate programs (`ffmpeg.exe`, `ffprobe.exe` and their shared libraries in the
installed `resources/bin` folder). You may replace those files with your own FFmpeg build. FFmpeg's
full license text ships in `resources/licenses/FFmpeg-LICENSE.txt`.

Line icons are drawn after [Lucide](https://lucide.dev) (ISC license).
