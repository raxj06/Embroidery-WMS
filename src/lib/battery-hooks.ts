import { useState, useEffect } from "react";
import { getBatteryStatus, addBatteryListener } from "./battery-utils";

export function useBatteryStatus() {
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    getBatteryStatus().then(setStatus);
    addBatteryListener(() => getBatteryStatus().then(setStatus));
  }, []);

  return status;
}
