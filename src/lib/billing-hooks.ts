import { useCollection, createDocument, updateDocument } from "./firestore";
import { Invoice, InvoiceItem } from "../types";
import { where, orderBy } from "firebase/firestore";

export function useInvoices(customerId?: string) {
  const constraints = customerId ? [where("customerId", "==", customerId), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<Invoice>("invoices", constraints);
}

export async function createInvoice(invoice: Omit<Invoice, "id">) {
  return createDocument("invoices", invoice);
}

export async function cancelInvoice(invoiceId: string, reason: string) {
  return updateDocument("invoices", invoiceId, {
    status: "Cancelled",
    cancellationReason: reason,
  });
}
