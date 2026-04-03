import { useState, useEffect, useCallback } from "react";

export function useWebPeriodicSync() {
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    const updateTags = async () => {
      const registration = await navigator.serviceWorker.ready;
      if ("periodicSync" in registration) {
        setTags(await (registration as any).periodicSync.getTags());
      }
    };
    updateTags();
  }, []);

  const register = useCallback(async (tag: string, options: any) => {
    const registration = await navigator.serviceWorker.ready;
    if ("periodicSync" in registration) {
      await (registration as any).periodicSync.register(tag, options);
      setTags(await (registration as any).periodicSync.getTags());
    }
  }, []);

  return { tags, register };
}
