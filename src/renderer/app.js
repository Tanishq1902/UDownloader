/* global udl, icon, hydrateIcons */
const $ = (s) => document.querySelector(s);

const els = {
  form: $('#omnibox'), url: $('#url'), paste: $('#pasteBtn'), fetch: $('#fetchBtn'),
  hint: $('#hint'), hintText: $('#hintText'), hintAction: $('#hintAction'), hintDetail: $('#hintDetail'),
  preview: $('#preview'), skeleton: $('#skeleton'),
  thumb: $('#pvThumb'), duration: $('#pvDuration'), title: $('#pvTitle'), meta: $('#pvMeta'), out: $('#pvOut'),
  seg: $('#formatGroup'), chips: $('#chips'), note: $('#pvNote'), more: $('#moreSizes'),
  download: $('#downloadBtn'), downloadLabel: $('#downloadLabel'),
  dest: $('#pvDest'), destWrap: $('#pvDestWrap'), destIcon: $('#pvDestIcon'),
  done: $('#pvDone'), play: $('#pvPlay'), reveal: $('#pvReveal'),
  list: $('#dlList'), empty: $('#empty'), count: $('#dlCount'), clear: $('#clearBtn'),
  folderName: $('#folderName'), folderPath: $('#folderPath'), folderParent: $('#folderParent'),
  openFolder: $('#openFolderBtn'), changeFolder: $('#changeFolderBtn'),
  engine: $('#engine'), engineText: $('#engineText'), update: $('#updateBtn'),
  toasts: $('#toasts'), announcer: $('#announcer'),
};

// Plain words lead; the technical number lives in the note, the tooltip and the screen-reader name.
const AUDIO_QUALITIES = [
  { value: '320', label: 'Best', tech: '320 kbps', kbps: 320, note: 'Best: a 320 kbps MP3, the fullest sound. Plays everywhere.' },
  { value: 'best', label: 'Great', tech: 'variable bitrate', kbps: 245, note: 'Great: a variable-bitrate MP3. Sounds almost the same as Best, in a smaller file.' },
  { value: '192', label: 'Good', tech: '192 kbps', kbps: 192, note: 'Good: a 192 kbps MP3. Fine for everyday listening.' },
  { value: '128', label: 'Basic', tech: '128 kbps', kbps: 128, note: 'Basic: a 128 kbps MP3. The smallest file, fine for talks and podcasts.' },
];
const VIDEO_WORDS = [
  [2160, 'Ultra HD', 'For big 4K screens. A very large file.'],
  [1440, 'Quad HD', 'Sharper than Full HD. A large file.'],
  [1080, 'Full HD', 'Sharp on TVs and laptops.'],
  [720, 'HD', 'Sharp on phones and laptops.'],
  [480, 'Standard', 'Fine on a phone.'],
  [360, 'Low', 'Small and soft. Saves space.'],
  [240, 'Very low', 'Small and blurry. Saves space.'],
  [0, 'Tiny', 'The smallest, blurriest copy.'],
];
const videoWord = (h) => VIDEO_WORDS.find(([min]) => h >= min);
const RING = 75.4; // circumference of the r=12 progress ring
const HISTORY_KEY = 'udl.history';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  settings: null,
  info: null,
  loadedInput: '',      // the link text that produced the current preview
  mode: 'audio',
  quality: { audio: '320', video: 1080 },
  moreSizes: false,
  byKey: new Map(),     // "url|mode|quality" -> the download id that saved it
  items: new Map(),     // id -> { el, status, file, job, percent, savedAt }
  fetchToken: 0,
  typeTimer: null,
};

