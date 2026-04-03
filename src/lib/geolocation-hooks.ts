import { useState, useEffect } from "react";
import { getCurrentPosition, watchPosition } from "./geolocation-utils";

export function useGeolocation() {
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<GeolocationPositionError | null>(null);

  useEffect(() => {
    getCurrentPosition().then(setPosition).catch(setError);
    const id = watchPosition(setPosition, setError);
    return () => {
      if (id !== null) navigator.geolocation.clearWatch(id);
    };
  }, []);

  return { position, error };
}
