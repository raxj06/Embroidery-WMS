export function calculateGst(amount: number, rate: number) {
  const gst = (amount * rate) / 100;
  return {
    gst,
    total: amount + gst,
  };
}

export function getGstBreakup(totalGst: number, gstType: "CGST+SGST" | "IGST") {
  if (gstType === "CGST+SGST") {
    return {
      cgst: totalGst / 2,
      sgst: totalGst / 2,
      igst: 0,
    };
  } else {
    return {
      cgst: 0,
      sgst: 0,
      igst: totalGst,
    };
  }
}

export function validateGstin(gstin: string) {
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstinRegex.test(gstin);
}
