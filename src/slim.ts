import { inflates } from './inflate/slim.ts'
import { KeepLive } from './keep-live.ts'
import { LiveWSBase, type WSOptions } from './ws.ts'

export type { LiveEventMap } from './events.ts'
export type { LiveOptions } from './live.ts'
export type { WSOptions } from './ws.ts'

export { LaplaceEventTarget, LaplaceRawEvent } from './events.ts'

/**
 * Default to protover 2 (zlib, decoded natively) unless a brotli decoder is
 * supplied, so a bare `new LiveWS(roomid)` never asks for frames it can't decode.
 */
const withProtover = (opts: WSOptions = {}): WSOptions => ({
  ...opts,
  protover: opts.protover ?? (opts.brotliDecompress ? 3 : 2),
})

/**
 * Browser WebSocket client without the bundled brotli decoder (~190 KB smaller
 * than `@laplace.live/ws/browser`). Defaults to protover 2 (zlib, via the native
 * `DecompressionStream`); with `brotliDecompress` it defaults to protover 3.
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
    super(inflates, roomid, withProtover(opts))
  }
}

/** Auto-reconnecting {@link LiveWS} without the bundled brotli decoder. */
export class KeepLiveWS extends KeepLive<LiveWSBase> {
  constructor(roomid: number, opts?: WSOptions) {
    super(() => new LiveWSBase(inflates, roomid, withProtover(opts)))
  }
}
