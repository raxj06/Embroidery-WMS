import { useState, useEffect, useCallback } from "react";

export function useWebRtc() {
  const [connection, setConnection] = useState<RTCPeerConnection | null>(null);

  const create = useCallback((configuration?: RTCConfiguration) => {
    const pc = new RTCPeerConnection(configuration);
    setConnection(pc);
    return pc;
  }, []);

  const close = useCallback(() => {
    if (connection) {
      connection.close();
      setConnection(null);
    }
  }, [connection]);

  return { connection, create, close };
}
