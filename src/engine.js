// Thin wrapper around the yt-dlp / deno / ffmpeg binaries.
// All real download work is done by yt-dlp; this file builds arguments,
// parses output and reports progress.

const { spawn, execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

let BIN_DIR = '';

function init(binDir) {
  BIN_DIR = binDir;
}

const exe = (name) => path.join(BIN_DIR, `${name}.exe`);

function hasLocal(name) {
  return fs.existsSync(exe(name));
}

/** Resolve a program on PATH (Windows `where`). Resolves to a path or null. */
function which(program) {
  return new Promise((resolve) => {
    execFile('where', [program], { windowsHide: true }, (err, stdout) => {
      if (err) return resolve(null);
      const first = String(stdout).split(/\r?\n/).find(Boolean);
      resolve(first ? first.trim() : null);
    });
  });
}

async function ffmpegPath() {
  if (hasLocal('ffmpeg')) return exe('ffmpeg');
  return which('ffmpeg');
}

/** Arguments every yt-dlp call gets: JS runtime + ffmpeg location. */
async function wiringArgs() {
  const args = [];
  if (hasLocal('deno')) args.push('--js-runtimes', `deno:${exe('deno')}`);
  const ff = await ffmpegPath();
  if (ff) args.push('--ffmpeg-location', ff);
  return args;
}

function run(args) {
  return new Promise((resolve) => {
    execFile(exe('yt-dlp'), args, { windowsHide: true, maxBuffer: 64 * 1024 * 1024 },
      (err, stdout, stderr) => resolve({ err, stdout: String(stdout), stderr: String(stderr) }));
  });
}

async function status() {
  const [ver, ff] = await Promise.all([run(['--version']), ffmpegPath()]);
  return {
    ytdlp: ver.err ? null : ver.stdout.trim(),
    deno: hasLocal('deno'),
    ffmpeg: Boolean(ff),
  };
}

async function updateEngine() {
  const r = await run(['-U']);
  const text = (r.stdout + '\n' + r.stderr).trim();
  const line = text.split(/\r?\n/).filter(Boolean).pop() || '';
  return { ok: !r.err, message: line, version: (await status()).ytdlp };
}

/** Pull the most useful line out of yt-dlp's stderr. */
function cleanError(stderr) {
  const lines = String(stderr).split(/\r?\n/).filter((l) => l.startsWith('ERROR:'));
  const msg = (lines.pop() || String(stderr).trim().split(/\r?\n/).pop() || 'Something went wrong')
    .replace(/^ERROR:\s*/, '')
    .replace(/^\[[^\]]+\]\s*[\w-]+:\s*/, '');
  return msg.length > 220 ? msg.slice(0, 217) + '…' : msg;
}

const sizeOf = (f) => f.filesize || f.filesize_approx || null;

/** Fetch metadata and build the quality ladder the UI shows. */
async function getInfo(url) {
  const r = await run(['-J', '--no-playlist', '--no-warnings', ...(await wiringArgs()), url]);
  if (r.err) throw new Error(cleanError(r.stderr));
  const d = JSON.parse(r.stdout);
  const formats = d.formats || [];

  const audio = formats.filter((f) => f.vcodec === 'none' && f.acodec && f.acodec !== 'none' && !String(f.format_id).includes('drc'));
  const bestM4a = audio.filter((f) => f.ext === 'm4a').sort((a, b) => (b.abr || 0) - (a.abr || 0))[0]
    || audio.sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];
  const audioBytes = bestM4a ? sizeOf(bestM4a) || 0 : 0;

  const byHeight = new Map();
  for (const f of formats) {
    if (!f.height || f.vcodec === 'none' || !f.vcodec) continue;
    const prev = byHeight.get(f.height);
    // Estimate with the stream we'll actually fetch: H.264 first, then mp4, then known size.
    const score = (x) => (String(x.vcodec).startsWith('avc1') ? 4 : 0) + (x.ext === 'mp4' ? 2 : 0) + (sizeOf(x) ? 1 : 0);
    if (!prev || score(f) > score(prev) || (score(f) === score(prev) && (f.tbr || 0) > (prev.tbr || 0))) {
      byHeight.set(f.height, f);
    }
  }
  const video = [...byHeight.entries()]
    .filter(([h]) => h >= 144)
    .sort((a, b) => b[0] - a[0])
    .map(([height, f]) => {
      const v = sizeOf(f);
      const merged = f.acodec && f.acodec !== 'none';
      return { height, fps: f.fps || null, size: v ? v + (merged ? 0 : audioBytes) : null };
    });

  return {
    id: d.id,
    url: d.webpage_url || url,
    title: d.title || 'Untitled',
    uploader: d.uploader || d.channel || '',
    duration: d.duration || 0,
    thumbnail: d.thumbnail || (d.thumbnails && d.thumbnails.length ? d.thumbnails[d.thumbnails.length - 1].url : null),
    isLive: Boolean(d.is_live),
    video,
  };
}

const PROGRESS_TAG = 'UDLP|';
const FILE_TAG = 'UDLF|';
const NAME_TAG = 'UDLN|';

