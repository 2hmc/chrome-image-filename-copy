# 画像ファイル名をコピー (Copy Image Filename)

A tiny Chrome extension (Manifest V3) that adds a **"画像ファイル名をコピー"** ("Copy image filename") item to the right‑click menu on images. It copies just the **filename** derived from the image URL to your clipboard — not the whole URL.

```
Image URL   https://example.com/assets/product/air-tarp-pro-gray.webp?width=1600
Copied      air-tarp-pro-gray.webp
```

Handy for web production, CMS updates, organizing image assets, and checking material names — copy a filename without saving the file or hand‑trimming the URL.

## Features

- Menu appears **only on images** (`contexts: ["image"]`)
- Strips query strings (`?...`) and hashes (`#...`), takes the last path segment as the filename
- Decodes percent‑encoding (restores non‑ASCII / Japanese filenames)
- Shows a small confirmation toast after copying
- **Minimal permissions**, no host permissions, no external services

## Install (unpacked / developer mode)

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `src/` folder of this repository

Right‑click any image and choose **"画像ファイル名をコピー"**. After updating the code, click the reload (↻) button on the extension card.

## Permissions

| Permission | Why |
|---|---|
| `contextMenus` | Register the right‑click menu on images |
| `scripting` | Write to the clipboard from the page context (a MV3 service worker cannot write directly) |
| `activeTab` | Temporary access to the current tab, granted only on the menu click |

No broad host permissions (`<all_urls>` etc.) are requested.

## Project layout

```
src/
  manifest.json     Extension definition (MV3)
  background.js     Service worker: menu registration, click handling, clipboard injection
  filename.js       Pure function: URL -> filename (unit-tested)
  icons/            16/48/128 PNG icons
test/
  filename.test.mjs Unit tests for filename.js (node --test)
```

## Test

```bash
node --test test/filename.test.mjs
```

Covers query/hash stripping, percent-decoding, `data:` fallback, and more (14 cases).

## License

MIT — see [LICENSE](LICENSE).
