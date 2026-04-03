export function getCanvasContext(canvas: HTMLCanvasElement) {
  return canvas.getContext("2d");
}

export function clearCanvas(canvas: HTMLCanvasElement) {
  const ctx = getCanvasContext(canvas);
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

export function resizeCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
}
