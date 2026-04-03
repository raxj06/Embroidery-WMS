import { useInvoices } from "./billing-hooks";
import { usePayments } from "./payment-hooks";
import { useExpenses } from "./expense-hooks";
import { useItems } from "./inventory-hooks";
import { useCustomers } from "./customer-hooks";

export function useDashboardData() {
  const invoices = useInvoices();
  const payments = usePayments();
  const expenses = useExpenses();
  const items = useItems();
  const customers = useCustomers();

  const loading = invoices.loading || payments.loading || expenses.loading || items.loading || customers.loading;

  return {
    invoices: invoices.data || [],
    payments: payments.data || [],
    expenses: expenses.data || [],
    items: items.data || [],
    customers: customers.data || [],
    loading
  };
}
