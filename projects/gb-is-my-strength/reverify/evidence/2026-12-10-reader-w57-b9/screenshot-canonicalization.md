# W57 screenshot evidence canonicalization

The original Chromium-only W57 run recorded 22 capture labels across 20 scenes. Two files were byte-for-byte identical:

- `screenshots/w57-chromium/desktop-folded.jpg`
- `screenshots/w57-chromium/desktop-1440.jpg`

Both were 70,326 bytes with SHA-256 `dedc7c81fef44375f07507e1e9810846b3600db1fcd8d64efbb7064cbd32f9c4`. The bundle retains the canonical responsive-sweep capture `desktop-1440.jpg` and omits only the redundant `desktop-folded.jpg`, so it contains 21 unique W57 JPEGs. No image was re-encoded or recaptured. The normalized visual-QA JSON records the original 22 labels, the 21 retained files, and this exact mapping.

The temporary Chromium harness copy now skips only the duplicate initial screenshot emission; it keeps the same page and all substantive interaction/visual assertions. The Product harness and Product source were not changed. The original result remains **20 scenes, 0 findings, 0 failures**. This packaging-only deduplication allows the AuditRepo changed-artifact admission check to reject opaque duplicate image blobs without losing unique visual evidence.
