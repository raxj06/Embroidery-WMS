export function getScrollPosition() {
  return {
    x: window.scrollX,
    y: window.scrollY
  };
}

export function isAtBottom() {
  return window.innerHeight + window.scrollY >= document.body.offsetHeight;
}

export function isAtTop() {
  return window.scrollY === 0;
}
