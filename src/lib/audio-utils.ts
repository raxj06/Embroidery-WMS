export function createAudioContext() {
  return new (window.AudioContext || (window as any).webkitAudioContext)();
}

export async function decodeAudioData(context: AudioContext, buffer: ArrayBuffer) {
  return await context.decodeAudioData(buffer);
}

export function createAudioBufferSource(context: AudioContext, buffer: AudioBuffer) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  return source;
}