/** After a cancel, remove the leftovers yt-dlp wrote for this job (never finished files). */
function cleanupPartials(outDir, plannedName, since) {
  if (!plannedName) return;
  const stem = path.basename(plannedName).replace(/\.[^.]+$/, '');
  let names = [];
  try { names = fs.readdirSync(outDir); } catch { return; }
  for (const n of names) {
    if (!n.startsWith(stem + '.')) continue;
    const full = path.join(outDir, n);
    const partial = /\.(part|ytdl|temp\.[a-z0-9]+)$|\.part-Frag\d+/i.test(n) || /\.f\d+[\w-]*\.\w+$/i.test(n);
    const thumb = /\.(jpg|jpeg|webp|png)$/i.test(n);
    try {
      if (partial || (thumb && fs.statSync(full).mtimeMs >= since)) fs.unlinkSync(full);
    } catch { /* file in use or already gone */ }
  }
}

/**
 * Start a download. `onEvent` receives
 *   { type: 'progress', stage, percent, speed, eta }
 *   { type: 'processing' }
 *   { type: 'done', file }  /  { type: 'error', message }
 * Returns a handle with cancel().
 */
async function download(job, onEvent) {
  const { url, mode, quality, outDir } = job;
  fs.mkdirSync(outDir, { recursive: true });

  const args = [
    '--newline', '--progress', '--no-playlist', '--no-warnings', '--no-mtime',
    '--progress-template',
    `download:${PROGRESS_TAG}%(progress.status)s|%(progress.downloaded_bytes)s|%(progress.total_bytes)s|%(progress.total_bytes_estimate)s|%(progress.speed)s|%(progress.eta)s`,
    '--print', `after_move:${FILE_TAG}%(filepath)s`,
    '-P', outDir,
    // The quality is part of the name, so saving one video at two qualities gives two files
    // instead of one overwriting (or being mistaken for) the other.
    '-o', mode === 'audio'
      ? `%(title).150B (${quality === 'best' ? 'VBR' : `${quality} kbps`}).%(ext)s`
      : '%(title).150B (%(height)sp).%(ext)s',
    '--embed-metadata', '--embed-thumbnail',
    '--http-chunk-size', '10M', // ranged requests dodge YouTube's per-connection throttling
    '--print', `before_dl:${NAME_TAG}%(filename)s`,
    ...(await wiringArgs()),
  ];

  if (mode === 'audio') {
    const q = quality === 'best' ? '0' : `${quality}K`;
    // Stereo only: YouTube's 5.1 tracks are huge, heavily throttled and pointless for MP3.
    args.push('-f', 'ba[audio_channels<=2]/ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', q, '--convert-thumbnails', 'jpg');
  } else {
    // Highest resolution not above the pick, then H.264/AAC in mp4 so it plays everywhere
    // (YouTube only has VP9/AV1 above 1080p; those still merge into mp4).
    args.push('-f', 'bv*+ba/b', '-S', `res:${quality},vcodec:h264,acodec:m4a,ext:mp4:m4a`, '--merge-output-format', 'mp4');
  }
  args.push('--', url);

  const child = spawn(exe('yt-dlp'), args, { windowsHide: true });
  let stderr = '';
  let file = null;
  let plannedName = null;
  const startedAt = Date.now() - 2000;
  let streamsDone = 0;
  let cancelled = false;
  let buf = '';

  // Map per-stream progress into one smooth 0–100 bar.
  const span = (pct) => {
    if (mode === 'audio') return pct * 0.9;
    return streamsDone === 0 ? pct * 0.85 : 85 + pct * 0.12;
  };

  child.stdout.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    const lines = buf.split(/\r?\n/);
    buf = lines.pop();
    for (const line of lines) {
      if (line.startsWith(PROGRESS_TAG)) {
        const [st, done, total, estimate, speed, eta] = line.slice(PROGRESS_TAG.length).split('|');
        const t = Number(total) || Number(estimate) || 0;
        const pct = t ? Math.min(100, (Number(done) / t) * 100) : 0;
        if (st === 'finished') {
          streamsDone += 1;
          onEvent({ type: 'processing', percent: span(100) });
        } else {
          onEvent({
            type: 'progress',
            stage: mode === 'video' ? (streamsDone === 0 ? 'video' : 'audio') : 'audio',
            percent: span(pct),
            speed: Number(speed) || null,
            eta: Number(eta) || null,
          });
        }
      } else if (line.startsWith(NAME_TAG)) {
        plannedName = line.slice(NAME_TAG.length).trim();
      } else if (line.startsWith(FILE_TAG)) {
        file = line.slice(FILE_TAG.length).trim();
      }
    }
  });
  child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });

  child.on('close', (code) => {
    if (cancelled) {
      // give Windows a moment to release file handles, then tidy up
      setTimeout(() => cleanupPartials(outDir, plannedName, startedAt), 600);
      return onEvent({ type: 'cancelled' });
    }
    if (code === 0 && file) return onEvent({ type: 'done', file });
    onEvent({ type: 'error', message: cleanError(stderr) });
  });
  child.on('error', (e) => onEvent({ type: 'error', message: e.message }));

  return {
    cancel() {
      cancelled = true;
      // Kill the whole tree so ffmpeg children go too.
      execFile('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }, () => {});
    },
  };
}

module.exports = { init, status, getInfo, download, updateEngine };
