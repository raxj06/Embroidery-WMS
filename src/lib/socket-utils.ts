export function createWebSocket(url: string) {
  return new WebSocket(url);
}

export function closeWebSocket(socket: WebSocket) {
  socket.close();
}
