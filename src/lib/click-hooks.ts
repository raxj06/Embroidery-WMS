import { useState, useEffect } from "react";

export function useClickOutside(id: string, callback: () => void) {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const element = document.getElementById(id);
      if (element && !element.contains(e.target as Node)) {
        callback();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [id, callback]);
}
