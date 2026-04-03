import { useState, useCallback } from "react";

export function useWebAppBadging() {
  const [badge, setBadge] = useState<number | null>(null);

  const set = useCallback(async (value: number) => {
    if ("setAppBadge" in navigator) {
      await (navigator as any).setAppBadge(value);
      setBadge(value);
    }
  }, []);

  const clear = useCallback(async () => {
    if ("clearAppBadge" in navigator) {
      await (navigator as any).clearAppBadge();
      setBadge(null);
    }
  }, []);

  return { badge, set, clear };
}
