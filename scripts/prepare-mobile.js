// Copies the Hub's website files into the Android project and writes the Capacitor settings.
const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
const cfg = require('../app.config.json');
const src = path.join(root, 'hub-src', 'web');
const dest = path.join(root, 'mobile', 'www');
if (!fs.existsSync(path.join(src, 'index.html'))) { console.error('STOP: the Hub files were not found. Check the HUB_REPO_TOKEN secret and the "hubRepo" name.'); process.exit(1); }
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true, filter: (p) => !p.includes(path.sep + '.well-known') && !p.endsWith('netlify.toml') });
// Tells the Hub inside the app where the live website is, so it can check for a newer app version there.
const indexFile = path.join(dest, 'index.html');
let html = fs.readFileSync(indexFile, 'utf8');
const live = new URL(cfg.siteUrl).origin + '/';
html = html.replace('<head>', '<head>\n  <script>window.BG_LIVE_BASE=' + JSON.stringify(live) + ';</script>');
fs.writeFileSync(indexFile, html);
const conf = {
  appId: cfg.appId, appName: cfg.appName, webDir: 'www',
  android: { appendUserAgent: 'BGHubApp/' + cfg.version + ' (Android)', backgroundColor: '#241744' }
};
fs.writeFileSync(path.join(root, 'mobile', 'capacitor.config.json'), JSON.stringify(conf, null, 2));
console.log('Hub copied into the app:', fs.readdirSync(dest).length, 'top-level items');
