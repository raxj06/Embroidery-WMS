import { useState, useEffect } from "react";
import { getScreenWidth, getScreenHeight } from "./screen-utils";

export function useWindowSize() {
  const [size, setSize] = useState({ width: getScreenWidth(), height: getScreenHeight() });

  useEffect(() => {
    const handleResize = () => setSize({ width: getScreenWidth(), height: getScreenHeight() });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}
