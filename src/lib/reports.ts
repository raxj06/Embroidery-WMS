import { Invoice, Expense, Item } from "../types";

export function calculateNetProfit(invoices: Invoice[], expenses: Expense[], items: Item[]) {
  const totalRevenue = invoices.reduce((total, inv) => total + inv.subtotal, 0);
  const totalExpenses = expenses.reduce((total, exp) => total + exp.amount, 0);
  
  // COGS calculation (simplified)
  // In a real system, this would be based on actual raw material usage
  const cogs = totalRevenue * 0.4; // Assuming 40% COGS for now
  
  return totalRevenue - cogs - totalExpenses;
}

export function getMonthlySales(invoices: Invoice[]) {
  const salesByMonth: { [key: string]: number } = {};
  
  invoices.forEach((inv) => {
    const month = new Date(inv.date).toLocaleString("default", { month: "short" });
    salesByMonth[month] = (salesByMonth[month] || 0) + inv.total_amount;
  });
  
  return Object.entries(salesByMonth).map(([name, amount]) => ({ name, amount }));
}
