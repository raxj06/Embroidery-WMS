export function isOnline() {
  return navigator.onLine;
}

export function addOnlineListener(listener: () => void) {
  window.addEventListener("online", listener);
}

export function addOfflineListener(listener: () => void) {
  window.addEventListener("offline", listener);
}
