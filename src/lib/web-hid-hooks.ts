import { useState, useEffect, useCallback } from "react";

export function useWebHid() {
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    const updateDevices = async () => {
      if (!("hid" in navigator)) return;
      setDevices(await (navigator as any).hid.getDevices());
    };
    updateDevices();
  }, []);

  const request = useCallback(async (options: any) => {
    if (!("hid" in navigator)) return;
    try {
      const d = await (navigator as any).hid.requestDevice(options);
      setDevices(await (navigator as any).hid.getDevices());
      return d;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { devices, request };
}
