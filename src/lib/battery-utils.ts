export async function getBatteryStatus() {
  if (!("getBattery" in navigator)) return null;
  const battery = await (navigator as any).getBattery();
  return {
    level: battery.level,
    charging: battery.charging,
    chargingTime: battery.chargingTime,
    dischargingTime: battery.dischargingTime
  };
}

export async function addBatteryListener(listener: () => void) {
  if (!("getBattery" in navigator)) return null;
  const battery = await (navigator as any).getBattery();
  battery.addEventListener("levelchange", listener);
  battery.addEventListener("chargingchange", listener);
  return battery;
}
