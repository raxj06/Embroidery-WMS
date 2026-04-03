import { Expense } from "../types";

export function getExpenseAmount(expense: Expense) {
  return expense.amount;
}

export function getExpenseDate(expense: Expense) {
  return expense.date;
}

export function getExpenseCategory(expense: Expense) {
  return expense.category;
}