// ---------- helpers ----------
function fmtDuration(s) {
  if (!s) return '';
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + `:${String(sec).padStart(2, '0')}`;
}
function fmtBytes(b) {
  if (!b || !isFinite(b)) return '';
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  return `${i === 0 ? b.toFixed(0) : b.toFixed(1)} ${u[i]}`;
}
function fmtEta(s) {
  if (!s || !isFinite(s)) return '';
  return s < 60 ? `${Math.round(s)} sec left` : `${Math.ceil(s / 60)} min left`;
}
const fmtDay = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const looksLikeUrl = (t) => /^https?:\/\/\S+$/i.test(String(t).trim());
function normalizeUrl(raw) {
  const url = String(raw || '').trim();
  return !/^https?:\/\//i.test(url) && /^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(url) ? `https://${url}` : url;
}
/** "C:\Users\me\Downloads\UDownloader" -> { name: "UDownloader", parent: "Downloads" } */
function folderParts(p) {
  const parts = String(p).split(/[\\/]/).filter((s) => s && !/^[a-z]:$/i.test(s));
  return { name: parts[parts.length - 1] || String(p), parent: parts.length >= 2 ? parts[parts.length - 2] : '' };
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function announce(text) {
  els.announcer.textContent = '';
  setTimeout(() => { els.announcer.textContent = text; }, 50);
}
const smooth = () => (reduceMotion.matches ? 'auto' : 'smooth');

/** Turn yt-dlp's raw error into a plain sentence with a next step. The raw text stays available as detail. */
function friendlyError(raw) {
  const m = String(raw || '');
  const rules = [
    [/private video/i, 'This video is private, so only its owner can watch or save it'],
    [/confirm your age|age[- ]restricted|inappropriate for some users/i, 'This video is age-restricted and needs a signed-in account, which UDownloader can’t use yet'],
    [/not a bot|sign in to confirm|login required|cookies|rate.?limit/i, 'The site asked for a sign-in before allowing this. Wait a few minutes and try again, or press Update in the bottom bar'],
    [/unsupported url/i, 'UDownloader can’t read links from this site. Try a YouTube link'],
    [/http error 403|forbidden|signature|nsig|unable to extract|requested format|failed to extract/i, 'The site changed how it serves videos. Press Update in the bottom bar, then try again'],
    [/unavailable|has been removed|no longer available|not available|terminated|copyright|does not exist/i, 'This video isn’t available. It may have been removed, or blocked where you are'],
    [/premiere|will begin|upcoming/i, 'This video hasn’t been released yet. Try again once it has'],
    [/getaddrinfo|unable to download webpage|timed out|timeout|connection|network|resolve|10054|10060/i, 'Couldn’t reach the site. Check your internet connection and try again'],
    [/no space left|disk full|not enough space/i, 'Your disk is full. Free some space, or choose another folder with Change…'],
    [/permission denied|access is denied|errno 13/i, 'UDownloader can’t save into this folder. Choose another with Change…'],
    [/ffmpeg|ffprobe|postprocess/i, 'The file downloaded but couldn’t be converted. The converter (ffmpeg) may be missing'],
  ];
  for (const [re, text] of rules) if (re.test(m)) return text;
  return 'UDownloader couldn’t save this link. Check that it opens in your browser and try again. If it keeps failing, press Update in the bottom bar';
}

/** One line under the field. It can carry raw detail ("Details") or one action ("Undo"). */
function setHint(text, { kind = 'bad', detail = '', action = null } = {}) {
  els.hint.classList.toggle('note', kind === 'note');
  els.hintText.textContent = text || '';
  els.hintDetail.textContent = detail;
  els.hintDetail.hidden = true;
  els.hintAction.hidden = !detail && !action;
  els.hintAction.textContent = action ? action.label : 'Details';
  els.hintAction.onclick = action
    ? () => { setHint(''); action.fn(); }
    : () => {
      els.hintDetail.hidden = !els.hintDetail.hidden;
      els.hintAction.textContent = els.hintDetail.hidden ? 'Details' : 'Hide details';
    };
}

function toast(message, kind = 'ok', ms = 3600, actions = []) {
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.innerHTML = `${icon(kind === 'ok' ? 'check' : 'alert')}<div class="toast-msg"></div>`;
  t.querySelector('.toast-msg').textContent = message;
  let timer;
  const dismiss = () => { clearTimeout(timer); t.classList.add('out'); setTimeout(() => t.remove(), 200); };
  for (const a of actions) {
    const b = document.createElement('button');
    b.className = 'btn secondary';
    b.textContent = a.label;
    b.addEventListener('click', () => { a.onClick(); dismiss(); });
    t.appendChild(b);
  }
  els.toasts.appendChild(t);
  const arm = () => { timer = setTimeout(dismiss, ms); };
  t.addEventListener('mouseenter', () => clearTimeout(timer)); // stays while you're reading it
  t.addEventListener('mouseleave', arm);
  arm();
}

function setStyle(btn, primary) {
  btn.classList.toggle('primary', primary);
  btn.classList.toggle('secondary', !primary);
}

// ---------- radio groups: one Tab stop, arrows move and select ----------
function syncTabStops(group, selector) {
  const items = [...group.querySelectorAll(selector)];
  const current = items.find((b) => b.getAttribute('aria-checked') === 'true' && !b.disabled) || items.find((b) => !b.disabled);
  items.forEach((b) => { b.tabIndex = b === current ? 0 : -1; });
}
function wireRadioGroup(group, selector, pick) {
  group.addEventListener('keydown', (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'first', End: 'last' };
    if (!(e.key in keys)) return;
    const items = [...group.querySelectorAll(selector)].filter((b) => !b.disabled);
    if (!items.length) return;
    let i = items.indexOf(document.activeElement);
    const k = keys[e.key];
    i = k === 'first' ? 0 : k === 'last' ? items.length - 1 : (i + k + items.length) % items.length;
    e.preventDefault();
    items[i].focus();
    pick(items[i]);
  });
}

