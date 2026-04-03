import { useEffect } from "react";

export function useKeyboardShortcut(key: string, callback: () => void, ctrl: boolean = false, alt: boolean = false, shift: boolean = false) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === key && e.ctrlKey === ctrl && e.altKey === alt && e.shiftKey === shift) {
        callback();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [key, callback, ctrl, alt, shift]);
}
