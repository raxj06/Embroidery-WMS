import { useState, useEffect } from "react";

export function useIntersection(id: string, options?: IntersectionObserverInit) {
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element) {
      const observer = new IntersectionObserver(([entry]) => setEntry(entry), options);
      observer.observe(element);
      return () => observer.disconnect();
    }
  }, [id, options]);

  return entry;
}
