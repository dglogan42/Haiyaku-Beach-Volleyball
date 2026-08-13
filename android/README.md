# HAIYAKU! — Android

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%208%2B-blue.svg)](#requirements)
[![Version](https://img.shields.io/badge/version-1.0.0-informational.svg)](#)

Fullscreen landscape WebView of **[HAIYAKU! Beach Volleyball](..)**.

The playable game is the HTML5 engine packaged **offline** inside the APK, with an on-screen stick + JUMP/HIT pad, haptic ticks on spikes, and `localStorage` camp saves.

| | |
|---|---|
| App name | HAIYAKU! |
| Package | `com.haiyaku.beach` |
| Version | 1.0.0 (versionCode 1) |
| Min / target | API 26 / API 35 |
| Network | none — assets only |

## Requirements

- Android **8.0+**
- JDK **17**
- Android SDK (platforms 34/35 + build-tools)

## Build

```bash
source ~/Android/env.sh
cd ~/hayuku-beach/android

python3 tools/pack_www.py          # copy the parent HTML5 game into assets/www
./gradlew :app:assembleRelease
```

Signed APK:

```
app/build/outputs/apk/release/app-release.apk
```

A convenience copy is written to `HAIYAKU-v1.0.0-release.apk` after a successful local build.

```bash
adb install -r HAIYAKU-v1.0.0-release.apk
```

Debug (package `com.haiyaku.beach.debug`):

```bash
./gradlew :app:assembleDebug
```

A release keystore is expected at `keystore/haiyaku-release.jks` (gitignored). Without it, Gradle falls back to the debug keystore so `assembleRelease` still produces an installable APK.

## Play

Hold the phone **landscape**.

| Control | Action |
|---|---|
| Left stick | Move |
| **HIT** | Serve, pass, set, or spike |
| **JUMP** | Jump |
| System Back | Return to the island hub |
| Assist | Auto-chase the ball |

Progress saves automatically on pause.

## Project layout

```
hayuku-beach-android/
  app/src/main/java/com/haiyaku/beach/
    MainActivity.kt     # fullscreen WebView
    JsBridge.kt         # haptic from JS
  app/src/main/assets/www/   # packed copy of the web game
  tools/pack_www.py
  keystore/             # local release key (not in git)
```

## License

[MIT](LICENSE) © 2026 HAIYAKU! contributors.

Game source: the parent [`../`](../) folder.
