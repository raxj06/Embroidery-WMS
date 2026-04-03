import { useState, useEffect } from "react";

export function useGamepad() {
  const [gamepads, setGamepads] = useState<Gamepad[]>([]);

  useEffect(() => {
    const updateGamepads = () => setGamepads(navigator.getGamepads().filter(Boolean) as Gamepad[]);
    window.addEventListener("gamepadconnected", updateGamepads);
    window.addEventListener("gamepaddisconnected", updateGamepads);
    updateGamepads();
    return () => {
      window.removeEventListener("gamepadconnected", updateGamepads);
      window.removeEventListener("gamepaddisconnected", updateGamepads);
    };
  }, []);

  return gamepads;
}
