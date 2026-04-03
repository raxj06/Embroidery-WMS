import { Customer } from "../types";

export function getCustomerName(customer: Customer) {
  return customer.name;
}

export function getCustomerPhone(customer: Customer) {
  return customer.phone;
}

export function getCustomerGstin(customer: Customer) {
  return customer.gstin || "N/A";
}
