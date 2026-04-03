import { useState, useEffect, useCallback } from "react";

export function usePointerLock(id: string) {
  const [locked, setLocked] = useState(!!document.pointerLockElement);

  useEffect(() => {
    const handlePointerLockChange = () => setLocked(!!document.pointerLockElement);
    document.addEventListener("pointerlockchange", handlePointerLockChange);
    return () => document.removeEventListener("pointerlockchange", handlePointerLockChange);
  }, []);

  const request = useCallback(() => {
    const element = document.getElementById(id);
    if (element) element.requestPointerLock();
  }, [id]);

  const exit = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  return { locked, request, exit };
}
