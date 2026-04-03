import { useState, useEffect } from "react";

export function useMutation(id: string, options?: MutationObserverInit) {
  const [mutations, setMutations] = useState<MutationRecord[]>([]);

  useEffect(() => {
    const element = document.getElementById(id);
    if (element) {
      const observer = new MutationObserver((mutations) => setMutations(mutations));
      observer.observe(element, options);
      return () => observer.disconnect();
    }
  }, [id, options]);

  return mutations;
}
