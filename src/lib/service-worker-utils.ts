export async function registerServiceWorker(url: string) {
  if ("serviceWorker" in navigator) {
    return await navigator.serviceWorker.register(url);
  }
  return null;
}

export async function getServiceWorkerRegistration() {
  if ("serviceWorker" in navigator) {
    return await navigator.serviceWorker.ready;
  }
  return null;
}