// ---------- the link field and its two buttons ----------
/** Exactly one filled button at a time: Paste on an empty window, Load when there's a new link, Download otherwise. */
function updateFieldButtons() {
  const loaded = document.body.classList.contains('loaded');
  const stale = !els.preview.hidden && els.preview.classList.contains('stale');
  const hasText = Boolean(els.url.value.trim());
  setStyle(els.fetch, stale || (!loaded && hasText));
  setStyle(els.paste, !loaded && !hasText);
}
function setLoaded(on) { document.body.classList.toggle('loaded', on); updateFieldButtons(); }

async function fetchInfo(raw, { focusAfter = true } = {}) {
  clearTimeout(state.typeTimer);
  const url = normalizeUrl(raw || els.url.value);
  setHint('');
  if (!url) { els.url.focus(); return; }
  if (!looksLikeUrl(url)) { setHint('Paste a full link, starting with https://'); markStale(); return; }

  const token = ++state.fetchToken;
  els.url.value = url;
  els.fetch.classList.add('loading');
  els.fetch.disabled = true;
  els.preview.hidden = true;
  els.skeleton.hidden = false;
  setLoaded(true);

  const r = await udl.info(url);
  if (token !== state.fetchToken) return; // a newer link replaced this one

  els.fetch.classList.remove('loading');
  els.fetch.disabled = false;
  els.skeleton.hidden = true;

  if (!r.ok || r.info.isLive) {
    if (r.ok) setHint('This is a live stream. It can be saved once it has ended');
    else setHint(friendlyError(r.error), { detail: r.error });
    if (state.info) { els.preview.hidden = false; markStale(); } else setLoaded(false);
    return;
  }
  state.info = r.info;
  state.loadedInput = url;
  state.moreSizes = false;
  renderPreview();
  if (/[?&]list=/.test(url)) setHint('This link is part of a playlist. Only this video will be saved', { kind: 'note' });
  // the next decision is the format: move there, unless the person is still typing in the field
  if (focusAfter) els.seg.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
}

function renderPreview() {
  const i = state.info;
  els.thumb.src = i.thumbnail || '';
  els.preview.style.setProperty('--art', i.thumbnail ? `url("${i.thumbnail.replace(/"/g, '%22')}")` : 'none');
  els.duration.textContent = fmtDuration(i.duration);
  els.duration.hidden = !i.duration;
  els.title.textContent = i.title;
  els.title.title = i.title;
  els.meta.textContent = [i.uploader, fmtDuration(i.duration)].filter(Boolean).join(' · ');

  const videoBtn = els.seg.querySelector('[data-mode="video"]');
  videoBtn.disabled = i.video.length === 0;
  if (i.video.length === 0 && state.mode === 'video') state.mode = 'audio';
  setMode(state.mode, false);

  els.preview.classList.remove('stale');
  setInert(false);
  els.preview.hidden = false;
  setLoaded(true);
  els.preview.style.animation = 'none'; void els.preview.offsetWidth; els.preview.style.animation = '';
  updateDownloadState();
}

