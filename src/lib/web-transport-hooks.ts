import { useState, useCallback } from "react";

export function useWebTransport() {
  const [transport, setTransport] = useState<any>(null);

  const connect = useCallback(async (url: string) => {
    if (!("WebTransport" in window)) return;
    try {
      const wt = new (window as any).WebTransport(url);
      await wt.ready;
      setTransport(wt);
      return wt;
    } catch (err) {
      console.error(err);
    }
  }, []);

  const close = useCallback(async () => {
    if (transport) {
      await transport.close();
      setTransport(null);
    }
  }, [transport]);

  return { transport, connect, close };
}
