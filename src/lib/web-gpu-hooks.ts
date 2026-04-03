import { useState, useEffect, useCallback } from "react";

export function useWebGpu() {
  const [adapter, setAdapter] = useState<any>(null);
  const [device, setDevice] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      if (!("gpu" in navigator)) return;
      const a = await (navigator as any).gpu.requestAdapter();
      if (a) {
        setAdapter(a);
        setDevice(await a.requestDevice());
      }
    };
    init();
  }, []);

  return { adapter, device };
}
