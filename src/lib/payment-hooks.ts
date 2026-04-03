import { useCollection, createDocument, updateDocument } from "./firestore";
import { Payment } from "../types";
import { where, orderBy } from "firebase/firestore";

export function usePayments(customerId?: string) {
  const constraints = customerId ? [where("customerId", "==", customerId), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<Payment>("payments", constraints);
}

export async function recordPayment(payment: Omit<Payment, "id">) {
  return createDocument("payments", payment);
}
