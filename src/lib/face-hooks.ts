import { useState, useCallback } from "react";

export function useFaceDetection() {
  const [detecting, setDetecting] = useState(false);

  const detect = useCallback(async (image: ImageBitmapSource) => {
    if (!("FaceDetector" in window)) return [];
    try {
      setDetecting(true);
      const detector = new (window as any).FaceDetector();
      const faces = await detector.detect(image);
      return faces;
    } catch (err) {
      console.error(err);
      return [];
    } finally {
      setDetecting(false);
    }
  }, []);

  return { detecting, detect };
}
