import { useCollection, createDocument, updateDocument, where, orderBy } from "./firestore";
import { Customer, Invoice, Payment } from "../types";

export function useCustomers() {
  return useCollection<Customer>("customers", [orderBy("name")]);
}

export function useCustomerLedger(customerId: string) {
  const invoices = useCollection<Invoice>("invoices", [where("customer_id", "==", customerId), orderBy("date", "desc")]);
  const payments = useCollection<Payment>("payments", [where("customer_id", "==", customerId), orderBy("date", "desc")]);

  return { invoices, payments };
}
