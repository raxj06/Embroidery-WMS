export function encodeBase64(str: string) {
  return btoa(str);
}

export function decodeBase64(str: string) {
  return atob(str);
}

export function encodeBase64Url(str: string) {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
