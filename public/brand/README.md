# GIAST logo files

Official logo of GIAST — Global Institute for Advanced Science and Technology, supplied by GIAST on 10 December 2026.
The logo is GIAST's own mark; it is not licensed under the AGPL-3.0 licence that covers the software.

| File | What it is |
|---|---|
| `giast-logo-original.jpg` | The supplied file, byte for byte (200 × 200 JPEG, 5,188 bytes, SHA-256 `8780dd9fd7e8359c84fa7477363bed4a77ab872b0bebb2d26d89d6495e8ee065`). Never edited. |
| `giast-logo.png`, `giast-logo.webp` | The same pixels with the blank white border trimmed to 4 px (176 × 67). Globe mark, "GIAST" wordmark and the full institute name are all kept. Lossless; colours unchanged. |
| `giast-logo@2x.png` | The trimmed logo enlarged 2× (Lanczos) for high-density screens. |
| `giast-mark.png` | The globe mark alone, cut from the supplied pixels (59 × 59), used only for small icons where the wordmark would be unreadable. |
| `icon-192.png`, `icon-512.png`, `../favicon*.png`, `../favicon.ico`, `../apple-touch-icon.png` | The globe mark resized for browser and app icons. |
| `og-image.png` | 1200 × 630 social-sharing image: the trimmed logo (3×) above the words "GIAST CodeLab". |

Nothing was redrawn, recoloured or stretched; every variant keeps the original aspect ratio.

**Limitation:** the supplied file is small (the logo itself is about 168 × 59 pixels inside a 200 × 200 image), so the enlarged copies (2× logo, 512 px icon, social image) look soft. Supplying a high-resolution PNG or SVG of the logo and re-running `python scripts/make-brand-assets.py <file> public` (adjusting the crop for the new file) would make them sharp.
