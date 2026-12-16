/** Client-safe helpers for attachment preview (no Node fs). */

export function isInlineViewable(mimeType: string, fileName = "") {
  const lower = fileName.toLowerCase();
  if (mimeType.startsWith("image/")) return true;
  if (mimeType === "application/pdf" || lower.endsWith(".pdf")) return true;
  if (mimeType === "text/plain" || lower.endsWith(".txt")) return true;
  return false;
}
