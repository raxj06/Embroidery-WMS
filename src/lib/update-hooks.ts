import { useEffect, useRef } from "react";

export function useUpdate(fn: () => void, deps: any[]) {
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    fn();
  }, deps);
}
