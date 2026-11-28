import { BrotliDecode } from './brotli.ts'
import { inflateAsync } from './web.ts'

const brotliDecompressAsync = (d: Uint8Array) => Uint8Array.from(BrotliDecode(Int8Array.from(d)))

export const inflates = { inflateAsync, brotliDecompressAsync }
