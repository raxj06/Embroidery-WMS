import { useState, useCallback } from "react";

export function useBarcodeDetection() {
  const [detecting, setDetecting] = useState(false);

  const detect = useCallback(async (image: ImageBitmapSource) => {
    if (!("BarcodeDetector" in window)) return [];
    try {
      setDetecting(true);
      const detector = new (window as any).BarcodeDetector();
      const barcodes = await detector.detect(image);
      return barcodes;
    } catch (err) {
      console.error(err);
      return [];
    } finally {
      setDetecting(false);
    }
  }, []);

  return { detecting, detect };
}
