import { useState, useEffect } from "react";

export function useResizeObserver(id: string) {
  const [rect, setRect] = useState<DOMRectReadOnly | null>(null);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element) {
      const observer = new ResizeObserver(([entry]) => setRect(entry.contentRect));
      observer.observe(element);
      return () => observer.disconnect();
    }
  }, [id]);

  return rect;
}
