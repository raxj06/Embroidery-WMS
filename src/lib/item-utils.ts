import { Item } from "../types";

export function isRawMaterial(item: Item) {
  return item.category === "Raw Material";
}

export function isFinishedGood(item: Item) {
  return item.category === "Finished Good";
}

export function getItemUnit(item: Item) {
  return item.unit;
}
