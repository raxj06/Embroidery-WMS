import { useEffect } from "react";

export function useTimeout(callback: () => void, delay: number | null) {
  useEffect(() => {
    if (delay !== null) {
      const id = setTimeout(callback, delay);
      return () => clearTimeout(id);
    }
  }, [callback, delay]);
}
