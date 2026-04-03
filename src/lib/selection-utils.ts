export function clearSelection() {
  window.getSelection()?.removeAllRanges();
}

export function selectElement(id: string) {
  const element = document.getElementById(id);
  if (element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }
}
