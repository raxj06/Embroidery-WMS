import { useState, useEffect } from "react";

export function useOrientation() {
  const [orientation, setOrientation] = useState(window.screen.orientation.type);

  useEffect(() => {
    const handleOrientationChange = () => setOrientation(window.screen.orientation.type);
    window.screen.orientation.addEventListener("change", handleOrientationChange);
    return () => window.screen.orientation.removeEventListener("change", handleOrientationChange);
  }, []);

  return orientation;
}
