import { useState, useEffect } from "react";

export function useFocus(id: string) {
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element) {
      const handleFocus = () => setFocused(true);
      const handleBlur = () => setFocused(false);
      element.addEventListener("focus", handleFocus);
      element.addEventListener("blur", handleBlur);
      return () => {
        element.removeEventListener("focus", handleFocus);
        element.removeEventListener("blur", handleBlur);
      };
    }
  }, [id]);

  return focused;
}
