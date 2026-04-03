import { Payment } from "../types";

export function getPaymentAmount(payment: Payment) {
  return payment.amount;
}

export function getPaymentDate(payment: Payment) {
  return payment.date;
}

export function getPaymentMode(payment: Payment) {
  return payment.mode;
}
