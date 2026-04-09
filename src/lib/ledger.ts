import { Invoice, Payment } from "../types";

export function calculateCustomerOutstanding(invoices: Invoice[], payments: Payment[]) {
  const totalInvoiced = invoices.reduce((total, inv) => total + inv.total_amount, 0);
  const totalPaid = payments.reduce((total, pay) => total + pay.amount, 0);
  return totalInvoiced - totalPaid;
}

export function getAgeingReport(invoices: Invoice[]) {
  const today = new Date();
  const report = {
    "0-30": 0,
    "31-60": 0,
    "61-90": 0,
    "90+": 0,
  };

  invoices.forEach((inv) => {
    const invDate = new Date(inv.date);
    const diffDays = Math.floor((today.getTime() - invDate.getTime()) / (1000 * 3600 * 24));
    const balance = inv.total_amount - inv.amount_paid;

    if (balance > 0) {
      if (diffDays <= 30) report["0-30"] += balance;
      else if (diffDays <= 60) report["31-60"] += balance;
      else if (diffDays <= 90) report["61-90"] += balance;
      else report["90+"] += balance;
    }
  });

  return report;
}
