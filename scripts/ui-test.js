// Drives the real app UI: paste a link, fetch, download MP3 + MP4, screenshot each stage.
// Run: npx electron scripts/ui-test.js <outDir> [url]
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve(process.argv[2] || 'ui-test-out');
const url = process.argv[3] || 'https://www.youtube.com/watch?v=jNQXAC9IVRw';
fs.mkdirSync(outDir, { recursive: true });

// Isolated profile + download folder for the test.
app.setPath('userData', path.join(outDir, 'profile'));
fs.mkdirSync(path.join(outDir, 'profile'), { recursive: true });
fs.writeFileSync(path.join(outDir, 'profile', 'settings.json'),
  JSON.stringify({ downloadDir: path.join(outDir, 'downloads') }));

require('../src/main.js');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.on('browser-window-created', (_e, win) => {
  if (global.__skipNext) { global.__skipNext = false; return; } // the backdrop window
  const wc = win.webContents;
  const js = (code) => wc.executeJavaScript(code, true);
  const { desktopCapturer, screen } = require('electron');
  // Page-only capture misses the acrylic Windows draws behind the page, so with
  // UDL_SCREEN=1 grab the real screen pixels inside the window bounds instead.
  const snap = async (name) => {
    let png;
    if (process.env.UDL_SCREEN === '1') {
      // acrylic only renders on the active window, so bring it forward first
      win.setAlwaysOnTop(true);
      app.focus({ steal: true });
      win.focus();
      await sleep(400);
      const b = win.getBounds();
      const d = screen.getDisplayMatching(b);
      const sf = d.scaleFactor;
      const [src] = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: d.size.width * sf, height: d.size.height * sf },
      });
      png = src.thumbnail.crop({
        x: Math.round((b.x - d.bounds.x) * sf), y: Math.round((b.y - d.bounds.y) * sf),
        width: Math.round(b.width * sf), height: Math.round(b.height * sf),
      }).toPNG();
    } else {
      png = (await wc.capturePage()).toPNG();
    }
    fs.writeFileSync(path.join(outDir, `${name}.png`), png);
    console.log('snap', name);
  };
  const waitFor = async (code, ms = 90000) => {
    const t = Date.now();
    while (Date.now() - t < ms) { if (await js(code)) return true; await sleep(250); }
    throw new Error('timeout waiting for: ' + code);
  };

  wc.on('console-message', (_ev, level, message) => { if (level >= 2) console.log('renderer:', message); });

  wc.once('did-finish-load', async () => {
    try {
      if (process.env.UDL_SCREEN === '1' && !global.__backdrop) {
        // A colourful window right behind the app, so the acrylic blur is visible in captures.
        const b = win.getBounds();
        global.__skipNext = true;
        const back = global.__backdrop = new BrowserWindow({ ...b, frame: false, show: false, skipTaskbar: true, focusable: false });
        await back.loadURL('data:text/html,' + encodeURIComponent(
          '<body style="margin:0;height:100vh;background:linear-gradient(90deg,#e63946 0 20%,#f4a261 20% 40%,#2a9d8f 40% 60%,#457b9d 60% 80%,#ffd166 80%)">'));
        back.showInactive();
        win.moveTop();
        await sleep(600);
      }
      await sleep(900);
      await snap('1-empty');
      await js(`document.querySelector('#url').value = ${JSON.stringify(url)};
                document.querySelector('#omnibox').requestSubmit();`);
      await sleep(250);
      await snap('2-loading');
      await waitFor(`!document.querySelector('#preview').hidden || !!document.querySelector('#hintText').textContent`);
      console.log('hint:', await js(`document.querySelector('#hintText').textContent`));
      await sleep(700);
      await snap('3-preview-audio');

      // MP3
      await js(`document.querySelector('#downloadBtn').click()`);
      await sleep(1200);
      await snap('4-downloading');
      await waitFor(`[...document.querySelectorAll('.row')].every(d => !d.classList.contains('active') && !d.classList.contains('processing'))`);

      // MP4 720p (or best available)
      console.log('video button disabled:', await js(`document.querySelector('button[data-mode="video"]').disabled`)); await js(`document.querySelector('button[data-mode="video"]').click()`);
      await sleep(300);
      await js(`(document.querySelector('.opt[data-value="360"]') || document.querySelector('.opt:last-child')).click()`);
      await sleep(400);
      await snap('5-preview-video');
      await js(`document.querySelector('#downloadBtn').click()`);
      await sleep(2500);
      await snap('5b-video-downloading');
      await waitFor(`[...document.querySelectorAll('.row')].every(d => !d.classList.contains('active') && !d.classList.contains('processing'))`);
      await sleep(600);
      await snap('6-done');
      await js(`document.querySelector('.shell').scrollTo(0, 99999)`);
      await sleep(600);
      await snap('7-done-scrolled');
      const rows = await js(`[...document.querySelectorAll('.row')].map(d => d.className + ' | ' + d.querySelector('.row-sub').textContent)`);
      console.log(rows.join('\n'));
      console.log('files:', fs.readdirSync(path.join(outDir, 'downloads')));

      // cancel test: start the biggest video, cancel mid-way, expect leftovers removed
      await js(`document.querySelector('.opt').click(); document.querySelector('#downloadBtn').click()`);
      await sleep(5000);
      await js(`document.querySelector('.row [data-act="cancel"]').click()`);
      await waitFor(`document.querySelector('.row').classList.contains('cancelled')`);
      await sleep(1500);
      await snap('8-cancelled');
      console.log('after cancel:', fs.readdirSync(path.join(outDir, 'downloads')));
    } catch (e) {
      console.error('TEST FAILED', e.message);
      await snap('error').catch(() => {});
    }
    app.quit();
  });
});
