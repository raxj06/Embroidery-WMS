export function focusElement(id: string) {
  const element = document.getElementById(id);
  if (element) element.focus();
}

export function blurElement(id: string) {
  const element = document.getElementById(id);
  if (element) element.blur();
}
