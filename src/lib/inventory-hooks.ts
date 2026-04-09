import { useCollection, createDocument, updateDocument, getDocument, deleteDocument, getDocumentsByFilter, where, orderBy, callRPC } from "./firestore";
import { supabase } from "./supabase";
import { Item, StockMovement, StockMovementType } from "../types";

export function useItems() {
  return useCollection<Item>("items", [orderBy("name")]);
}

export function useStockMovements(item_id?: string) {
  const constraints = item_id ? [where("item_id", "==", item_id), orderBy("date", "desc")] : [orderBy("date", "desc")];
  return useCollection<StockMovement>("stock_movements", constraints);
}

export async function recordStockMovement(
  item_id: string, 
  type: StockMovementType, 
  quantity: number, 
  reason?: string, 
  reference_id?: string,
  unit_price?: number,
  supplier_id?: string,
  bill_number?: string,
  date?: string
) {
  // 1. Get current item stock
  const item = await getDocument("items", item_id);
  
  if (!item) {
    console.error(`Item with ID ${item_id} not found in database.`);
    throw new Error(`Item not found: ${item_id}`);
  }
  
  const current_stock = Number(item?.current_stock) || 0;
  let newStock = current_stock;

  // Normalize logic based on types
  if (type === 'Adjustment') {
    newStock = quantity; // Absolute adjustment
  } else if (type === 'Purchase' || type === 'Production') {
    newStock = current_stock + quantity; // Inflow
  } else if (type === 'Sale') {
    newStock = current_stock - quantity; // Outflow
  }

  // 2. Record movement
  await createDocument("stock_movements", {
    item_id,
    type,
    quantity,
    date: date || new Date().toISOString(),
    reason,
    reference_id,
    unit_price,
    supplier_id,
    bill_number
  });

  // 3. Update item stock
  const updateRes = await updateDocument("items", item_id, {
    current_stock: newStock,
    last_updated: new Date().toISOString()
  });

  // 4. Update supplier balance if it's a purchase (ATOMIC)
  if (type === 'Purchase' && supplier_id && unit_price) {
    const billAmount = Number(quantity) * Number(unit_price);
    await callRPC('increment_supplier_balance', { 
      supplier_id, 
      amount: Number(billAmount) 
    });
  }

  return updateRes;
}

export async function deleteStockMovement(id: string) {
  // 1. Get the movement to know what to revert
  const movement = await getDocument("stock_movements", id);
  if (!movement) return;

  // 2. Get the item
  const item = await getDocument("items", movement.item_id);
  if (item) {
    let newStock = Number(item.current_stock) || 0;
    
    // Reverse logic
    if (movement.type === 'Adjustment') {
       // Cannot easily revert absolute adjustment to previous state without history
    } else if (movement.type === 'Purchase' || movement.type === 'In' || movement.type === 'Production') {
      newStock -= Number(movement.quantity) || 0; // Decrease stock
    } else if (movement.type === 'Sale' || movement.type === 'Out') {
      newStock += Number(movement.quantity) || 0; // Increase stock
    }

    await updateDocument("items", item.id, { 
      current_stock: newStock,
      last_updated: new Date().toISOString()
    });
  }

  // 3. Revert supplier balance if it's a purchase (ATOMIC REVERSAL)
  if (movement.type === 'Purchase' && movement.supplier_id && movement.unit_price) {
    const billAmount = (Number(movement.quantity) || 0) * (Number(movement.unit_price) || 0);
    await callRPC('increment_supplier_balance', { 
      supplier_id: movement.supplier_id, 
      amount: -Number(billAmount) 
    });
  }

  // 4. Delete the record
  return await deleteDocument("stock_movements", id);
}

export async function deletePurchaseBill(bill_number: string, supplier_id: string) {
  // Find all movements for this bill and supplier
  const { data: movements, error } = await supabase
    .from("stock_movements")
    .select("id")
    .eq("bill_number", bill_number)
    .eq("supplier_id", supplier_id)
    .eq("type", "Purchase");

  if (error) throw error;
  if (!movements) return;

  // Delete each movement (which reverts stock/balance)
  for (const m of movements) {
    await deleteStockMovement(m.id);
  }
}
