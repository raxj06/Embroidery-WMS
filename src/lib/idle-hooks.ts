import { useState, useEffect } from "react";

export function useIdle(timeout: number = 30000) {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let timer: any;
    const handleActivity = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), timeout);
    };
    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("mousedown", handleActivity);
    window.addEventListener("touchstart", handleActivity);
    handleActivity();
    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("mousedown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      clearTimeout(timer);
    };
  }, [timeout]);

  return idle;
}
