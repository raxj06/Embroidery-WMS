import { StockMovement } from "../types";

export function getStockMovementType(movement: StockMovement) {
  return movement.type;
}

export function getStockMovementQuantity(movement: StockMovement) {
  return movement.quantity;
}

export function getStockMovementDate(movement: StockMovement) {
  return movement.date;
}
