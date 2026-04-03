export function calculateInvoiceTotals(items: { quantity: number; unitPrice: number; gstRate: number }[]) {
  return items.reduce(
    (acc, item) => {
      const subtotal = item.quantity * item.unitPrice;
      const gst = (subtotal * item.gstRate) / 100;
      return {
        subtotal: acc.subtotal + subtotal,
        totalGst: acc.totalGst + gst,
        totalAmount: acc.totalAmount + subtotal + gst,
      };
    },
    { subtotal: 0, totalGst: 0, totalAmount: 0 }
  );
}

export function calculateRemainingBalance(total: number, paid: number) {
  return Math.max(0, total - paid);
}
