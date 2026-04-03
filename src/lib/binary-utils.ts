export function stringToUint8Array(str: string) {
  return new TextEncoder().encode(str);
}

export function uint8ArrayToString(arr: Uint8Array) {
  return new TextDecoder().decode(arr);
}

export function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
