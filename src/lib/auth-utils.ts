import { User } from "firebase/auth";

export function getUserEmail(user: User) {
  return user.email || "N/A";
}

export function getUserUid(user: User) {
  return user.uid;
}

export function isUserAuthenticated(user: User | null) {
  return user !== null;
}
