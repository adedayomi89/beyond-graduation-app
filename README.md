# Beyond Graduation: app shells

Windows installer and Android app for the Beyond Graduation Hub, by Learnovia Scholars Academy.

These apps are thin windows onto the live Hub website, so they contain no Hub code, no student data and no keys.
Everything students see comes from the website and updates the moment the website does.

- `desktop/` : the Windows app (Electron).
- `android/` : the Android app (a Trusted Web Activity, which opens the Hub in Chrome full screen).
- `app.config.json` : the one file to edit (site address, version).
- `.github/workflows/build-apps.yml` : builds both apps and publishes them as a Release.

Download: see the **Releases** section of this repository.
