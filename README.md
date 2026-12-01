<div align="center">

<img src="docs/images/logo.png" alt="UDownloader logo" width="112" />

# UDownloader

**Paste a link. Get the video as MP4, or its audio as MP3, in a few clicks.**

A calm, private Windows app for saving YouTube videos and music. No ads, no accounts, no command line.

[![Download for Windows](https://img.shields.io/badge/Download-UDownloader--Setup.exe-0071e3?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Tanishq1902/UDownloader/releases/latest/download/UDownloader-Setup.exe)

![Windows 10/11](https://img.shields.io/badge/Windows-10%20%7C%2011-0d0d0f?logo=windows)
![Electron](https://img.shields.io/badge/Electron-45-0d0d0f?logo=electron)
![yt-dlp](https://img.shields.io/badge/engine-yt--dlp-0d0d0f)
![License: MIT](https://img.shields.io/badge/license-MIT-0d0d0f)
[![Latest release](https://img.shields.io/github/v/release/Tanishq1902/UDownloader?color=0071e3&label=latest)](https://github.com/Tanishq1902/UDownloader/releases/latest)

<img src="docs/images/preview.png" alt="UDownloader with a video loaded: the artwork glows behind the card, with Audio and Video choices and quality tiles" width="860" />

</div>

---

## 😩 The problem

You found a song or a video and want it on your PC. Here's what usually happens:

- You search "YouTube to MP3" and land on a site covered in ads, pop-ups and fake **Download** buttons
- It asks you to install an extension, or sends you through three redirects
- The file comes out at a low bitrate with no title or cover art, named `videoplayback (3).mp3`
- The "proper" tools work great, but they live in the command line

**UDownloader is the proper tool with a calm window around it.** It runs [yt-dlp](https://github.com/yt-dlp/yt-dlp), the open-source engine the pros use, entirely on your PC, and turns it into one screen: paste, choose, download.

## ✨ What it does

- 🎵 **Audio as MP3.** Best (320 kbps), Great, Good or Basic, with the **title, artist and cover art** embedded
- 🎬 **Video as MP4.** From Full HD and above down to small sizes, preferring **H.264 + AAC**, so it plays in any player, on any TV or phone
- 📋 **Paste and go.** Ctrl+V anywhere loads the link. A typed link loads on its own
- ⏱️ **Live progress.** The card shows *Saving… 42%*, then *Saved*, with **Play** and **Show in folder**
- 🧠 **Plain words.** Every choice is explained ("Full HD: sharp on TVs and laptops"), and every error comes with a next step
- 🗂️ **No collisions.** Files are named with their quality, for example `Title (320 kbps).mp3` and `Title (1080p).mp4`
- 🔒 **Private.** No accounts, no analytics, no telemetry. The only connection is to the video site itself
- ⌨️ **Keyboard friendly.** Single Tab stops, arrow keys, Ctrl+Enter to download, screen-reader announcements

## 📸 What it looks like

| Empty and ready | Saving, with live progress |
|:---:|:---:|
| <img src="docs/images/empty.png" alt="The empty window with the headline and link field" width="420" /> | <img src="docs/images/saving.png" alt="A download in progress: the card says Converting to MP3 and the list shows a spinning progress ring" width="420" /> |
| **Video sizes in plain words** | **Saved, with Play and Show in folder** |
| <img src="docs/images/video.png" alt="Video mode with Full HD, HD, Standard and Low tiles and a note explaining the selected one" width="420" /> | <img src="docs/images/saved.png" alt="The card shows Saved with Play, and the list shows the finished MP3" width="420" /> |

<sub>Screenshots show *Big Buck Bunny* © 2008 Blender Foundation, www.bigbuckbunny.org, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).</sub>

## 🚀 How to use

### 1. Download

| Platform | Download |
|---|---|
| 🪟 **Windows 10 / 11 (64-bit)** | [**UDownloader-Setup.exe**](https://github.com/Tanishq1902/UDownloader/releases/latest/download/UDownloader-Setup.exe) |

Everything it needs is inside: yt-dlp, Deno and FFmpeg come bundled, so there's nothing else to install.

> **"Windows protected your PC"?** The installer isn't code-signed yet (certificates cost money), so Microsoft SmartScreen warns about new apps. Click **More info → Run anyway**. You can check the source yourself: everything is in this repo, and the release is built by GitHub Actions from it.

### 2. Install

Run `UDownloader-Setup.exe` and choose a folder (no admin rights needed). It adds **Desktop** and **Start menu** shortcuts, and appears in **Settings → Apps → Installed apps**, where you can uninstall it any time.

### 3. Save something

1. Copy a YouTube link in your browser
2. Open UDownloader and press **Paste** (or **Ctrl+V** anywhere)
3. Choose **Audio (MP3)** or **Video (MP4)**, then a quality tile. The note under the tiles explains each one
4. Press **Download** (or **Ctrl+Enter**). When it's done, press **▷ Play**, or the folder icon to see the file

Files go to `Downloads\UDownloader` unless you choose another folder with **Change…** in the bottom bar.

### Keyboard shortcuts

| Keys | What it does |
|---|---|
| `Ctrl + V` | Paste a link from anywhere in the window, and load it |
| `Ctrl + Enter` | Download with the current choice |
| `← → ↑ ↓`, `Home`, `End` | Move between formats or quality tiles |
| `Esc` | Clear the link. Press again to close the video. Both can be undone |

### Quality, in plain words

| Audio tile | What you get | | Video tile | Resolution |
|---|---|---|---|---|
| **Best** | 320 kbps MP3, the fullest sound | | **Ultra HD** | 2160p (4K) |
| **Great** | Variable bitrate, almost the same, smaller | | **Full HD** | 1080p |
| **Good** | 192 kbps, fine for everyday listening | | **HD** | 720p |
| **Basic** | 128 kbps, smallest, good for talks | | **Standard / Low** | 480p / 360p (smaller under *More sizes*) |

## 🧠 How it works (the short version)

1. **You paste a link.** The window asks yt-dlp for the video's details (title, artwork, available sizes) *without* downloading anything
2. **You choose.** UDownloader turns your tile into precise yt-dlp options, for example "best stereo audio, convert to MP3 at 320 kbps" or "best video up to 1080p, prefer H.264/AAC in MP4"
3. **yt-dlp downloads** straight from YouTube over HTTPS, using Deno to answer YouTube's JavaScript checks
4. **FFmpeg finishes the file.** It converts to MP3 or joins video and sound, then embeds the title and cover art
5. **Progress streams back** line by line, and the window turns it into one smooth ring and a percentage

Nothing goes through a server of ours. There isn't one.

## 🏗️ Architecture (for developers)

```mermaid
flowchart TB
    subgraph PC["Your Windows PC"]
        UI["🖥️ Renderer<br/>HTML · CSS · JS<br/>(the window)"]
        PRE["🔐 preload.js<br/>contextBridge → window.udl"]
        MAIN["⚙️ Main process<br/>main.js: settings, dialogs, IPC"]
        ENG["🧩 engine.js<br/>builds yt-dlp commands,<br/>parses progress, cleans up"]
        subgraph BIN["Bundled engines · resources/bin"]
            Y["yt-dlp.exe"]
            D["deno.exe"]
            F["ffmpeg.exe · ffprobe.exe"]
        end
        DISK[("📁 Your folder<br/>Title (320 kbps).mp3<br/>Title (1080p).mp4")]
    end
    YT(["▶️ YouTube"])

    UI <-->|"sandboxed IPC"| PRE
    PRE <--> MAIN
    MAIN --> ENG
    ENG -->|"spawn + read stdout"| Y
    Y -->|"solves JS checks"| D
    Y <-->|"HTTPS"| YT
    Y -->|"convert · merge · embed art"| F
    F --> DISK
```

The renderer is sandboxed with `contextIsolation`, no Node access, and a strict Content-Security-Policy. It can only call the handful of functions `preload.js` exposes. The main process never lets the page navigate or open windows.

### Download lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant UI as Window (renderer)
    participant Main as Main + engine.js
    participant YD as yt-dlp
    participant FF as FFmpeg

    You->>UI: Paste link (Ctrl+V)
    UI->>Main: udl.info(url)
    Main->>YD: yt-dlp -J --no-playlist url
    YD-->>Main: JSON: title, art, formats
    Main-->>UI: sizes ladder (Full HD, HD, …)
    You->>UI: Choose tile, press Download
    UI->>Main: udl.start(job)
    Main->>YD: yt-dlp -f … -x / -S res:… -o "Title (quality).ext"
    loop while downloading
        YD-->>Main: progress line (bytes, speed, eta)
        Main-->>UI: progress % → card + ring
    end
    YD->>FF: convert to MP3 / merge video + sound / embed art
    FF-->>YD: finished file
    YD-->>Main: final path
    Main-->>UI: done → "Saved" · ▷ Play
    Note over UI: Stop at any time: the whole process tree<br/>is ended and partial files are removed
```

## 🛠️ Development setup (building from source)

### Prerequisites

1. **Windows 10/11, 64-bit**
2. **Node.js 22 or newer** (includes npm)
3. **Git**

### 1. Get the code and dependencies

```powershell
git clone https://github.com/Tanishq1902/UDownloader.git
cd UDownloader
npm install
```

### 2. Fetch the engines

```powershell
npm run engines
```

This downloads **yt-dlp**, **Deno** and an **LGPL FFmpeg** build into `bin/` from their official releases, and **refuses any file whose SHA-256 doesn't match the published checksum**. Exact versions are pinned in [`scripts/fetch-engines.js`](scripts/fetch-engines.js). Binaries are never committed to git.

### 3. Run it

```powershell
npm start
```

### 4. Test it

```powershell
npm test
```

This drives the real window. It loads a Creative Commons test video, saves an MP3 and an MP4, then starts a third download, stops it, and checks the partial files are cleaned up. Output goes to `ui-test-out/`.

### 5. Build the installer

```powershell
npm run dist
```

This produces `release/UDownloader-Setup.exe` (NSIS, per-user, with shortcuts, an uninstaller and an Installed apps entry).

### Releasing a new version

1. Bump `"version"` in `package.json`
2. Tag and push:

   ```powershell
   git tag v1.0.1
   git push origin v1.0.1
   ```

3. The [**Release** workflow](.github/workflows/release.yml) builds `UDownloader-Setup.exe` on GitHub's Windows runner and attaches it to a GitHub Release. The **Download** button above always points at the newest one

### Project structure

```
UDownloader/
├── src/
│   ├── main.js            # window, settings, IPC handlers
│   ├── preload.js         # the only bridge the page can use (window.udl)
│   ├── engine.js          # yt-dlp/FFmpeg commands, progress parsing, cleanup
│   └── renderer/          # index.html · styles.css · app.js · icons.js · fonts/
├── scripts/
│   ├── fetch-engines.js   # downloads + checksum-verifies yt-dlp, Deno, FFmpeg
│   ├── ui-test.js         # end-to-end test of the real window
│   └── make-icon.js       # renders the app icon
├── build/                 # icon.png · icon.ico
├── docs/images/           # README screenshots
├── .github/workflows/     # release.yml: tag → installer on GitHub Releases
├── DESIGN.md              # the design system (colours, type, components)
└── PRODUCT.md             # who it's for and what it must keep
```

## 🩺 Troubleshooting

**"Windows protected your PC" when installing.** Click **More info → Run anyway**. The installer isn't code-signed yet (see [Download](#1-download)).

**"The site changed how it serves videos" or downloads suddenly fail.** YouTube changes often. Press **Update** in the bottom bar to get the newest yt-dlp, then try again.

**"The site asked for a sign-in before allowing this."** YouTube sometimes rate-limits. Wait a few minutes and try again. Age-restricted and private videos need a signed-in account, which UDownloader doesn't use.

**Antivirus flags `yt-dlp.exe`.** Some antivirus tools flag yt-dlp because it's a downloader packed with PyInstaller. It's the official, checksum-verified release from [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp/releases).

**Other sites (Instagram, TikTok…)?** Any link is passed to yt-dlp, which supports many sites, but only YouTube is tested. Sites that need you to be logged in won't work yet.

**The bottom bar says "Engine missing" or "Converter missing".** Reinstall. If you're building from source, run `npm run engines`.

## 🔒 Privacy

UDownloader has **no accounts, no analytics and no telemetry**. It talks to the video site you paste, and to GitHub only when you press **Update**. Settings and your download history stay on your PC, in `%APPDATA%\UDownloader`.

## ⚖️ Use it responsibly

Only save videos you have the right to keep: your own uploads, Creative Commons works, or videos whose creator allows it. Respect copyright and YouTube's Terms of Service.

## 📄 License

UDownloader is released under the **[MIT License](LICENSE)**.

It bundles yt-dlp (Unlicense), Deno (MIT) and FFmpeg (LGPL). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## 👋 Author

Built by **[Sadaram Tanishq](https://github.com/Tanishq1902)**. Inspired by [yt-dlp](https://github.com/yt-dlp/yt-dlp), which does the heavy lifting.

If UDownloader saved you from one more ad-covered converter site, a ⭐ on the repo is appreciated.
