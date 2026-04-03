export const ITEM_CATEGORIES = ["Raw Material", "Finished Good"] as const;
export const UNITS = ["kg", "meter", "roll", "bundle", "piece"] as const;
export const INVOICE_STATUSES = ["Paid", "Partial", "Unpaid", "Cancelled"] as const;
export const PAYMENT_MODES = ["Cash", "Bank Transfer", "UPI", "Cheque"] as const;
export const STOCK_MOVEMENT_TYPES = ["Purchase", "Production", "Sale", "Adjustment"] as const;

export const EXPENSE_CATEGORIES = [
  "Food & Refreshments",
  "Labour / Daily Wages",
  "Transport & Delivery",
  "Electricity & Utilities",
  "Raw Material Miscellaneous",
  "Machine Maintenance",
  "Office & Stationery",
  "Other"
] as const;

export const GST_RATES = [5, 12, 18] as const;
