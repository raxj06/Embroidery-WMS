import { useFirestoreCollection } from "./firestore-hooks";
import { Item } from "../types";
import { orderBy } from "firebase/firestore";

export function useItems() {
  return useFirestoreCollection<Item>("items", [orderBy("name")]);
}
