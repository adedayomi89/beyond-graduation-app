// Writes the app's name and web address into the Android project from app.config.json (one place to edit).
const fs = require('fs'); const path = require('path');
const c = require('../app.config.json'); const u = new URL(c.siteUrl);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'").replace(/"/g, '\\"');
const assets = JSON.stringify([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'web', site: u.origin } }]);
const xml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="appName">${esc(c.appName)}</string>
    <string name="launchUrl">${esc(u.origin + '/')}</string>
    <string name="hostName">${esc(u.host)}</string>
    <string name="assetStatements">${esc(assets)}</string>
</resources>
`;
fs.writeFileSync(path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml'), xml);
console.log('Wrote Android strings for', u.host);
