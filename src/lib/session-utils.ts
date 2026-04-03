export function setSessionItem(key: string, value: any) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

export function getSessionItem(key: string) {
  const value = sessionStorage.getItem(key);
  return value ? JSON.parse(value) : null;
}

export function removeSessionItem(key: string) {
  sessionStorage.removeItem(key);
}
