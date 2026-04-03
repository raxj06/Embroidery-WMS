import { useState, useCallback } from "react";

export function usePaymentRequest() {
  const [paying, setPaying] = useState(false);

  const request = useCallback(async (methodData: PaymentMethodData[], details: PaymentDetailsInit) => {
    if (!("PaymentRequest" in window)) return;
    try {
      setPaying(true);
      const request = new PaymentRequest(methodData, details);
      const response = await request.show();
      await response.complete("success");
      return response;
    } catch (err) {
      console.error(err);
    } finally {
      setPaying(false);
    }
  }, []);

  return { paying, request };
}
