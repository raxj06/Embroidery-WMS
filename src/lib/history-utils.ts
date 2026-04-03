export function pushState(url: string, state: any = {}) {
  window.history.pushState(state, "", url);
}

export function replaceState(url: string, state: any = {}) {
  window.history.replaceState(state, "", url);
}

export function goBack() {
  window.history.back();
}
