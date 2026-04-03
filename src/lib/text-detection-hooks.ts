import { useState, useCallback } from "react";

export function useTextDetection() {
  const [detecting, setDetecting] = useState(false);

  const detect = useCallback(async (image: ImageBitmapSource) => {
    if (!("TextDetector" in window)) return [];
    try {
      setDetecting(true);
      const detector = new (window as any).TextDetector();
      const texts = await detector.detect(image);
      return texts;
    } catch (err) {
      console.error(err);
      return [];
    } finally {
      setDetecting(false);
    }
  }, []);

  return { detecting, detect };
}
