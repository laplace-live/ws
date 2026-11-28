---
"@laplace.live/ws": minor
---

Add `@laplace.live/ws/slim`, a browser build without the bundled brotli decoder (about 190 KB smaller), and a `brotliDecompress` option to supply one. Slim connects with protover 2 (zlib) unless `brotliDecompress` is given. Existing entry points behave as before.
