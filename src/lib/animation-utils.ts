export function requestAnimationFrame(callback: FrameRequestCallback) {
  return window.requestAnimationFrame(callback);
}

export function cancelAnimationFrame(id: number) {
  window.cancelAnimationFrame(id);
}
