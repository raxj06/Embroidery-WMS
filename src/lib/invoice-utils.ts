import { Invoice } from "../types";

export function getInvoiceNumber(invoice: Invoice) {
  return invoice.invoiceNumber;
}

export function getInvoiceDate(invoice: Invoice) {
  return invoice.date;
}

export function getInvoiceTotal(invoice: Invoice) {
  return invoice.totalAmount;
}
