import { useState, useCallback } from "react";

export function useWebOtp() {
  const [otp, setOtp] = useState("");

  const receive = useCallback(async () => {
    if (!("OTPCredential" in window)) return;
    try {
      const content = await navigator.credentials.get({
        otp: { transport: ["sms"] }
      } as any);
      if (content) {
        setOtp((content as any).code);
        return (content as any).code;
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { otp, receive };
}
