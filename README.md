<p align="center">
  <img src="build/icon.png" width="110" alt="VerciFree logo" />
</p>

<h1 align="center">VerciFree</h1>

<p align="center">
  Free, open-source, word-by-word synced desktop &amp; full-screen lyrics app for Windows 10/11.<br/>
  Works with <strong>Mochy</strong>, <strong>Spotify</strong>, <strong>Apple Music</strong>, and browsers (YouTube Music, Chrome, Edge, Brave).
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0a84ff" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-30d158" />
  <img alt="Version" src="https://img.shields.io/badge/version-2.0.0-ff4d79" />
</p>

---

## Features

- **13 Animated Lyric Styles** with smooth real-time letter-by-letter sweep &amp; zoom-in / zoom-out transitions:
  - *iPhone screens:* **Native Design** *(combined Messages bubbles + Maps + Notifications + Wallet)*, **Native Design Map**, **Native Design Money**, **Native Design Notifications**
  - *Kinetic type:* **Ship** *(3D drifting wall)*, **Fisheye**, **Visual** *(big bold words + inline SVG icons)*, **Fisheye Visual**
  - *Motion scenes:* **Codestyle**, **Codestyle Visual**, **Branches**, **Web**, **Constellation**
- **Full Screen Edit Mode (`✦ Edit FX`)** — dynamic 3D camera sway &amp; line-change zoom punch, top volumetric light rays &amp; lens flare, drifting bokeh dust particles, beat-synced flash, and electric violet / sky-blue chat bubble tint shifts.
- **Liquid Glass Clock &amp; Chrome** — translucent frosted-glass clock numerals letting the album-cover mesh shine through, plus matching glass pills and bottom-anchored song title &amp; artist watermark.
- **Zero-Lag Album-Cover Fluid Background** — downsampled mesh color wash straight from the track's cover art (with automatic iTunes high-res artwork fallback when a player omits cover thumbnails).
- **Automatic Hindi → Hinglish Romanization** — built-in offline Devanagari transliterator (`नमस्ते` → `namaste`, `ख़्वाब-ख़्वाब` → `khwaab-khwaab`), ON by default and toggleable in **Aesthetics**.
- **First-Class Mochy + Multi-Player Sync** — reads Windows System Media Transport Controls (SMTC) via a lightweight persistent PowerShell bridge (`smtc-bridge.ps1`) with player locking (`Mochy`, `Spotify`, `Apple Music`, or `All Apps`) and a monotonic `0.85x–1.15x` PLL anti-stutter clock.
- **Word-by-Word Lyrics Pipeline** — queries **Better Lyrics** TTML (`Word` timing), **NetEase** (`yrc`), and **LRCLIB** with local disk caching plus custom `.lrc` folder support.
- **Click-Through Desktop Overlay** — transparent always-on-top lyrics strip with a hover-clickable `⇄ Style · ⌂ App · ✕ Close` control pill.

## Download

Grab the standalone portable executable **`VerciFree.exe`** from the [Releases](../../releases/latest) page — no installer, no account, and no API key required.

> *Note:* Because the binary is not commercially code-signed, Windows SmartScreen may show **More info → Run anyway** on first launch.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Alt + L` | Toggle Full Screen / Lock Screen lyrics |
| `Esc` | Close Full Screen lyrics *(also has a clickable `✕ Close Esc` button)* |
| `Ctrl + Alt + O` | Toggle click-through Desktop Overlay |
| `Ctrl + Alt + Q` | Force-quit VerciFree from anywhere |
| `←` / `→` | Switch lyric style in Studio |

## Build From Source

Requires **Node.js LTS** on Windows 10/11:

```bash
npm install
npm start       # run in dev mode
npm run dist    # build portable dist/VerciFree.exe
```

## License

[MIT](LICENSE)
