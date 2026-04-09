import { useCollection, createDocument, updateDocument, where, orderBy } from "./firestore";
import { Expense } from "../types";

export function useExpenses() {
  return useCollection<Expense>("expenses", [orderBy("date", "desc")]);
}

export async function addExpense(expense: Omit<Expense, "id">) {
  return createDocument("expenses", expense);
}
