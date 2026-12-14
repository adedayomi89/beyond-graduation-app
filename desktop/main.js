// Windows app: a plain window onto the live Hub. All the Hub's code lives on the website, so a website update
// reaches this app straight away. Nothing from the web page can touch the computer (no Node, sandboxed).
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const cfg = require('./app.config.json');

const site = new URL(cfg.siteUrl);
// The Hub reads this to know it is inside the app, and which app version is installed.
app.userAgentFallback = app.userAgentFallback + ' BGHubApp/' + cfg.version + ' (Windows)';

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 900, minHeight: 600,
    backgroundColor: '#241744', title: cfg.appName, autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.loadURL(site.href);

  const external = (url) => { try { const u = new URL(url); if (u.protocol === 'https:' || u.protocol === 'mailto:') shell.openExternal(url); } catch (e) { /* ignore */ } };
  win.webContents.setWindowOpenHandler(({ url }) => { if (url === 'about:blank') return { action: 'allow' }; external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    let u; try { u = new URL(url); } catch (err) { e.preventDefault(); return; }
    if (u.protocol === 'file:' || u.origin === site.origin) return;   // the Hub itself, or the offline page
    e.preventDefault(); external(url);
  });
  // No signal on the very first launch (before the Hub has ever been opened online): show a calm page with a retry.
  win.webContents.on('did-fail-load', (e, code, desc, url, isMainFrame) => {
    if (isMainFrame && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'), { query: { to: site.href } });
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(createWindow);
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
