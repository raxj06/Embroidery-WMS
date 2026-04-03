import { useState, useEffect, useCallback } from "react";

export function useFullscreen(id: string) {
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    const handleFullscreenChange = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const enter = useCallback(async () => {
    const element = document.getElementById(id);
    if (element) await element.requestFullscreen();
  }, [id]);

  const exit = useCallback(async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
  }, []);

  return { fullscreen, enter, exit };
}
