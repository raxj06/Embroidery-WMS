import { Timestamp } from "firebase/firestore";

export function timestampToIso(timestamp: Timestamp) {
  return timestamp.toDate().toISOString();
}

export function isoToTimestamp(iso: string) {
  return Timestamp.fromDate(new Date(iso));
}
