export type FieldErrors = Record<string, string>;

export function required(value: string, label: string) {
  if (!value.trim()) return `${label} is required.`;
  return null;
}

export function email(value: string) {
  const v = value.trim();
  if (!v) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address.";
  return null;
}

export function password(value: string, min = 8) {
  if (!value) return "Password is required.";
  if (value.length < min) return `Password must be at least ${min} characters.`;
  return null;
}

export function passwordsMatch(passwordValue: string, confirm: string) {
  if (!confirm) return "Confirm your password.";
  if (passwordValue !== confirm) return "Passwords do not match.";
  return null;
}

export function phone(value: string, requiredField = true) {
  const v = value.trim();
  if (!v) return requiredField ? "Mobile number is required." : null;
  if (v.replace(/[\s()-]/g, "").length < 7) {
    return "Enter a valid mobile number.";
  }
  return null;
}

export function collectErrors(
  checks: Array<[string, string | null]>,
): FieldErrors {
  const errors: FieldErrors = {};
  for (const [key, message] of checks) {
    if (message) errors[key] = message;
  }
  return errors;
}

export function firstError(errors: FieldErrors) {
  return Object.values(errors)[0] || null;
}
