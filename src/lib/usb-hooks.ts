// @ts-nocheck
import { useState, useEffect, useCallback } from "react";

export function useUsb() {
  const [devices, setDevices] = useState<USBDevice[]>([]);

  useEffect(() => {
    const updateDevices = async () => setDevices(await navigator.usb.getDevices());
    navigator.usb.addEventListener("connect", updateDevices);
    navigator.usb.addEventListener("disconnect", updateDevices);
    updateDevices();
    return () => {
      navigator.usb.removeEventListener("connect", updateDevices);
      navigator.usb.removeEventListener("disconnect", updateDevices);
    };
  }, []);

  const request = useCallback(async (options: USBDeviceRequestOptions) => {
    try {
      const device = await navigator.usb.requestDevice(options);
      setDevices(await navigator.usb.getDevices());
      return device;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { devices, request };
}
