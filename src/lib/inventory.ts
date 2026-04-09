import { Item, StockMovement } from "../types";

export function calculateCurrentStock(movements: StockMovement[]) {
  return movements.reduce((total, movement) => total + movement.quantity, 0);
}

export function getLowStockItems(items: Item[]) {
  return items.filter((item) => item.current_stock <= (item.min_stock_alert || 0));
}

export function calculateInventoryValue(items: Item[]) {
  return items.reduce((total, item) => {
    const cost = item.purchase_cost || 0;
    return total + item.current_stock * cost;
  }, 0);
}
