import { useState, useEffect } from "react";

export function useActiveElement() {
  const [active, setActive] = useState(document.activeElement);

  useEffect(() => {
    const handleFocus = () => setActive(document.activeElement);
    const handleBlur = () => setActive(document.activeElement);
    window.addEventListener("focusin", handleFocus);
    window.addEventListener("focusout", handleBlur);
    return () => {
      window.removeEventListener("focusin", handleFocus);
      window.removeEventListener("focusout", handleBlur);
    };
  }, []);

  return active;
}
