export function addResizeListener(listener: () => void) {
  window.addEventListener("resize", listener);
}

export function removeResizeListener(listener: () => void) {
  window.removeEventListener("resize", listener);
}
