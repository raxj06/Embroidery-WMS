import { Invoice, Expense } from "../types";

export function getReportSales(invoices: Invoice[]) {
  return invoices.reduce((total, inv) => total + inv.total_amount, 0);
}

export function getReportExpenses(expenses: Expense[]) {
  return expenses.reduce((total, exp) => total + exp.amount, 0);
}

export function getReportProfit(sales: number, expenses: number) {
  return sales - expenses;
}
