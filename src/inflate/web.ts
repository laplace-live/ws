/** zlib inflate via the native `DecompressionStream`. */
export const inflateAsync = async (d: Uint8Array<ArrayBuffer>) => {
  const ds = new DecompressionStream('deflate')
  const writer = ds.writable.getWriter()
  // Errors surface through the readable side below; swallow the writer's copies
  writer.write(d).catch(() => {})
  writer.close().catch(() => {})
  return new Uint8Array(await new Response(ds.readable).arrayBuffer())
}
