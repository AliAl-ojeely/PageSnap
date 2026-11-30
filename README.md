<div align="center">
  <img src="icons/icon128.png" width="88" alt="Application icon" />

<h1>PageSnap · v0.1.5</h1>

**Capture a page. Make it yours. Save it locally.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-64748b?style=flat-square) ![Version](https://img.shields.io/badge/Version-0.1.5-7c3aed?style=flat-square) ![Local first](https://img.shields.io/badge/Local-first-334155?style=flat-square)

[Releases](https://github.com/AliAl-ojeely/PageSnap/releases/latest) · [Privacy](PRIVACY.md) · [Changes](CHANGELOG.md) · [Tests](docs/TEST_REPORT.md)

</div>

A bilingual browser extension for capturing, editing and exporting web screenshots locally. Capture the visible area or the full page, then edit and save the result in PNG, JPG, WebP or PDF.

إضافة ثنائية اللغة لالتقاط صور صفحات الويب وتحريرها وحفظها محليًا. التقط الجزء الظاهر أو الصفحة كاملة، ثم عدّل الصورة واحفظها بالصيغة المناسبة.

## AI-generated development

**This extension was built entirely with AI (100% AI-generated implementation), using ChatGPT Plus.** I supplied the original idea, requirements, prompts, design direction, feedback, hands-on testing, and release management. I did not hand-code the extension. The purpose was to turn a simple idea into a practical tool through prompt-driven development.

## الشفافية في التطوير

**تم بناء هذه الإضافة بالكامل (100%) بواسطة الذكاء الاصطناعي باستخدام ChatGPT Plus.** الفكرة وتحديد المتطلبات وتوجيه الـPrompts واختيار التصميم واختبار الإضافة ونشرها هي مسؤوليتي بصفتي صاحب المشروع. لم أكتب الكود يدويًا؛ كان الهدف بناء أداة بسيطة وعملية من خلال التطوير الموجّه بالأوامر.

## Features

- Capture the visible tab at native screenshot pixel resolution.
- Full-page scroll-and-stitch capture of a stable, scrollable document, with progress, cancellation and original scroll restoration.
- Two capture actions only. Use Crop in the editor to select a region after either capture.
- Crop, resize, rotate, freehand drawing, rectangles, arrows, text, pixelation, undo and redo.
- Save PNG, JPEG, WebP or image-based PDF. Quality control for lossy formats; long PDF images are split into pages. Copy PNG to the clipboard when supported.
- Arabic RTL and English LTR, with the language saved locally.
- No server, account, analytics, remote libraries or uploads.

## Screenshots

<p align="center">
  <img src="docs/screenshots/popup-en.png" width="300" alt="English popup" />
  <img src="docs/screenshots/popup-ar.png" width="300" alt="Arabic popup" />
</p>

![PageSnap editor](docs/screenshots/editor-en.png)

<sub>Actual Chromium rendering of the local UI with simulated extension APIs and capture storage. The screenshot shown is an original test fixture, not a live website capture by the installed extension.</sub>

## Releases

Version **0.1.5** is available on GitHub. Download the named installation ZIP from [Latest release](https://github.com/AliAl-ojeely/PageSnap/releases/latest), not the automatic source-code archives.

[Download installation ZIP](https://github.com/AliAl-ojeely/PageSnap/releases/download/v0.1.5/PageSnap-v0.1.5.zip) · [Illustrated installation guide](docs/install/README.md)

No Git, Python or Node.js is required to install or use the packaged extension.

## Load locally

[Illustrated installation guide | دليل التثبيت المصوّر](docs/install/README.md)

1. Download the named installation ZIP from [Releases](https://github.com/AliAl-ojeely/PageSnap/releases), not the automatic source-code archive.
2. Extract to a permanent directory containing `manifest.json` directly.
3. Open `chrome://extensions`, `brave://extensions` or `edge://extensions`.
4. Turn on Developer mode, choose **Load unpacked**, and select that directory. Pin PageSnap to the toolbar.
5. Open a normal web page and click PageSnap. Keep the source tab active during capture.

No Python, Node.js or Git is required to use the extension. For updates, replace the runtime files in the same directory and click Reload in the browser's extensions page. Do not delete the directory. The extension is not on the Chrome Web Store yet.

## الاستخدام بالعربية

- **الجزء الظاهر:** حفظ الجزء الحالي من الصفحة بدقة الالتقاط الأصلية.
- **الصفحة كاملة:** تجميع لقطات المستند القابل للتمرير. اترك التبويب مفتوحًا حتى انتهاء العملية.
- **القص:** بعد الالتقاط بأي من الزرين، استخدم أداة القص في المحرر وحدد المنطقة ثم اضغط تطبيق.
- عدّل الصورة باستخدام الأدوات في المحرر ثم اختر PNG أو JPG أو WebP أو PDF واضغط حفظ. التصدير محلي بالكامل.
- استخدم زر اللغة للتبديل بين العربية والإنجليزية. حدد مجلدًا ثابتًا عند تثبيت الإضافة من صفحة إضافات المتصفح، ثم اضغط Reload عند التحديث.

## Limits and privacy

This release simplifies the capture menu. It is not a claim of universal site compatibility. Full-page capture is limited to 48 million pixels, 30,000 pixels on either side and 100 tiles; oversized or changing pages stop rather than silently truncate. Fixed/sticky headers may repeat; nested scrollers, horizontal RTL overflow, lazy-loading/infinite feeds, browser-protected pages and some dynamic layouts are not fully supported. Visible area is the fallback. Resolution depends on the actual screen/viewport and device scale, not invented upscaling. Resizing may change quality. JPG, WebP and PDF are lossy; PDF is raster, not selectable page text. Pixelation is not a secure redaction mechanism; crop or avoid capturing confidential content. Original captures are retained locally for recovery, and expired items are removed on later capture/editor access. Delete capture removes the stored original. Editing history exists in memory only; save edits before refreshing or closing the editor. See [PRIVACY.md](PRIVACY.md).

## Tests

`node --test` (Node 20+) runs the automated tests without npm dependencies. `python scripts/package_release.py` creates the runtime ZIP and SHA-256 in `dist/`. The optional `tests/browser_smoke.py` exercises the actual UI/Canvas/export code in Chromium using mocked extension APIs and capture storage; it requires Playwright and Pillow. See [verification](docs/TEST_REPORT.md) and [manual acceptance](docs/ACCEPTANCE.md). The owner reported the earlier capture and editor functions working locally, installed the two-button v0.1.5 and its wider popup refinement, and confirmed acceptance of the updated design. All 39 Node tests passed on the owner's Windows device. The full native-browser acceptance matrix has not been recorded item by item; wider website compatibility remains unverified.
