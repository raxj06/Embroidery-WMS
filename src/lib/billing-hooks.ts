import { useCollection, createDocument, updateDocument, where, orderBy } from "./firestore";
import { Invoice, InvoiceItem } from "../types";
import { recordStockMovement } from "./inventory-hooks";

export function useInvoices(customerId?: string) {
  const constraints = customerId ? [where("customer_id", "==", customerId), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<Invoice>("invoices", constraints);
}

export async function createInvoice(invoice: Omit<Invoice, "id">) {
  // 1. Create the invoice document
  const res = await createDocument("invoices", invoice);
  
  // 2. Reduce stock for each item
  if (res && invoice.items) {
    for (const item of invoice.items) {
      if (item.item_id) {
        await recordStockMovement(
          item.item_id,
          'Sale',
          item.quantity,
          `Invoice: ${invoice.invoice_number}`,
          res.id
        );
      }
    }
  }
  
  return res;
}

export async function cancelInvoice(invoiceId: string, reason: string) {
  return updateDocument("invoices", invoiceId, {
    status: "Cancelled",
    notes: reason, // Reusing notes for cancellation reason for simplicity
  });
}
