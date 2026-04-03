// @ts-nocheck
import { useState, useCallback } from "react";

export function useBluetooth() {
  const [device, setDevice] = useState<BluetoothDevice | null>(null);

  const request = useCallback(async (options: RequestDeviceOptions) => {
    if (!("bluetooth" in navigator)) return;
    try {
      const bluetoothDevice = await navigator.bluetooth.requestDevice(options);
      setDevice(bluetoothDevice);
      return bluetoothDevice;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { device, request };
}
