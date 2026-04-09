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
  current_stock: number;
  purchase_cost?: number;
  selling_price?: number;
  min_stock_alert?: number;
  last_updated: string;
  supplier_id?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  gstin?: string;
  total_payable: number;
}

export interface SupplierPayment {
  id: string;
  supplier_id: string;
  supplier_name?: string; // Transient for UI
  amount: number;
  date: string;
  mode: PaymentMode;
  reference_no?: string;
  notes?: string;
}


export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  gstin?: string;
  credit_limit?: number;
  credit_period?: number;
  total_outstanding: number;
}

export interface InvoiceItem {
  id?: string;
  invoice_id?: string;
  item_id: string;
  name: string; // Transient for UI
  quantity: number;
  unit_price: number;
  gst_rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  date: string;
  customer_id: string;
  customer_name?: string; // Transient for UI
  items: InvoiceItem[];
  gst_enabled: boolean;
  gst_rate: number;
  gst_type: "CGST+SGST" | "IGST";
  subtotal: number;
  discount: number;
  total_gst: number;
  total_amount: number;
  amount_paid: number;
  status: InvoiceStatus;
  payment_type: "Immediate" | "Credit";
  notes?: string;
}

export interface Payment {
  id: string;
  customer_id: string;
  customer_name?: string; // Transient for UI
  amount: number;
  date: string;
  mode: PaymentMode;
  reference_no?: string;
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
  id: string;
  firm_name: string;
  firm_gstin: string;
  firm_address: string;
  firm_phone?: string;
  firm_email?: string;
  firm_license?: string;
  firm_logo_url?: string;
  bank_name?: string;
  account_no?: string;
  ifsc_code?: string;
  upi_id?: string;
  state_code: string;
  default_gst_rate: number;
}

export interface StockMovement {
  id: string;
  item_id: string;
  type: StockMovementType;
  quantity: number;
  date: string;
  reason?: string;
  reference_id?: string;
  unit_price?: number;
  supplier_id?: string;
  bill_number?: string;
}

export interface Design {
  id: string;
  name: string;
  client_id?: string;
  file_url: string;
  stitch_count: number;
  color_changes: number;
  width_mm: number;
  height_mm: number;
  status: 'draft' | 'pending' | 'approved';
  created_at: string;
  updated_at: string;
}
