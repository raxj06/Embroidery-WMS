import { useState, useCallback } from "react";

export function useWebLocks() {
  const [locked, setLocked] = useState(false);

  const request = useCallback(async (name: string, callback: () => Promise<void>) => {
    if (!("locks" in navigator)) return;
    try {
      await navigator.locks.request(name, async () => {
        setLocked(true);
        await callback();
        setLocked(false);
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { locked, request };
}