function closePreview() {
  const saved = { info: state.info, input: state.loadedInput };
  state.info = null;
  state.loadedInput = '';
  els.preview.hidden = true;
  els.preview.classList.remove('stale');
  setInert(false);
  setLoaded(false);
  setHint('Closed the video', {
    kind: 'note',
    action: { label: 'Undo', fn: () => { state.info = saved.info; state.loadedInput = saved.input; els.url.value = saved.input; renderPreview(); } },
  });
}

function setInert(on) {
  for (const el of [els.seg, els.chips, els.more]) el.inert = on;
}

/** The link field no longer matches the card: dim it, lock its controls, and stop Download saving the old video. */
function markStale() {
  const typed = normalizeUrl(els.url.value);
  const stale = Boolean(state.info) && typed !== state.loadedInput && typed !== state.info.url;
  els.preview.classList.toggle('stale', stale);
  setInert(stale);
  updateFieldButtons();
  updateDownloadState();
}

function setMode(mode, persist = true) {
  state.mode = mode;
  els.seg.dataset.mode = mode;
  els.seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
  syncTabStops(els.seg, 'button');
  els.out.textContent = mode === 'audio' ? 'Saves as MP3 with its title and cover art' : 'Saves as MP4 with sound';
  renderOptions();
  if (persist) udl.setSettings({ mode });
}

function videoOptions(i) {
  return i.video.map((v) => {
    const [, word, hint] = videoWord(v.height);
    const fps = v.fps && v.fps > 30 ? Math.round(v.fps) : 0;
    return {
      value: v.height, label: word, size: v.size,
      sub: v.size ? fmtBytes(v.size) : 'Size unknown',
      tech: `${v.height}p${fps ? `, ${fps} fps` : ''}`,
      note: `${word}: ${v.height}p${fps ? ` at ${fps} frames per second` : ''}. ${hint}`,
    };
  });
}

function renderOptions() {
  const i = state.info;
  if (!i) return;
  let options;
  let rest = [];
  if (state.mode === 'audio') {
    options = AUDIO_QUALITIES.map((q) => ({
      ...q, sub: i.duration ? fmtBytes((i.duration * q.kbps * 1000) / 8) : 'MP3',
    }));
    if (!options.some((o) => o.value === state.quality.audio)) state.quality.audio = '320';
  } else {
    const all = videoOptions(i);
    const want = Number(state.quality.video) || 1080;
    if (!all.some((o) => o.value === want)) {
      const below = all.find((o) => o.value <= want);
      state.quality.video = (below || all[all.length - 1]).value;
    }
    // one calm row: the four sharpest sizes from 360p up; the small ones wait behind "More sizes"
    let primary = all.filter((o) => o.value >= 360).slice(0, 4);
    if (primary.length < 4) primary = all.slice(0, 4);
    rest = all.filter((o) => !primary.includes(o));
    if (rest.some((o) => o.value === state.quality.video)) state.moreSizes = true;
    options = state.moreSizes ? all : primary;
  }
  state.options = options;
  const current = String(state.mode === 'audio' ? state.quality.audio : state.quality.video);
  els.chips.innerHTML = options.map((o) => {
    const name = `${o.label}, ${o.tech}, ${o.sub}`;
    return `
    <button type="button" class="opt" role="radio" aria-checked="${String(o.value) === current}" data-value="${escapeHtml(o.value)}"
            aria-label="${escapeHtml(name)}" title="${escapeHtml(`${o.tech} · ${o.sub}`)}">
      <span class="opt-label">${escapeHtml(o.label)}</span><small>${escapeHtml(o.sub)}</small>
      <span class="opt-check" aria-hidden="true">${icon('tick')}</span>
    </button>`;
  }).join('');
  syncTabStops(els.chips, '.opt');
  els.more.hidden = rest.length === 0;
  els.more.textContent = state.moreSizes ? 'Fewer sizes' : `More sizes (${rest.length})`;
  els.more.setAttribute('aria-expanded', String(state.moreSizes));
  renderNote();
  updateDownloadState();
}

