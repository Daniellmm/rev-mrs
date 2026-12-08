const MAX_EMAIL_LENGTH = 254;

/** Light client-side email check: one "@", no whitespace, and a dotted domain. */
export function isValidEmail(input: string): boolean {
  const value = input.trim();
  if (value.length === 0 || value.length > MAX_EMAIL_LENGTH) return false;
  if (/\s/.test(value)) return false;

  const parts = value.split("@");
  if (parts.length !== 2) return false;

  const [local, domain] = parts;
  if (!local) return false;

  const labels = domain.split(".");
  return labels.length >= 2 && labels.every((label) => label.length > 0);
}
