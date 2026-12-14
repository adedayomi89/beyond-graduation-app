// Stops the build early, with a plain message, if the one setting that must be filled in has not been.
const c = require('../app.config.json');
let u;
try { u = new URL(c.siteUrl); } catch (e) { u = null; }
if (!u || u.protocol !== 'https:' || /YOUR-SITE-NAME/i.test(c.siteUrl)) {
  console.error('\nSTOP: open app.config.json and change "siteUrl" to the real address of the Hub, for example https://my-hub.netlify.app\n');
  process.exit(1);
}
if (!/^\d+\.\d+\.\d+$/.test(c.version)) { console.error('\nSTOP: "version" in app.config.json must look like 1.0.0\n'); process.exit(1); }
console.log('Config OK:', c.siteUrl, 'v' + c.version);
