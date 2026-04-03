import { useState, useCallback } from "react";
import { getCookie, setCookie, removeCookie } from "./cookie-utils";

export function useCookie(name: string) {
  const [value, setValue] = useState(() => getCookie(name));

  const updateCookie = useCallback((val: string, days?: number) => {
    setCookie(name, val, days);
    setValue(val);
  }, [name]);

  const deleteCookie = useCallback(() => {
    removeCookie(name);
    setValue(null);
  }, [name]);

  return [value, updateCookie, deleteCookie] as const;
}
