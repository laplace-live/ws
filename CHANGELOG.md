# @laplace.live/ws

## 8.2.0

### Minor Changes

- d28c613: Add `@laplace.live/ws/slim`, a browser build without the bundled brotli decoder (about 190 KB smaller), and a `brotliDecompress` option to supply one. Slim connects with protover 2 (zlib) unless `brotliDecompress` is given. Existing entry points behave as before.

## 8.1.1

### Patch Changes

- ed44350: update types for anon rooms

## 8.1.0

### Minor Changes

- ce66cce: Decompress incoming frames synchronously on Node.js and Bun (`brotliDecompressSync` / `inflateSync`) instead of the async threadpool variants. In a 500-room benchmark replaying recorded traffic, this used 20% (Node) to 35% (Bun) less CPU and cut median message latency by 32–60%. The browser build is unchanged.

### Patch Changes

- ebc8cca: Handle unsupport buffer data

## 8.0.5

### Patch Changes

- aa4bdb3: Better DANMU_MSG_MIRROR support

## 8.0.4

### Patch Changes

- c1dd148: Update release process

## 8.0.3

### Patch Changes

- 0b50516: update deps
- 655883e: Add example for SEND_GIFT_V2

## 8.0.2

### Patch Changes

- 485b80e: update deps
- 5593c4e: bump typescript deps

## 8.0.1

### Patch Changes

- 4025582: update deps

## 8.0.0

### Major Changes

- 61931c7: Require an `ArrayBuffer`-backed `Uint8Array` on the binary send surface and bump the TypeScript toolchain to 6.0.

  TypeScript 6.0 tightened assignability for generic typed arrays: a bare `Uint8Array` is `Uint8Array<ArrayBufferLike>` (its buffer may be a `SharedArrayBuffer`), and `WebSocket.send` / our transports only accept an `ArrayBuffer`-backed view. The public binary surface is therefore narrowed from `Uint8Array` to `Uint8Array<ArrayBuffer>`:

  - `Live.send` and the transport `send` callback: `(data: Uint8Array) => void` → `(data: Uint8Array<ArrayBuffer>) => void`
  - `KeepLive.send` / `KeepLiveWS.send`: `(data: Uint8Array)` → `(data: Uint8Array<ArrayBuffer>)`
  - `LiveOptions.authBody`: `Uint8Array | Record<string, unknown>` → `Uint8Array<ArrayBuffer> | Record<string, unknown>`

  This is a type-level breaking change only — runtime behavior is unchanged.

  **Requires TypeScript 5.7+** in consuming projects (when typed arrays became generic; this was already effectively required by the existing `Inflates` types).

  **Migration:** Most consumers are unaffected — passing `authBody` as a plain object and not calling `.send()` directly needs no changes. If you pass a `Uint8Array` `authBody` or call `.send()` with a bare `Uint8Array`, make it `ArrayBuffer`-backed: annotate the value as `Uint8Array<ArrayBuffer>`, or pass a fresh copy via `new Uint8Array(data)`. Data produced by this package's own `encoder()` is already `ArrayBuffer`-backed.

## 7.1.10

### Patch Changes

- dbf89eb: tsdown migration

## 7.1.9

### Patch Changes

- 9fe9f68: reconnection handling

## 7.1.8

### Patch Changes

- 6708a81: avoid wildcard DANMU_MSG matching

## 7.1.7

### Patch Changes

- f2dc255: expose websocket

## 7.1.6

### Patch Changes

- 9d09443: introduce LaplaceEventTarget for typed event handling

## 7.1.5

### Patch Changes

- fae81dd: pako removal
- ff5d33d: pako loads on demand
- ab4c8f8: pako removal
- 27b1c6e: add e2e test

## 7.1.5-beta.2

### Patch Changes

- 27b1c6e: add e2e test

## 7.1.5-beta.1

### Patch Changes

- fae81dd: pako removal

## 7.1.5-beta.0

### Patch Changes

- pako loads on demand

## 7.1.4

### Patch Changes

- 046fff5: fix release process

## 7.1.3

### Patch Changes

- 651a350: bump release
