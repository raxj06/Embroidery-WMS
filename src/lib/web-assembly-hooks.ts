import { useState, useCallback } from "react";

export function useWebAssembly() {
  const [instance, setInstance] = useState<WebAssembly.Instance | null>(null);

  const instantiate = useCallback(async (buffer: ArrayBuffer, importObject?: WebAssembly.Imports) => {
    try {
      const { instance } = await WebAssembly.instantiate(buffer, importObject);
      setInstance(instance);
      return instance;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { instance, instantiate };
}
