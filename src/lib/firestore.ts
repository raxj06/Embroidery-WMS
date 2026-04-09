import { useState, useEffect } from "react";
import { supabase } from "./supabase";

// --- Compatibility Shams for Firebase ---
export function where(field: string, op: '==' | '<' | '<=' | '>' | '>=', value: any): Constraint {
  // Map Firebase operators to Supabase filters
  const opMap: Record<string, string> = {
    '==': 'eq',
    '<': 'lt',
    '<=': 'lte',
    '>': 'gt',
    '>=': 'gte'
  };
  return { type: 'where', field, op: opMap[op] || 'eq', value };
}

export interface Constraint {
  type: 'where' | 'orderBy' | 'limit';
  field?: string;
  op?: string;
  value?: any;
  direction?: 'asc' | 'desc';
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): Constraint {
  return { type: 'orderBy', field, direction };
}

export function limit(value: number): Constraint {
  return { type: 'limit', value };
}

export const serverTimestamp = () => new Date().toISOString();

export class Timestamp {
  static now() { return new Date(); }
  static fromDate(date: Date) { return date; }
}

// --- Manual Refresh Trigger with Debounce ---
type Listener = (path: string) => void;
const refreshListeners: Set<Listener> = new Set();
const pendingRefreshes: Set<string> = new Set();
let refreshTimeout: any = null;

const triggerRefresh = (path: string) => {
  pendingRefreshes.add(path);
  if (refreshTimeout) clearTimeout(refreshTimeout);
  
  refreshTimeout = setTimeout(() => {
    pendingRefreshes.forEach(p => {
      refreshListeners.forEach(listener => listener(p));
    });
    pendingRefreshes.clear();
  }, 100); // 100ms debounce
};

// --- Simple Global Data Cache to prevent Waterfall Overlap ---
const fetchCache: Record<string, { data: any, timestamp: number }> = {};
const CACHE_TTL = 2000; // 2 seconds cache for concurrent page loads

const ALLOWED_COLUMNS: Record<string, string[]> = {
  invoices: ['invoice_number', 'date', 'customer_id', 'customer_name', 'items', 'discount', 'gst_enabled', 'gst_rate', 'gst_type', 'subtotal', 'total_gst', 'total_amount', 'amount_paid', 'status', 'payment_type', 'notes'],
  items: ['name', 'category', 'unit', 'current_stock', 'purchase_cost', 'selling_price', 'min_stock_alert', 'last_updated', 'supplier_id'],
  customers: ['name', 'phone', 'email', 'address', 'gstin', 'credit_limit', 'credit_period', 'total_outstanding'],
  expenses: ['category', 'amount', 'date', 'description', 'payment_mode'],
  payments: ['customer_id', 'customer_name', 'amount', 'date', 'mode', 'reference_no', 'invoice_ids', 'notes'],
  suppliers: ['name', 'phone', 'email', 'address', 'gstin', 'total_payable'],
  supplier_payments: ['supplier_id', 'amount', 'date', 'mode', 'reference_no', 'notes'],
  stock_movements: ['item_id', 'type', 'quantity', 'date', 'reason', 'reference_id', 'unit_price', 'supplier_id', 'bill_number'],
  settings: ['firm_name', 'firm_gstin', 'firm_address', 'firm_phone', 'firm_email', 'firm_license', 'firm_logo_url', 'bank_name', 'account_no', 'ifsc_code', 'upi_id', 'state_code', 'default_gst_rate'],
  designs: ['name', 'client_id', 'file_url', 'stitch_count', 'color_changes', 'width_mm', 'height_mm', 'status']
};


