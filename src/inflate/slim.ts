import { inflateAsync } from './web.ts'

const brotliDecompressAsync = (): never => {
  throw new Error(
    '@laplace.live/ws/slim bundles no brotli decoder: pass `brotliDecompress`, or connect with protover 2'
  )
}

export const inflates = { inflateAsync, brotliDecompressAsync }
