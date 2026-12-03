# Browser verification

The reference was inspected in Chromium through the machine's shared browser. Its category pages list 546 distinct tool URLs. The inventory is in [reference-catalog.json](reference-catalog.json). The original JSON formatter, image converter, and PDF merger were exercised with synthetic files before implementation.

## Coverage

| Tools | Browser check |
| --- | --- |
| 154 visual engines | Image, media, social-image, design, EXIF, and batch outputs. Browser-generated streams exercised camera, microphone, and screen encoders. |
| 61 PDF engines | Local PDF, image, DOCX and PPTX fixtures. Checked output page counts, dimensions, AES password changes, attachment bytes, and rasterized redaction. |
| 101 utilities and business tools | 95 callable engines and six interactive panels. Includes a generated QR PNG scanned back in the browser, barcode PNG/SVG, invoice PDF, and timer controls. |
| 20 design engines | Default inputs plus contrast and unit-conversion assertions. Opened generated SVG previews in Chromium. |
| 207 data, text, developer, file and security engines | Default inputs and targeted fixtures. Checked ZIP extraction, encryption/decryption, HMAC verification, text transforms and code generation. |
| 3 additional original workspaces | JSON Formatter, JSON Studio and Keyboard Tester; interactive workspaces also exercised for CSV and PDF. |

## Representative end-to-end checks

- Convert a 480×320 transparent PNG to AVIF and reopen the result. The public deployment loads the browser encoder WASM and downloads a 3,433-byte image on the tested Chromium build.
- Merge a three-page PDF and a one-page PDF. Compress the three-page file losslessly from 1,555 to 1,262 bytes. Open the PDF viewer, navigate, rotate, and search the original. Reorder its pages visually and verify the downloaded PDF.
- Open valid JSON, beautify it, view the inferred schema and export. Open the malformed fixture and verify that the error is visible and export is disabled.
- Open a CSV that contains commas inside quotes, an embedded newline, Unicode, a numeric zero, and an empty cell. Verify the table, profile, chart, and JSON export.

[Fixtures and expected values](fixtures/README.md) are synthetic. This was a browser smoke and core-workflow check. Physical camera and microphone permissions, the OS screen picker, cross-browser codec support and full option-by-option parity remain unverified.
