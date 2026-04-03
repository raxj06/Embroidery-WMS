import { useState, useEffect, useCallback } from "react";

export function useWakeLock() {
  const [lock, setLock] = useState<any>(null);

  const request = useCallback(async () => {
    if (!("wakeLock" in navigator)) return;
    try {
      const wakeLock = await (navigator as any).wakeLock.request("screen");
      setLock(wakeLock);
      return wakeLock;
    } catch (err) {
      console.error(err);
    }
  }, []);

  const release = useCallback(async () => {
    if (lock) {
      await lock.release();
      setLock(null);
    }
  }, [lock]);

  return { lock, request, release };
}
