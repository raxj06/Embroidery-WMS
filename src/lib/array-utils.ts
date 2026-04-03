export function unique<T>(arr: T[]) {
  return Array.from(new Set(arr));
}

export function sortBy<T>(arr: T[], key: keyof T, order: "asc" | "desc" = "asc") {
  return [...arr].sort((a, b) => {
    if (a[key] < b[key]) return order === "asc" ? -1 : 1;
    if (a[key] > b[key]) return order === "asc" ? 1 : -1;
    return 0;
  });
}
