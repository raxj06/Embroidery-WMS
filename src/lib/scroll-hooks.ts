import { useState, useEffect } from "react";
import { getScrollPosition } from "./scroll-utils";

export function useScrollPosition() {
  const [position, setPosition] = useState(getScrollPosition());

  useEffect(() => {
    const handleScroll = () => setPosition(getScrollPosition());
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return position;
}
