# HAIYAKU! Beach Volleyball

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Web%20%2B%20Android%208%2B-blue.svg)](#play)
[![Version](https://img.shields.io/badge/version-1.0.0-informational.svg)](#)

A week-long **beach training camp** game: 2v2 sand volleyball, a tiki bar, an infinity pool, and classic anime summer-episode side games (suikawari, fireworks, shaved ice, swimsuit boutique).

Original roster and island. Inspired by shonen volleyball energy and the beach-episode trope — **not affiliated** with *Haikyū!!*, Team Ninja, or *DOA Xtreme*.

## Play

### Browser

Landscape works best.

```bash
cd ~/hayuku-beach
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765

You can also open `index.html` directly. A local server is nicer if the browser blocks `file://` audio.

### Android

Sideload the signed release (Android 8.0+). Hold the phone **landscape**.

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

The Android project lives in [`android/`](android/).

## Controls

| Input | Action |
|---|---|
| WASD / arrows / left stick | Move |
| **J** / Space / **HIT** | Serve, pass, set, or spike |
| **K** / Shift / **JUMP** | Jump (spike or block at the net) |
| Assist toggle | Auto-chase the ball (on by default) |

Three touches a side. Fill the sync meter with your partner, then jump-hit near the net for a **HAIYAKU!!** quick.

## How the week works

1. Pick who you are and who tosses to you.
2. Each day has **Morning / Afternoon / Evening**. Most activities spend a slot.
3. **Sand court** — open scrims and circuit matches. Earn shells.
4. **Beach Cup** — heats to 11; the final is first to 15 (win two heats first).
5. **Tiki bar** — kakigori, ramune, Spike Punch, night talks. Raises friendship and can buff the next match.
6. **Infinity pool** — lap timing, dive rings, lounge bonds.
7. **Beach games** — watermelon split, coconut bowling, frisbee, sunrise run.
8. **Boutique** — outfits with stat bonuses.
9. **Bungalow** — rest, swap partner, save.
10. Night 6 is fireworks. After day 7 the ferry leaves — or stay for endless summer.

Progress is stored in `localStorage` (`haiyaku_save_v1`).

## Roster

| Name | Role | Note |
|------|------|------|
| Haya Kise | Opposite | Short jumper. Covers the whole sky. |
| Luna Reyes | Setter | Court Queen. Don't waste the toss. |
| Kai Mahoe | Libero | The floor. Island receive. |
| Rio Alves | Ace | Local circuit. Hits like fireworks. |
| Niko Hale | All-rounder | Visor. Shaved ice after. |
| Aya Voss | Middle | The wall. Came for the data. |
| Coach Tiki | Host | This is training. The tiki is cross-training. |

## Project layout

```
hayuku-beach/
  index.html          # entry
  css/game.css        # HUD, menus, touch pad
  js/boot.js          # preload + start
  js/data.js          # roster, drinks, outfits, matches
  js/engine.js        # loop, input, save
  js/volley.js        # 2v2 sand volleyball
  js/minigames.js     # suikawari, laps, dive, bowling, frisbee
  js/scenes.js        # title, hub, tiki, pool, shop, camp
  js/audio.js         # procedural music + SFX
  assets/img/         # painted locations + portraits
  LICENSE
  README.md
```

## Stack

HTML5 Canvas + vanilla JS. Packed offline into a landscape WebView APK.

## License

[MIT](LICENSE) © 2026 HAIYAKU! contributors.

Free to play, fork, and ship. Not affiliated with Haruichi Furudate, Shueisha, Team Ninja, Koei Tecmo, or *Dead or Alive Xtreme*.
