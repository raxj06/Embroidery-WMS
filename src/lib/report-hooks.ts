import { useInvoices } from "./billing-hooks";
import { usePayments } from "./payment-hooks";
import { useExpenses } from "./expense-hooks";
import { useItems } from "./inventory-hooks";
import { useCustomers } from "./customer-hooks";
import { where, orderBy } from "firebase/firestore";
import { useCollection } from "./firestore";
import { Invoice, Payment, Expense } from "../types";

export function useReportData(startDate: string, endDate: string) {
  const invoices = useCollection<Invoice>("invoices", [
    where("date", ">=", startDate),
    where("date", "<=", endDate),
    orderBy("date", "desc")
  ]);

  const payments = useCollection<Payment>("payments", [
    where("date", ">=", startDate),
    where("date", "<=", endDate),
    orderBy("date", "desc")
  ]);

  const expenses = useCollection<Expense>("expenses", [
    where("date", ">=", startDate),
    where("date", "<=", endDate),
    orderBy("date", "desc")
  ]);

  const loading = invoices.loading || payments.loading || expenses.loading;

  return {
    invoices: invoices.data || [],
    payments: payments.data || [],
    expenses: expenses.data || [],
    loading
  };
}
