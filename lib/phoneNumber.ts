/**
 * In-app 9-digit numbers. They only work inside BuyAMinute.
 * Safe to import from client components.
 */

/** Returns the bare 9 digits if the input is a dialled number, otherwise null. */
export function parsePhoneNumber(input: string): string | null {
  const trimmed = input.trim();
  if (!/^[\d\s().-]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length === 9 ? digits : null;
}

/** "123456789" -> "123 456 789" */
export function formatPhoneNumber(phoneNumber: string) {
  return phoneNumber.replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");
}
