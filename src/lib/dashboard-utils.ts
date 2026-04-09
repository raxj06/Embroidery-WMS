import { Invoice, Payment, Expense, Item } from "../types";

export function getDashboardSales(invoices: Invoice[]) {
  return invoices.reduce((total, inv) => total + inv.total_amount, 0);
}

export function getDashboardPayments(payments: Payment[]) {
  return payments.reduce((total, pay) => total + pay.amount, 0);
}

export function getDashboardExpenses(expenses: Expense[]) {
  return expenses.reduce((total, exp) => total + exp.amount, 0);
}

export function getDashboardLowStock(items: Item[]) {
  return items.filter((item) => item.current_stock <= (item.min_stock_alert || 0)).length;
}
