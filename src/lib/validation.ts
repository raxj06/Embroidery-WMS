export function validatePhone(phone: string) {
  return /^[0-9]{10}$/.test(phone);
}

export function validateRequired(value: any) {
  if (typeof value === "string") return value.trim().length > 0;
  return value !== null && value !== undefined;
}

export function validateNumber(value: any) {
  return !isNaN(parseFloat(value)) && isFinite(value);
}

export function validatePositive(value: any) {
  return validateNumber(value) && parseFloat(value) >= 0;
}
