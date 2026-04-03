export function createWorker(script: string) {
  const blob = new Blob([script], { type: "application/javascript" });
  return new Worker(URL.createObjectURL(blob));
}

export function terminateWorker(worker: Worker) {
  worker.terminate();
}
