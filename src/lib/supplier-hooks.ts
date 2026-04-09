import { useCollection, createDocument, updateDocument, getDocument, deleteDocument, where, orderBy, callRPC } from "./firestore";
import { Supplier, SupplierPayment, PaymentMode } from "../types";

export function useSuppliers() {
  return useCollection<Supplier>("suppliers", [orderBy("name")]);
}

export function useSupplierPayments(supplierId?: string) {
  const constraints = [orderBy("date", "desc")];
  if (supplierId) {
    constraints.push(where("supplier_id", "==", supplierId));
  }
  return useCollection<SupplierPayment>("supplier_payments", constraints);
}

export async function recordSupplierPayment(
  supplier_id: string, 
  amount: number, 
  date: string, 
  mode: PaymentMode, 
  reference_no?: string, 
  notes?: string
) {
  // 1. Record payment record
  const payment = await createDocument("supplier_payments", {
    supplier_id,
    amount,
    date,
    mode,
    reference_no,
    notes
  });

  // 2. Atomic Balance Update (Subtract payment amount)
  await callRPC('increment_supplier_balance', { 
    supplier_id, 
    amount: -Number(amount) 
  });

  return payment;
}

export async function deleteSupplierPayment(id: string) {
  // 1. Get the payment to know what to revert
  const payment = await getDocument("supplier_payments", id);
  if (!payment) return;

  // 2. Atomic Balance Update (Add back the deleted payment amount)
  await callRPC('increment_supplier_balance', { 
    supplier_id: payment.supplier_id, 
    amount: Number(payment.amount) 
  });

  // 3. Delete the record
  return await deleteDocument("supplier_payments", id);
}
