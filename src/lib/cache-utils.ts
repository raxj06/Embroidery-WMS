export async function openCache(name: string) {
  return await caches.open(name);
}

export async function deleteCache(name: string) {
  return await caches.delete(name);
}

export async function hasCache(name: string) {
  return await caches.has(name);
}
