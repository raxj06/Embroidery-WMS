import { useCollection, createDocument, updateDocument } from "./firestore";
import { Expense } from "../types";
import { where, orderBy } from "firebase/firestore";

export function useExpenses() {
  return useCollection<Expense>("expenses", [orderBy("date", "desc")]);
}

export async function addExpense(expense: Omit<Expense, "id">) {
  return createDocument("expenses", expense);
}
