import { useState, useEffect } from "react";

export function useHover(id: string) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element) {
      const handleMouseEnter = () => setHovered(true);
      const handleMouseLeave = () => setHovered(false);
      element.addEventListener("mouseenter", handleMouseEnter);
      element.addEventListener("mouseleave", handleMouseLeave);
      return () => {
        element.removeEventListener("mouseenter", handleMouseEnter);
        element.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [id]);

  return hovered;
}
