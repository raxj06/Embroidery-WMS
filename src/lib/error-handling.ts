export function getErrorMessage(error: any) {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  if (error?.code) {
    switch (error.code) {
      case "auth/user-not-found": return "User not found.";
      case "auth/wrong-password": return "Incorrect password.";
      case "auth/invalid-email": return "Invalid email address.";
      case "permission-denied": return "You don't have permission to perform this action.";
      default: return `Error: ${error.code}`;
    }
  }
  return "An unexpected error occurred.";
}
