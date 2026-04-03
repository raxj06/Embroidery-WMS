import { useState, useEffect, useCallback } from "react";

export function useWebSerial() {
  const [port, setPort] = useState<any>(null);

  useEffect(() => {
    const updatePorts = async () => {
      if (!("serial" in navigator)) return;
      const ports = await (navigator as any).serial.getPorts();
      if (ports.length > 0) setPort(ports[0]);
    };
    updatePorts();
  }, []);

  const request = useCallback(async (options?: any) => {
    if (!("serial" in navigator)) return;
    try {
      const p = await (navigator as any).serial.requestPort(options);
      setPort(p);
      return p;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { port, request };
}
