import { useState, useEffect, useCallback } from "react";

export function useWebXr() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!("xr" in navigator)) return;
    (navigator as any).xr.isSessionSupported("immersive-vr").then(setSupported);
  }, []);

  const request = useCallback(async (mode: string) => {
    if (!("xr" in navigator)) return;
    try {
      return await (navigator as any).xr.requestSession(mode);
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { supported, request };
}
