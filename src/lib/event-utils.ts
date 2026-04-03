export function addEventListener(target: EventTarget, type: string, listener: EventListener) {
  target.addEventListener(type, listener);
}

export function removeEventListener(target: EventTarget, type: string, listener: EventListener) {
  target.removeEventListener(type, listener);
}
