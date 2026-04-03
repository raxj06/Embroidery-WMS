import { useState, useEffect } from "react";
import { isOnline, addOnlineListener, addOfflineListener } from "./network-utils";

export function useNetworkStatus() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    addOnlineListener(handleOnline);
    addOfflineListener(handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return online;
}
