import { useState, useEffect, useCallback } from "react";

export function useHistory() {
  const [state, setState] = useState(window.history.state);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => setState(e.state);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const push = useCallback((url: string, state: any = {}) => {
    window.history.pushState(state, "", url);
    setState(state);
  }, []);

  const replace = useCallback((url: string, state: any = {}) => {
    window.history.replaceState(state, "", url);
    setState(state);
  }, []);

  return { state, push, replace, back: () => window.history.back() };
}
