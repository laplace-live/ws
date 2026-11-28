/**
 * The slim build against a local WebSocket server: zlib frames decode through
 * the native `DecompressionStream`, brotli frames through an injected decoder.
 */

import { afterAll, describe, expect, test } from 'bun:test'
import { brotliDecompressSync } from 'node:zlib'

import { LiveWS } from '../src/slim.ts'
import { BROTLI_DANMU_MSG_HEX, ZLIB_DANMU_MSG_HEX } from './const.ts'
import { TEST_ROOM } from './utils.ts'

/** Captured DANMU_MSG frames, picked by the path the client connects to. */
const FRAMES: Record<string, string> = { '/v2': ZLIB_DANMU_MSG_HEX, '/v3': BROTLI_DANMU_MSG_HEX }

const server = Bun.serve<string>({
  port: 0,
  fetch: (req, srv) =>
    srv.upgrade(req, { data: new URL(req.url).pathname })
      ? undefined
      : new Response('upgrade required', { status: 426 }),
  websocket: {
    // Answer the client's join with the frame for its path
    message: ws => {
      ws.send(Buffer.from(FRAMES[ws.data], 'hex'))
    },
  },
})

afterAll(() => {
  server.stop(true)
})

const firstDanmaku = (live: LiveWS) =>
  new Promise<string>(resolve => live.addEventListener('DANMU_MSG', e => resolve(e.data.info[1])))

describe('slim LiveWS', () => {
  test('decodes brotli frames with an injected decoder', async () => {
    const live = new LiveWS(TEST_ROOM, {
      address: `ws://localhost:${server.port}/v3`,
      brotliDecompress: b => brotliDecompressSync(b),
    })
    expect(await firstDanmaku(live)).toBe('test v3')
    live.close()
  })

  test('decodes zlib frames natively without a brotli decoder', async () => {
    const live = new LiveWS(TEST_ROOM, { address: `ws://localhost:${server.port}/v2`, protover: 2 })
    expect(await firstDanmaku(live)).toBe('test v2')
    live.close()
  })
})