/** The note describes the selected tile, and explains a size that looks out of order. */
function renderNote() {
  const opts = state.options || [];
  const current = String(state.mode === 'audio' ? state.quality.audio : state.quality.video);
  const sel = opts.find((o) => String(o.value) === current);
  if (!sel) { els.note.textContent = ''; return; }
  let note = sel.note;
  if (state.mode === 'video' && sel.size) {
    const sharperButSmaller = opts.find((o) => o.value > sel.value && o.size && o.size < sel.size);
    if (sharperButSmaller) note += ` Bigger than ${sharperButSmaller.label} here: the site only has it in an older format.`;
  }
  els.note.textContent = note;
}

function pickOption(opt) {
  if (state.mode === 'audio') {
    state.quality.audio = opt.dataset.value;
    udl.setSettings({ audioQuality: opt.dataset.value });
  } else {
    state.quality.video = Number(opt.dataset.value);
    udl.setSettings({ videoQuality: Number(opt.dataset.value) });
  }
  els.chips.querySelectorAll('.opt').forEach((c) => c.setAttribute('aria-checked', String(c === opt)));
  syncTabStops(els.chips, '.opt');
  renderNote();
  updateDownloadState();
}

els.chips.addEventListener('click', (e) => { const opt = e.target.closest('.opt'); if (opt) pickOption(opt); });
wireRadioGroup(els.chips, '.opt', pickOption);
els.seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) setMode(b.dataset.mode); });
wireRadioGroup(els.seg, 'button', (b) => setMode(b.dataset.mode));
els.more.addEventListener('click', () => { state.moreSizes = !state.moreSizes; renderOptions(); });

// ---------- the card follows its own download ----------
const keyOf = (job) => `${job.url}|${job.mode}|${job.quality}`;
const currentKey = () => state.info && keyOf({ url: state.info.url, mode: state.mode, quality: state.mode === 'audio' ? state.quality.audio : state.quality.video });

function setDest(text, iconName = '', cls = '') {
  els.dest.textContent = text;
  els.destIcon.innerHTML = iconName ? icon(iconName) : '';
  els.destWrap.className = `pv-dest ${cls}`;
}

function updateDownloadState() {
  if (!state.info) return;
  els.done.hidden = true;
  els.download.title = 'Download (Ctrl+Enter)';
  if (els.preview.classList.contains('stale')) {
    els.download.disabled = true;
    setStyle(els.download, false);
    els.downloadLabel.textContent = 'Download';
    const typed = normalizeUrl(els.url.value);
    setDest(looksLikeUrl(typed) ? 'Press Load to see the new link' : 'This card is for the last video', 'link');
    return;
  }
  const it = state.items.get(state.byKey.get(currentKey()));
  const status = it ? it.status : 'none';
  els.download.disabled = false;
  if (status === 'active' || status === 'processing') {
    els.download.disabled = true;
    setStyle(els.download, false);
    els.downloadLabel.textContent = 'Download';
    const what = status === 'processing'
      ? (it.job.mode === 'audio' ? 'Converting to MP3…' : 'Joining video and sound…')
      : `Saving… ${Math.floor(it.percent || 0)}%`;
    setDest(what, 'refresh', 'saving');
  } else if (status === 'done') {
    setStyle(els.download, false);
    els.downloadLabel.textContent = 'Download again';
    setDest(it.savedAt && Date.now() - it.savedAt > 6 * 3600e3 ? `Saved on ${fmtDay(it.savedAt)}` : 'Saved', 'tick', 'added');
    els.done.hidden = false;
  } else if (status === 'error') {
    setStyle(els.download, true);
    els.downloadLabel.textContent = 'Try again';
    setDest('Couldn’t save. The reason is in Downloads below', 'alert', 'bad');
  } else {
    setStyle(els.download, true);
    els.downloadLabel.textContent = 'Download';
    setDest('');
  }
}
els.play.addEventListener('click', () => { const it = state.items.get(state.byKey.get(currentKey())); if (it?.file) udl.openFile(it.file); });
els.reveal.addEventListener('click', () => { const it = state.items.get(state.byKey.get(currentKey())); if (it?.file) udl.revealFile(it.file); });

