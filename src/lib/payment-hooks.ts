import { useCollection, createDocument, updateDocument, where, orderBy } from "./firestore";
import { Payment } from "../types";

export function usePayments(customerId?: string) {
  const constraints = customerId ? [where("customer_id", "==", customerId), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<Payment>("payments", constraints);
}

export async function recordPayment(payment: Omit<Payment, "id">) {
  return createDocument("payments", payment);
}
