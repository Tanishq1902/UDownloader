// Renders the app icon (SVG) to build/icon.png and src/renderer/icon.png with Electron.
// Run: npm run icon   (then ffmpeg converts it to build/icon.ico)
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <!-- "Screen": graphite tile, white video frame, blue arrow saving into it -->
  <rect x="16" y="16" width="480" height="480" rx="112" fill="#1c1c1e"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="32">
    <rect x="128" y="156" width="256" height="200" rx="36" stroke="#fff"/>
    <path d="M256 204v104M220 272l36 36 36-36" stroke="#0a84ff"/>
  </g>
</svg>`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 512, height: 512, show: false, frame: false, transparent: true,
    webPreferences: { offscreen: true },
  });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
    `<html><body style="margin:0;background:transparent">${SVG}</body></html>`));
  await new Promise((r) => setTimeout(r, 400));
  const img = await win.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  const png = img.resize({ width: 512, height: 512 }).toPNG();
  const root = path.join(__dirname, '..');
  fs.mkdirSync(path.join(root, 'build'), { recursive: true });
  fs.writeFileSync(path.join(root, 'build', 'icon.png'), png);
  fs.writeFileSync(path.join(root, 'src', 'renderer', 'icon.png'), png);
  fs.writeFileSync(path.join(root, 'build', 'icon.svg'), SVG.trim());
  console.log('icon written', png.length, 'bytes');
  app.quit();
});
