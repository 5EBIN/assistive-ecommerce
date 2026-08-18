export function formatNpr(amount: number): string {
  return amount.toLocaleString("en-IN");
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN");
}
