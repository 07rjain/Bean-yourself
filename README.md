# JellyKit Community

An independent, open-source recreation of the browser-local Jellykit toolbox. The reference catalog covers 546 tool URLs across images, PDFs, data, developer tools, text, design, files, utilities, business, social, security and media.

## Run locally

Requires Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Drop or choose a file from the dashboard, or search for a tool with **Ctrl/⌘ K**. **Ctrl/⌘ O** opens the local file picker. Recent filenames, favorites and appearance settings live in browser storage.

```sh
npm run build
npm run preview
```

The build produces a static site in `dist/`. Vercel can deploy it using the included configuration. Tool and category pages are generated as static directories, so they open directly on static hosts. Set `JELLYKIT_ASSET_BASE` to a slash-delimited base path when deploying to a subdirectory. The GitHub Pages workflow does this automatically. Camera, microphone, screen capture, clipboard and cryptography features may require HTTPS or localhost.

## How processing works

- Image and video tools use Canvas, native codecs, WebAssembly and browser media APIs. Audio tools use Web Audio. PDF tools use PDF.js, pdf-lib and qpdf WebAssembly. Web Crypto performs encryption, hashing and key generation.
- The host serves the app and its assets. Files are read in the browser and generated files are downloaded using local blob URLs. Hardware acceleration depends on the browser and device. HTTP Client is opt-in and sends requests to a URL you enter.
- Some tools use shared input and result panels. Specialized layouts, option ranges, codecs and export formats can differ from the reference. Office-to-PDF conversion preserves common content but complex layouts may be simplified. Hardware recording depends on the platform and permissions.

## Test inputs

[QA fixtures](qa/fixtures/README.md) include generated PNG, JPEG, PDF, JSON, CSV, audio and video files with expected results. See the [browser verification record](qa/README.md) for what was exercised.

## Attribution and license

The original [Jellykit](https://jellykit.site/) by Abhinav Jha is the reference for the tool inventory and workflows. This project has an independent implementation and is unaffiliated with that site. The MIT license applies to this implementation. The reference route names and catalog descriptions are identified separately in `qa/reference-catalog.json`. Dependencies retain their own licenses.
