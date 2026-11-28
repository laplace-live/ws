import { inflates } from './inflate/slim.ts'
import { KeepLive } from './keep-live.ts'
import { LiveWSBase, type WSOptions } from './ws.ts'

export type { LiveEventMap } from './events.ts'
export type { LiveOptions } from './live.ts'
export type { WSOptions } from './ws.ts'

export { LaplaceEventTarget, LaplaceRawEvent } from './events.ts'

/**
 * Browser WebSocket client without the bundled brotli decoder (~190 KB smaller
 * than `@laplace.live/ws/browser`). Protover 3 frames need `brotliDecompress`;
 * protover 2 (zlib) uses the native `DecompressionStream`.
 *
 * @example
 * ```ts
 * import { LiveWS } from '@laplace.live/ws/slim'
 *
 * // On a bilibili live page, reuse the player's brotli decoder
 * const live = new LiveWS(12345, { key: '...', brotliDecompress: b => new Uint8Array(window.BrotliDecode(b).buffer) })
 * ```
 */
export class LiveWS extends LiveWSBase {
  constructor(roomid: number, opts?: WSOptions) {
    super(inflates, roomid, opts)
  }
}

/** Auto-reconnecting {@link LiveWS} without the bundled brotli decoder. */
export class KeepLiveWS extends KeepLive<LiveWSBase> {
  constructor(roomid: number, opts?: WSOptions) {
    super(() => new LiveWSBase(inflates, roomid, opts))
  }
}
