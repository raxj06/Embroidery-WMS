import { useCollection, createDocument, updateDocument } from "./firestore";
import { Customer, Invoice, Payment } from "../types";
import { where, orderBy } from "firebase/firestore";

export function useCustomers() {
  return useCollection<Customer>("customers", [orderBy("name")]);
}

export function useCustomerLedger(customerId: string) {
  const invoices = useCollection<Invoice>("invoices", [where("customerId", "==", customerId), orderBy("date", "desc")]);
  const payments = useCollection<Payment>("payments", [where("customerId", "==", customerId), orderBy("date", "desc")]);

  return { invoices, payments };
}
