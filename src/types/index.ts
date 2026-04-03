export type ItemCategory = "Raw Material" | "Finished Good";
export type Unit = "kg" | "meter" | "roll" | "bundle" | "piece";
export type InvoiceStatus = "Paid" | "Partial" | "Unpaid" | "Cancelled";
export type PaymentMode = "Cash" | "Bank Transfer" | "UPI" | "Cheque";
export type StockMovementType = "Purchase" | "Production" | "Sale" | "Adjustment";

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  unit: Unit;
  currentStock: number;
  purchaseCost?: number;
  sellingPrice?: number;
  minStockAlert?: number;
  lastUpdated: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  gstin?: string;
  creditLimit?: number;
  creditPeriod?: number;
  totalOutstanding: number;
}

export interface InvoiceItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId: string;
  customerName: string;
  items: InvoiceItem[];
  gstEnabled: boolean;
  gstType: "CGST+SGST" | "IGST";
  subtotal: number;
  totalGst: number;
  totalAmount: number;
  amountPaid: number;
  status: InvoiceStatus;
  paymentType: "Immediate" | "Credit";
  notes?: string;
}

export interface Payment {
  id: string;
  customerId: string;
  customerName: string;
  invoiceIds: string[];
  amount: number;
  date: string;
  mode: PaymentMode;
  referenceNo?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  description?: string;
}

export interface Settings {
  firmName: string;
  firmGstin: string;
  firmAddress: string;
  stateCode: string;
  defaultGstRate: number;
}

export interface StockMovement {
  id: string;
  itemId: string;
  type: StockMovementType;
  quantity: number;
  date: string;
  reason?: string;
  referenceId?: string;
}
