import { useState, useEffect, useCallback } from "react";

export function useMidi() {
  const [access, setAccess] = useState<MIDIAccess | null>(null);

  const request = useCallback(async () => {
    if (!("requestMIDIAccess" in navigator)) return;
    try {
      const midiAccess = await navigator.requestMIDIAccess();
      setAccess(midiAccess);
      return midiAccess;
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { access, request };
}
