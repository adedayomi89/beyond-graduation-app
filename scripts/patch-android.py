"""Applies our changes to the Android project that Capacitor generates: print plugin, icons, colours, version, signing."""
import json, os, re, shutil, sys

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
cfg = json.load(open(os.path.join(root, 'app.config.json')))
android = os.path.join(root, 'mobile', 'android')
app = os.path.join(android, 'app')
pkg_dir = os.path.join(app, 'src', 'main', 'java', *cfg['appId'].split('.'))
res = os.path.join(app, 'src', 'main', 'res')

# 1. our MainActivity and the print plugin
os.makedirs(pkg_dir, exist_ok=True)
for f in ('MainActivity.java', 'PrintPlugin.java'):
    shutil.copy(os.path.join(root, 'mobile', 'native', f), os.path.join(pkg_dir, f))

# 2. icons and colour (the same artwork as the web app)
icons = os.path.join(root, 'android', 'app', 'src', 'main', 'res')
for d in os.listdir(icons):
    if d.startswith('mipmap-'):
        shutil.copytree(os.path.join(icons, d), os.path.join(res, d), dirs_exist_ok=True)
bg = os.path.join(res, 'values', 'ic_launcher_background.xml')
open(bg, 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#241744</color>\n</resources>\n')

# 3. version, no code shrinking, and signing with the saved key
gradle = os.path.join(app, 'build.gradle')
s = open(gradle).read()
code = os.environ.get('VERSION_CODE', '1')
s, n1 = re.subn(r'versionCode \d+', 'versionCode ' + code, s)
s, n2 = re.subn(r'versionName "[^"]*"', 'versionName "' + cfg['version'] + '"', s)
s, n3 = re.subn(r'minifyEnabled true', 'minifyEnabled false', s)
signing = '''    signingConfigs {
        release {
            if (System.getenv('KEYSTORE_FILE')) {
                storeFile file(System.getenv('KEYSTORE_FILE'))
                storePassword System.getenv('KEYSTORE_PASSWORD')
                keyAlias System.getenv('KEY_ALIAS')
                keyPassword System.getenv('KEY_PASSWORD')
            }
        }
    }
    buildTypes {'''
s, n4 = re.subn(r'    buildTypes \{', signing, s, count=1)
s, n5 = re.subn(r'(release \{\n)(\s+)minifyEnabled false', r'\1\2minifyEnabled false\n\2signingConfig signingConfigs.release', s, count=1)
open(gradle, 'w').write(s)
if not all([n1, n2, n3, n4, n5]):
    print('STOP: the generated Android file did not look as expected', n1, n2, n3, n4, n5)
    sys.exit(1)
print('Android project patched: version', cfg['version'], 'code', code)
