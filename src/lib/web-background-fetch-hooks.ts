import { useState, useCallback } from "react";

export function useWebBackgroundFetch() {
  const [fetching, setFetching] = useState(false);

  const fetch = useCallback(async (id: string, requests: string[], options?: any) => {
    const registration = await navigator.serviceWorker.ready;
    if ("backgroundFetch" in registration) {
      setFetching(true);
      const bgFetch = await (registration as any).backgroundFetch.fetch(id, requests, options);
      setFetching(false);
      return bgFetch;
    }
  }, []);

  return { fetching, fetch };
}