const sanitizeData = (path: string, data: any) => {
  const allowed = ALLOWED_COLUMNS[path];
  
  // DENY BY DEFAULT: If table not in whitelist, return empty object to prevent unauthorized writes
  if (!allowed) {
    console.warn(`[SECURITY] Attempted write to unauthorized table: ${path}`);
    return {};
  }
  
  const sanitized: any = {};
  allowed.forEach(key => {
    // Explicitly prevent mass-assignment of sensitive fields like 'id' if accidentally passed
    if (key === 'id' || key === 'created_at') return;

    if (key in data) {
      let value = data[key];
      // Convert empty strings to null for UUID fields (ending in _id)
      if (key.endsWith('_id') && value === "") {
        value = null;
      }
      sanitized[key] = value;
    }
  });
  return sanitized;
};

// --- Supabase Data Methods ---

export async function createDocument(path: string, data: any) {
  const sanitized = sanitizeData(path, data);
  const { data: result, error } = await supabase
    .from(path)
    .insert([sanitized])
    .select()
    .single();

  if (error) throw error;
  triggerRefresh(path);
  return result;
}

export async function updateDocument(path: string, id: string, data: any) {
  const sanitized = sanitizeData(path, data);
  const { data: result, error } = await supabase
    .from(path)
    .update(sanitized)
    .match({ id })
    .select()
    .single();

  if (error) throw error;
  triggerRefresh(path);
  return result;
}

export async function deleteDocument(path: string, id: string) {
  const { error } = await supabase
    .from(path)
    .delete()
    .match({ id });

  if (error) throw error;
  triggerRefresh(path);
}

export async function getDocument(path: string, id: string) {
  const { data, error } = await supabase
    .from(path)
    .select('*')
    .match({ id })
    .single();

  if (error && error.code !== 'PGRST116') throw error; 
  return data;
}

export async function getSingleton(path: string) {
  const { data, error } = await supabase
    .from(path)
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getDocumentsByFilter(path: string, field: string, value: any) {
  const { data, error } = await supabase
    .from(path)
    .select('*')
    .eq(field, value);

  if (error) throw error;
  return data;
}

export async function callRPC(fnName: string, params: any = {}) {
  const { data, error } = await supabase.rpc(fnName, params);
  if (error) throw error;
  
  if (fnName.includes('supplier')) {
    triggerRefresh('suppliers');
  }
  
  return data;
}

export function useCollection<T>(path: string, constraints: any[] = []) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Memoize constraints
  const memoKey = JSON.stringify(constraints);
  const cacheKey = `${path}:${memoKey}`;

  useEffect(() => {
    let query = supabase.from(path).select('*');

    // Apply constraints
    constraints.forEach(c => {
      if (c.type === 'where') query = query.filter(c.field, c.op, c.value);
      if (c.type === 'orderBy') query = query.order(c.field, { ascending: c.direction === 'asc' });
      if (c.type === 'limit') query = query.limit(c.value);
    });

    const fetchData = async (useCache = true) => {
      // Check cache for concurrent initial loads
      const now = Date.now();
      if (useCache && fetchCache[cacheKey] && (now - fetchCache[cacheKey].timestamp < CACHE_TTL)) {
        setData(fetchCache[cacheKey].data);
        setLoading(false);
        return;
      }

      const { data: items, error: fetchError } = await query;
      if (fetchError) {
        console.error(`Error fetching ${path}:`, fetchError);
        setError(fetchError as any);
      } else {
        const result = items as T[];
        fetchCache[cacheKey] = { data: result, timestamp: Date.now() };
        setData(result);
      }
      setLoading(false);
    };

    fetchData();

    // Set up Realtime subscription (debounced re-fetch)
    const channel = supabase.channel(`public:${path}-changes`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: path },
        () => {
          fetchData(false); // Force re-fetch on change
        }
      )
      .subscribe();

    const handleRefresh = (refreshedPath: string) => {
      if (refreshedPath === path) {
        fetchData(false); // Force re-fetch on manual trigger
      }
    };

    refreshListeners.add(handleRefresh);

    return () => {
      supabase.removeChannel(channel);
      refreshListeners.delete(handleRefresh);
    };
  }, [path, memoKey]);

  return { data, loading, error };
}
