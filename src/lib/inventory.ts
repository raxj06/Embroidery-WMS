import { Item, StockMovement } from "../types";

export function calculateCurrentStock(movements: StockMovement[]) {
  return movements.reduce((total, movement) => total + movement.quantity, 0);
}

export function getLowStockItems(items: Item[]) {
  return items.filter((item) => item.currentStock <= (item.minStockAlert || 0));
}

export function calculateInventoryValue(items: Item[]) {
  return items.reduce((total, item) => {
    const cost = item.purchaseCost || 0;
    return total + item.currentStock * cost;
  }, 0);
}
