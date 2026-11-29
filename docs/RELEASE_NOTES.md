## PageSnap v0.1.5

Capture and edit web screenshots locally. This first GitHub release includes the two-action capture menu and the refined, wider warm-brown popup, with a dedicated language button and rounded cards. Crop remains available in the editor after either capture mode.

أول إصدار على GitHub يتضمن خيارَي الالتقاط فقط، والنافذة البنية الموسّعة مع زر لغة واضح وحواف مستديرة، مع المحافظة على القص وأدوات التحرير.

### Features | المميزات

- Visible area and full-page scroll-and-stitch capture.
- Crop, resize, rotation, drawing, arrows, rectangles, text, pixelation, undo and redo.
- Local PNG, JPG, WebP and image-based PDF export, including paginated long screenshots.
- Arabic RTL / English LTR, minimal permissions and no remote uploads.
- 39/39 Node tests passed on Windows; the earlier functions and the updated popup design were accepted by the owner. 45/45 Chromium UI tests used simulated extension APIs. Wider site compatibility is not claimed.

**100% AI-generated using ChatGPT Plus.** The owner provided the idea, prompts, direction, feedback, local testing and release decisions. No claim of hand-written code.

**تم تطوير الإضافة بالكامل بواسطة الذكاء الاصطناعي باستخدام ChatGPT Plus**؛ دور صاحب المشروع هو الفكرة والتوجيه والمراجعة والاختبار والنشر.

### Download | التحميل

[PageSnap-v0.1.5.zip](https://github.com/AliAl-ojeely/PageSnap/releases/download/v0.1.5/PageSnap-v0.1.5.zip) — installable ZIP / حزمة التثبيت

[SHA-256 checksum](https://github.com/AliAl-ojeely/PageSnap/releases/download/v0.1.5/PageSnap-v0.1.5.zip.sha256)

## Installation | طريقة التثبيت

No Git, Python, Node.js or Chrome Web Store account is required for this manual installation.
لا تحتاج إلى أدوات برمجية أو حساب مطوّر لتثبيت الإضافة يدويًا.

| Step | Illustrated preview |
| :--- | :---: |
| **01 — Download**<br>Download [`PageSnap-v0.1.5.zip`](https://github.com/AliAl-ojeely/PageSnap/releases/download/v0.1.5/PageSnap-v0.1.5.zip) from Assets, not the automatic Source code archives.<br><br>حمّل حزمة التثبيت من قسم Assets، وليس أرشيف Source code. | <img src="https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/docs/install/01-download.png?raw=true" width="380" alt="01 — Download" /> |
| **02 — Extract**<br>Extract the ZIP into a permanent folder with `manifest.json` directly inside it. Keep that folder.<br><br>فك الضغط في مجلد ثابت يحتوي مباشرة على manifest.json، واحتفظ به. | <img src="https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/docs/install/02-extract.png?raw=true" width="380" alt="02 — Extract" /> |
| **03 — Install**<br>Open `chrome://extensions`, `brave://extensions` or `edge://extensions`. Enable Developer mode, select **Load unpacked**, and choose the extracted folder.<br><br>افتح صفحة الإضافات، وفعّل وضع المطوّر، ثم اختر Load unpacked وحدد المجلد. | <img src="https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/docs/install/03-install.png?raw=true" width="380" alt="03 — Install" /> |
| **04 — Pin & capture**<br>Open the Extensions menu and pin PageSnap. Open a normal website, click the icon, and choose Visible area or Full page.<br><br>ثبّت أيقونة PageSnap، وافتح موقعًا عاديًا، واختر الجزء الظاهر أو الصفحة كاملة. | <img src="https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/docs/install/04-pin.png?raw=true" width="380" alt="04 — Pin & capture" /> |

> The four illustrations are simplified diagrams, not screenshots of the actual GitHub or browser UI. Menus can vary by browser.
> الصور رسومات توضيحية مبسطة؛ قد تختلف القوائم الفعلية حسب المتصفح.

### Updating | التحديث

Back up the existing folder, close open PageSnap editor tabs, extract the new installation ZIP into the **same folder**, then click Reload on the extension card. Keep the same folder path. Save any unsaved edits first.

احفظ تعديلاتك قبل التحديث، وخذ نسخة احتياطية من المجلد، واستبدل الملفات في المسار نفسه، ثم اضغط Reload.

[All releases](https://github.com/AliAl-ojeely/PageSnap/releases)

### Known limitations | حدود الإصدار

Full-page capture has size and tile limits, and fixed/sticky elements or dynamic pages may affect stitching. Protected browser pages are not supported in every capture mode. PDF export is raster-based and pixelation is not secure redaction. See [README](https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/README.md), [Privacy](https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/PRIVACY.md), and [test report](https://github.com/AliAl-ojeely/PageSnap/blob/v0.1.5/docs/TEST_REPORT.md).
