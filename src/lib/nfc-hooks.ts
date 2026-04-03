import { useState, useCallback } from "react";

export function useNfc() {
  const [reading, setReading] = useState(false);

  const scan = useCallback(async () => {
    if (!("NDEFReader" in window)) return;
    try {
      const reader = new (window as any).NDEFReader();
      await reader.scan();
      setReading(true);
      return reader;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { reading, scan };
}