// ---------- downloads ----------
function formatLabel(job) {
  if (job.mode === 'audio') {
    const q = AUDIO_QUALITIES.find((x) => x.value === String(job.quality)) || AUDIO_QUALITIES[0];
    return `MP3 · ${q.label} (${q.tech})`;
  }
  return `MP4 · ${videoWord(Number(job.quality))[1]} (${job.quality}p)`;
}

function startDownload() {
  const i = state.info;
  if (!i || els.download.disabled) return;
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const mode = state.mode;
  const quality = mode === 'audio' ? state.quality.audio : state.quality.video;
  const job = { id, url: i.url, mode, quality, title: i.title, thumbnail: i.thumbnail };
  addRow(job);
  udl.start(job);
  state.items.get(id).el.scrollIntoView({ behavior: smooth(), block: 'nearest' });
  updateDownloadState();
  announce(`Started ${formatLabel(job)}: ${job.title}`);
}

function addRow(job, restored = null) {
  const li = document.createElement('li');
  li.className = `row ${restored ? 'done' : 'active'}`;
  li.innerHTML = `
    <img class="row-art" alt="" />
    <div class="row-main">
      <div class="row-title"></div>
      <div class="row-sub"></div>
    </div>
    <div class="row-actions"></div>`;
  li.querySelector('.row-art').src = job.thumbnail || '';
  li.querySelector('.row-title').textContent = job.title;
  li.querySelector('.row-title').title = job.title;
  const sub = li.querySelector('.row-sub');
  if (restored) {
    sub.textContent = `${formatLabel(job)} · Saved ${fmtDay(restored.savedAt)}`;
    sub.title = restored.file;
    els.list.appendChild(li);
  } else {
    sub.textContent = `${formatLabel(job)} · Starting`;
    els.list.prepend(li);
  }
  state.items.set(job.id, restored
    ? { el: li, status: 'done', job, file: restored.file, savedAt: restored.savedAt }
    : { el: li, status: 'active', job, file: null, percent: 0 });
  state.byKey.set(keyOf(job), job.id);
  setActions(job.id);
  refreshCounts();
}

function setActions(id) {
  const it = state.items.get(id);
  const box = it.el.querySelector('.row-actions');
  const btn = (act, ic, title) => `<button class="icon-btn" data-act="${act}" title="${title}" aria-label="${title}">${icon(ic)}</button>`;
  if (it.status === 'active' || it.status === 'processing') {
    box.innerHTML = `<button class="ring" data-act="cancel" title="Stop" aria-label="Stop download">
      <svg viewBox="0 0 28 28" aria-hidden="true"><circle class="track" cx="14" cy="14" r="12"/><circle class="bar" cx="14" cy="14" r="12"/></svg></button>`;
  } else if (it.status === 'done') {
    box.innerHTML = `<button class="btn plain" data-act="open"><span class="ic">${icon('play')}</span>Play</button>`
      + btn('reveal', 'reveal', 'Show in folder');
  } else {
    box.innerHTML = btn('retry', 'retry', 'Try again') + btn('remove', 'remove', 'Remove');
  }
}

function setRing(li, percent) {
  const p = Math.max(0, Math.min(100, percent));
  const bar = li.querySelector('.ring .bar');
  if (bar) bar.style.strokeDashoffset = String(RING * (1 - p / 100));
  const ring = li.querySelector('.ring');
  if (ring) ring.setAttribute('aria-label', `Stop download, ${Math.floor(p)}% done`);
}

// ---------- history: finished downloads survive a restart ----------
function saveHistory() {
  const done = [...state.items.values()].filter((i) => i.status === 'done' && i.file)
    .map((i) => ({ job: i.job, file: i.file, savedAt: i.savedAt || Date.now() }));
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(done.slice(0, 100))); } catch { /* storage full: history is a nicety */ }
}
function loadHistory() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { list = []; }
  for (const h of list) if (h && h.job && h.file) addRow(h.job, h);
}

function removeItem(id) {
  const it = state.items.get(id);
  if (!it) return;
  it.el.remove();
  state.items.delete(id);
  if (state.byKey.get(keyOf(it.job)) === id) state.byKey.delete(keyOf(it.job));
}

