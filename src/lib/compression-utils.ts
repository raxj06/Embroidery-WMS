export async function compress(text: string) {
  const stream = new Response(text).body?.pipeThrough(new CompressionStream("gzip"));
  if (!stream) return null;
  return await new Response(stream).arrayBuffer();
}

export async function decompress(buffer: ArrayBuffer) {
  const stream = new Response(buffer).body?.pipeThrough(new DecompressionStream("gzip"));
  if (!stream) return null;
  return await new Response(stream).text();
}
