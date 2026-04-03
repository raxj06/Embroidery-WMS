import { useEffect } from "react";

export function useWebVitals(onReport: (metric: any) => void) {
  useEffect(() => {
    // Use a library like web-vitals in a real app
    // Example: onReport({ name: 'LCP', value: 2500 });
  }, [onReport]);
}
