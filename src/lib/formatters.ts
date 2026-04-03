export function formatGstin(gstin: string) {
  return gstin.toUpperCase().trim();
}

export function formatInvoiceNumber(year: number, sequence: number) {
  return `INV-${year}-${sequence.toString().padStart(4, "0")}`;
}

export function formatUnit(unit: string) {
  return unit.toLowerCase();
}
