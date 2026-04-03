export function getCurrentPosition(options?: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Geolocation not supported"));
    } else {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    }
  });
}

export function watchPosition(success: PositionCallback, error?: PositionErrorCallback, options?: PositionOptions) {
  if (!("geolocation" in navigator)) return null;
  return navigator.geolocation.watchPosition(success, error, options);
}
