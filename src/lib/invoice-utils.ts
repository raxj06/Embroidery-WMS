import { Invoice } from "../types";

export function getInvoiceNumber(invoice: Invoice) {
  return invoice.invoice_number;
}

export function getInvoiceDate(invoice: Invoice) {
  return invoice.date;
}

export function getInvoiceTotal(invoice: Invoice) {
  return invoice.total_amount;
}