els.list.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const li = b.closest('.row');
  const entry = [...state.items.entries()].find(([, v]) => v.el === li);
  if (!entry) return;
  const [id, it] = entry;
  switch (b.dataset.act) {
    case 'cancel': udl.cancel(id); break;
    case 'open': udl.openFile(it.file); break;
    case 'reveal': udl.revealFile(it.file); break;
    case 'remove': removeItem(id); refreshCounts(); saveHistory(); updateDownloadState(); break;
    case 'retry': {
      removeItem(id);
      const job = { ...it.job, id: `${Date.now().toString(36)}r` };
      addRow(job); udl.start(job); updateDownloadState();
      break;
    }
  }
});

udl.onEvent((ev) => {
  const it = state.items.get(ev.id);
  if (!it) return;
  const li = it.el;
  const sub = li.querySelector('.row-sub');
  const label = formatLabel(it.job);
  li.classList.remove('active', 'processing', 'done', 'error', 'cancelled');
  sub.title = '';

  if (ev.type === 'progress') {
    it.status = 'active';
    it.percent = ev.percent;
    li.classList.add('active');
    setRing(li, ev.percent);
    const part = it.job.mode === 'video' && ev.stage === 'audio' ? 'Sound' : '';
    sub.textContent = [label, `${part ? part + ' ' : ''}${Math.floor(ev.percent)}%`, ev.speed ? `${fmtBytes(ev.speed)}/s` : '', fmtEta(ev.eta)]
      .filter(Boolean).join(' · ');
    if (state.byKey.get(currentKey()) === ev.id) updateDownloadState();
    return;
  }
  if (ev.type === 'processing') {
    if (it.status !== 'processing') { it.status = 'processing'; setActions(ev.id); }
    li.classList.add('processing');
    sub.textContent = `${label} · ${it.job.mode === 'audio' ? 'Converting to MP3' : 'Joining video and sound'}`;
    updateDownloadState();
    return;
  }
  if (ev.type === 'done') {
    it.status = 'done'; it.file = ev.file; it.savedAt = Date.now();
    li.classList.add('done');
    sub.textContent = `${label} · Saved`;
    sub.title = ev.file || '';
    toast(`Saved “${it.job.title}”`, 'ok', 6000, [{ label: 'Play', onClick: () => udl.openFile(ev.file) }]);
    announce(`Saved ${it.job.title}`);
    saveHistory();
  } else if (ev.type === 'error') {
    it.status = 'error';
    li.classList.add('error');
    sub.textContent = friendlyError(ev.message);
    sub.title = ev.message;
    announce(`Couldn’t save ${it.job.title}. ${friendlyError(ev.message)}`);
  } else if (ev.type === 'cancelled') {
    it.status = 'cancelled';
    li.classList.add('cancelled');
    sub.textContent = `${label} · Stopped`;
    announce(`Stopped ${it.job.title}`);
  }
  setActions(ev.id);
  refreshCounts();
  updateDownloadState();
});

function refreshCounts() {
  const all = [...state.items.values()];
  els.count.textContent = all.length ? String(all.length) : '';
  els.empty.hidden = all.length > 0;
  els.clear.hidden = !all.some((i) => ['done', 'error', 'cancelled'].includes(i.status));
}

els.clear.addEventListener('click', () => {
  const removed = [];
  for (const [id, it] of state.items) {
    if (['done', 'error', 'cancelled'].includes(it.status)) { removed.push(it); removeItem(id); }
  }
  refreshCounts();
  saveHistory();
  updateDownloadState();
  // the files stay on disk; only the list is cleared, and it can come back
  toast(`Cleared ${removed.length} from the list. The files are still in your folder`, 'ok', 6000, [{
    label: 'Undo',
    onClick: () => {
      for (const it of removed.reverse()) {
        if (it.status === 'done') addRow(it.job, { file: it.file, savedAt: it.savedAt || Date.now() });
      }
      refreshCounts(); saveHistory(); updateDownloadState();
    },
  }]);
});

