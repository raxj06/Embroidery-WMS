import { useEffect } from "react";

export function useRaf(callback: FrameRequestCallback) {
  useEffect(() => {
    let id: number;
    const loop = (time: number) => {
      callback(time);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [callback]);
}
