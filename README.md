# @laplace.live/ws

LAPLACE Live! flavored bilibili live WebSocket/TCP API.

A modern, web-standard rewrite of [bilibili-live-ws](https://github.com/simon300000/bilibili-live-ws). It provides the same core classes (`LiveWS`, `LiveTCP`, `KeepLiveWS`, `KeepLiveTCP`) but uses a different event API and drops all Node.js polyfills:

- Pure ESM
- Web-standard `EventTarget`/`Event` instead of Node.js `EventEmitter` — use `addEventListener` / `removeEventListener` instead of `.on()` / `.once()`
- Native `WebSocket` API directly — no `isomorphic-ws` or `ws` dependencies
- Typed `addEventListener` via `LiveEventMap` with `@laplace.live/internal` types
- Conditional `exports` field with `./server`, `./client`, `./browser`, `./slim` sub-path exports

## Install

```bash
bun add @laplace.live/ws
```

## Requirements

TypeScript **5.7 or newer**. The binary surface uses the generic typed-array
types (`Uint8Array<ArrayBuffer>`) introduced in TS 5.7, so older compilers will
report `Uint8Array is not generic`.

## Usage

Known Bilibili events are auto-typed via `LiveEventMap` — no manual generics
or casting needed:

```typescript
import { LiveWS } from "@laplace.live/ws";

const live = new LiveWS(25034104, { key: "...", address: "wss://..." });

// Built-in events are typed automatically
live.addEventListener("open", () => console.log("Connection established"));
live.addEventListener("live", () => console.log("Room entered"));
live.addEventListener("heartbeat", ({ data }) => console.log("Online:", data));

// Known Bilibili commands are typed from @laplace.live/internal
live.addEventListener("DANMU_MSG", ({ data }) => console.log(data.msg_id));
live.addEventListener("SUPER_CHAT_MESSAGE", ({ data }) =>
  console.log(data.message),
);

live.addEventListener("SEND_GIFT", ({ data }) => console.log(data.giftName));

// A blind-box batch bundles several gifts into one SEND_GIFT_V2, so loop every item
// Note: You need to define `parseSendGiftV2` yourself:
live.addEventListener("SEND_GIFT_V2", ({ data }) => {
  for (const gift of parseSendGiftV2(data)) {
    console.log(gift.giftName);
  }
});

// Dynamic/unknown events use a generic fallback
live.addEventListener<{ custom: string }>("NEW_CMD", ({ data }) =>
  console.log(data.custom),
);
```

### Browser

```typescript
import { LiveWS, KeepLiveWS } from "@laplace.live/ws/client";

const live = new LiveWS(25034104, { key: "...", address: "wss://..." });
live.addEventListener("DANMU_MSG", ({ data }) => console.log(data.msg_id));
```

### Auto-reconnecting

```typescript
import { KeepLiveWS } from "@laplace.live/ws";

const keep = new KeepLiveWS(25034104, { key: "...", address: "wss://..." });
keep.addEventListener("heartbeat", ({ data }) => console.log("Online:", data));
keep.addEventListener("DANMU_MSG", ({ data }) => console.log(data.msg_id));
```

### Slim browser build

`@laplace.live/ws/slim` is the browser build without the bundled brotli
decoder (about 190 KB smaller). It defaults to protover 2 (zlib), decoded
through the native `DecompressionStream`; passing a `brotliDecompress` function
switches the default to protover 3 (brotli). On bilibili live pages the player
exposes one:

```typescript
import { LiveWS } from "@laplace.live/ws/slim";

const live = new LiveWS(25034104, {
  key: "...",
  address: "wss://...",
  // The player's decoder returns an Int8Array
  brotliDecompress: (data) => new Uint8Array(window.BrotliDecode(data).buffer),
});
```

### TCP (Node.js / Bun only)

```typescript
import { LiveTCP } from "@laplace.live/ws/server";

const live = new LiveTCP(25034104, { key: "..." });
live.addEventListener("heartbeat", ({ data }) => console.log("Online:", data));
```

## Migrating from bilibili-live-ws

### Event listeners

Replace `.on()` / `.once()` with `addEventListener()` / `removeEventListener()`.
Event data is accessed via the event object's `.data` property instead of direct
callback arguments:

```diff
- live.on('heartbeat', (online) => console.log(online));
+ live.addEventListener('heartbeat', ({ data: online }) => console.log(online));

- live.on('DANMU_MSG', (data) => console.log(data));
+ live.addEventListener('DANMU_MSG', ({ data }) => console.log(data));

- live.once('live', () => console.log('entered'));
+ live.addEventListener('live', () => console.log('entered'), { once: true });
```

### Catch-all event

The `relayEvent` symbol is replaced by an `event` meta-event:

```diff
- const { relayEvent } = require('bilibili-live-ws');
- live.on(relayEvent, (name, data) => ...);
+ live.addEventListener('event', ({ data }) => ...);
```

### Buffer → Uint8Array

Raw data uses `Uint8Array` instead of `Buffer`. If you pass a custom
`authBody` as binary, use an `ArrayBuffer`-backed `Uint8Array<ArrayBuffer>`:

```diff
- live = new LiveWS(roomid, { authBody: Buffer.from(...) });
+ live = new LiveWS(roomid, { authBody: new Uint8Array(...) });
```

`new Uint8Array(...)` already allocates an `ArrayBuffer`-backed view. If you
hold a value typed as a bare `Uint8Array` (i.e. `Uint8Array<ArrayBufferLike>`,
whose buffer could be a `SharedArrayBuffer`), narrow it to
`Uint8Array<ArrayBuffer>` or copy it with `new Uint8Array(data)` before passing
it to `authBody` or `send`.

## License

Apache-2.0 ([LICENSE](LICENSE)). Third-party notices: [NOTICE](NOTICE).