// ---------- input ----------
els.form.addEventListener('submit', (e) => { e.preventDefault(); fetchInfo(); });
els.url.addEventListener('paste', () => setTimeout(() => { if (looksLikeUrl(normalizeUrl(els.url.value))) fetchInfo(); }, 0));
els.url.addEventListener('input', () => {
  if (els.hintText.textContent) setHint('');
  markStale();
  // a typed link loads on its own after a short pause, the same way a pasted one does
  clearTimeout(state.typeTimer);
  const typed = normalizeUrl(els.url.value);
  if (looksLikeUrl(typed) && typed !== state.loadedInput) {
    state.typeTimer = setTimeout(() => fetchInfo(typed, { focusAfter: false }), 900);
  }
});
els.url.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  // first Esc clears the field, a second one puts the card away; both can be undone
  if (els.url.value) {
    const was = els.url.value;
    els.url.value = '';
    clearTimeout(state.typeTimer);
    markStale();
    setHint('Cleared the link', { kind: 'note', action: { label: 'Undo', fn: () => { els.url.value = was; markStale(); els.url.focus(); } } });
  } else if (state.info) closePreview();
});
els.paste.addEventListener('click', async () => {
  const text = (await udl.readClipboard()).trim();
  if (!text) { setHint('The clipboard is empty. Copy a video link first'); return; }
  fetchInfo(text);
});
document.addEventListener('keydown', async (e) => {
  if (e.ctrlKey && e.key === 'Enter' && !els.preview.hidden) { e.preventDefault(); startDownload(); return; }
  if (e.ctrlKey && e.key.toLowerCase() === 'v' && document.activeElement !== els.url) {
    e.preventDefault();
    const text = (await udl.readClipboard()).trim();
    if (text) fetchInfo(text);
  }
});
els.download.addEventListener('click', startDownload);

// ---------- status bar ----------
function renderFolder() {
  const dir = state.settings.downloadDir;
  const { name, parent } = folderParts(dir);
  els.folderPath.textContent = name;
  els.folderParent.textContent = parent;
  els.openFolder.title = `Open ${dir}`;
  els.folderName.textContent = parent ? `the ${name} folder in ${parent}` : `the ${name} folder`;
  updateDownloadState();
}
els.openFolder.addEventListener('click', () => udl.openFolder());
els.changeFolder.addEventListener('click', async () => {
  const s = await udl.chooseFolder();
  if (s) { state.settings = s; renderFolder(); toast(`Downloads now save to the ${folderParts(s.downloadDir).name} folder`); }
});

async function renderEngine() {
  const s = await udl.engineStatus();
  const ok = Boolean(s.ytdlp && s.ffmpeg);
  els.engine.className = `engine ${ok ? 'ok' : 'bad'}`;
  els.engine.title = s.ytdlp ? `Download engine: yt-dlp ${s.ytdlp}` : '';
  if (!s.ytdlp) els.engineText.textContent = 'Engine missing';
  else if (!s.ffmpeg) els.engineText.textContent = 'Converter missing';
  else els.engineText.textContent = 'Ready';
}
els.update.addEventListener('click', async () => {
  els.update.disabled = true;
  els.update.classList.add('busy');
  els.engine.className = 'engine';
  els.engineText.textContent = 'Updating…';
  const r = await udl.updateEngine();
  els.update.disabled = false;
  els.update.classList.remove('busy');
  await renderEngine();
  if (!r.ok) toast('Couldn’t update the engine. Check your internet connection and try again', 'bad', 6000);
  else if (/up to date/i.test(r.message || '')) toast('The download engine is already up to date');
  else toast(`Engine updated${r.version ? ` to ${r.version}` : ''}`);
});

// glass bars get their hairline once content slides under them
$('#shell').addEventListener('scroll', (e) => document.body.classList.toggle('scrolled', e.target.scrollTop > 4), { passive: true });

// ---------- start ----------
(async function boot() {
  if (new URLSearchParams(location.search).get('material') !== '1') document.body.classList.add('solid');
  hydrateIcons();
  state.settings = await udl.getSettings();
  state.mode = state.settings.mode === 'video' ? 'video' : 'audio';
  state.quality.audio = String(state.settings.audioQuality || '320');
  state.quality.video = Number(state.settings.videoQuality) || 1080;
  renderFolder();
  loadHistory();
  refreshCounts();
  renderEngine();
  updateFieldButtons();
  els.url.focus();
})();
