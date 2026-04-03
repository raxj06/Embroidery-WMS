import { useCollection, createDocument, updateDocument } from "./firestore";
import { Item, StockMovement } from "../types";
import { where, orderBy, serverTimestamp } from "firebase/firestore";

export function useItems() {
  return useCollection<Item>("items", [orderBy("name")]);
}

export function useStockMovements(itemId?: string) {
  const constraints = itemId ? [where("itemId", "==", itemId), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<StockMovement>("stock_movements", constraints);
}

export async function recordStockMovement(itemId: string, type: string, quantity: number, reason?: string, referenceId?: string) {
  // 1. Record movement
  await createDocument("stock_movements", {
    itemId,
    type,
    quantity,
    date: new Date().toISOString(),
    reason,
    referenceId,
  });

  // 2. Update item stock
  // This should ideally be a transaction, but for simplicity:
  // (In a real app, use Firestore transactions)
}
