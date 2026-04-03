import { Timestamp } from "firebase/firestore";

export function timestampToDate(timestamp: Timestamp) {
  return timestamp.toDate();
}

export function dateToTimestamp(date: Date) {
  return Timestamp.fromDate(date);
}

export function isoToTimestamp(iso: string) {
  return Timestamp.fromDate(new Date(iso));
}
