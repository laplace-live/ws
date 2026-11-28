/** zlib inflate via the native `DecompressionStream`. */
export const inflateAsync = async (d: Uint8Array<ArrayBuffer>) => {
  const ds = new DecompressionStream('deflate')
  const writer = ds.writable.getWriter()
  writer.write(d)
  writer.close()
  return new Uint8Array(await new Response(ds.readable).arrayBuffer())
}
