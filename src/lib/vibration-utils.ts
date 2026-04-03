export function vibrate(pattern: number | number[]) {
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

export function stopVibration() {
  if ("vibrate" in navigator) {
    navigator.vibrate(0);
  }
}
