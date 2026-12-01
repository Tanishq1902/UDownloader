// Downloads the engines UDownloader bundles into bin/, from their official releases,
// and refuses anything whose SHA-256 doesn't match the checksum file published next to it.
//   yt-dlp  - the downloader            (Unlicense)
//   Deno    - runs YouTube's JS checks   (MIT)
//   FFmpeg  - converts to MP3, joins video and sound (LGPL build, shared libraries)
// Run: npm run engines        (add -- --force to download again)
// The .exe/.dll files are not committed to git; this script recreates them.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const BIN = path.join(ROOT, 'bin');
const LICENSES = path.join(ROOT, 'licenses');
const LOCK = path.join(BIN, 'engines.json');

const ENGINES = {
  'yt-dlp': {
    version: '2026.11.23',
    url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/yt-dlp.exe',
    sums: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/SHA2-256SUMS',
  },
  deno: {
    version: '2.9.8',
    url: 'https://github.com/denoland/deno/releases/download/v2.9.8/deno-x86_64-pc-windows-msvc.zip',
    sums: 'https://github.com/denoland/deno/releases/download/v2.9.8/deno-x86_64-pc-windows-msvc.zip.sha256sum',
    unzip: (dir) => [['deno.exe', path.join(dir, 'deno.exe')]],
  },
  ffmpeg: {
    version: 'n9.1-7-gb19b76de55 (BtbN autobuild-2026-11-30-12-45, win64-lgpl-shared)',
    url: 'https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-11-30-12-45/ffmpeg-n9.1-7-gb19b76de55-win64-lgpl-shared-9.1.zip',
    sums: 'https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-11-30-12-45/checksums.sha256',
    // ffmpeg + ffprobe and the shared libraries they load; ffplay isn't needed
    unzip: (dir) => {
      const top = fs.readdirSync(dir).find((d) => d.startsWith('ffmpeg-'));
      const bin = path.join(dir, top, 'bin');
      const files = fs.readdirSync(bin).filter((f) => f === 'ffmpeg.exe' || f === 'ffprobe.exe' || f.endsWith('.dll'));
      return [
        ...files.map((f) => [f, path.join(bin, f)]),
        ['../licenses/FFmpeg-LICENSE.txt', path.join(dir, top, 'LICENSE.txt')],
      ];
    },
  },
};

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

async function download(url, dest) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

/** Find the expected hash for `name` in a checksum file ("<hash>  <name>" lines, or a bare hash). */
async function expectedHash(sumsUrl, name) {
  const res = await fetch(sumsUrl, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${sumsUrl} -> HTTP ${res.status}`);
  const text = await res.text();
  // Deno publishes PowerShell's Get-FileHash output ("Hash : ABC…") for a single file
  const ps = text.match(/^\s*Hash\s*:\s*([a-f0-9]{64})\s*$/im);
  if (ps) return ps[1].toLowerCase();
  for (const line of text.split(/\r?\n/)) {
    const [hash, file] = line.trim().split(/\s+\*?/);
    if (/^[a-f0-9]{64}$/i.test(hash) && (!file || path.basename(file) === name)) return hash.toLowerCase();
  }
  throw new Error(`no checksum for ${name} in ${sumsUrl}`);
}

async function main() {
  const force = process.argv.includes('--force');
  fs.mkdirSync(BIN, { recursive: true });
  fs.mkdirSync(LICENSES, { recursive: true });
  const lock = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, 'utf8')) : {};

  for (const [name, e] of Object.entries(ENGINES)) {
    const main = path.join(BIN, `${name}.exe`);
    if (!force && lock[name] === e.version && fs.existsSync(main)) { console.log(`${name}: ${e.version} already in bin/`); continue; }

    // each download gets its own empty folder, outside the project
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `udl-${name}-`));
    try {
      const file = path.join(tmp, path.basename(new URL(e.url).pathname));
      console.log(`${name}: downloading ${e.version}`);
      await download(e.url, file);
      const want = await expectedHash(e.sums, path.basename(file));
      const got = sha256(file);
      if (got !== want) throw new Error(`${name}: checksum mismatch (expected ${want}, got ${got}). Nothing was installed.`);
      console.log(`${name}: checksum ok`);

      if (e.unzip) {
        const out = path.join(tmp, 'x');
        fs.mkdirSync(out);
        // Windows 10+ ships bsdtar, which reads zip. Call it by full path: a GNU tar from Git Bash
        // earlier on PATH would read "C:" as a remote host.
        const winTar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
        execFileSync(fs.existsSync(winTar) ? winTar : 'tar', ['-xf', file, '-C', out]);
        for (const [target, from] of e.unzip(out)) fs.copyFileSync(from, path.join(BIN, target));
      } else {
        fs.copyFileSync(file, main);
      }
      lock[name] = e.version;
      fs.writeFileSync(LOCK, JSON.stringify(lock, null, 2) + '\n');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  console.log('Engines ready in bin/');
}

main().catch((err) => { console.error(err.message); process.exit(1); });
