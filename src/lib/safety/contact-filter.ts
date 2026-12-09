export type ContactScanResult = {
  ok: boolean;
  reasons: string[];
  matches: string[];
};

const PATTERNS: Array<{ reason: string; re: RegExp }> = [
  {
    reason: "email address",
    re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  },
  {
    reason: "phone number",
    re: /(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}\b/,
  },
  {
    reason: "WhatsApp / messaging link",
    re: /\b(?:wa\.me|api\.whatsapp\.com|whatsapp|t\.me|telegram\.me|telegram|signal\.me)\b/i,
  },
  {
    reason: "social / contact link",
    re: /\b(?:linkedin\.com\/in|instagram\.com|facebook\.com|fb\.me|x\.com\/|twitter\.com|discord\.gg|calendly\.com)\b/i,
  },
  {
    reason: "personal website / URL",
    re: /\bhttps?:\/\/[^\s]+|\bwww\.[^\s]+/i,
  },
  {
    reason: "contact-sharing language",
    re: /\b(?:call me|text me|whatsapp me|dm me|message me on|reach me (?:at|on)|my (?:number|phone|email|whatsapp)|contact me (?:at|on)|email me)\b/i,
  },
  {
    reason: "handle / username invite",
    re: /\b(?:skype|discord|snapchat|ig|insta)\s*[:@-]?\s*[a-z0-9._-]{3,}\b/i,
  },
];

/** Soften digit-only false positives like years or short codes. */
function looksLikePhone(match: string) {
  const digits = match.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

export function scanForContactSharing(raw: string): ContactScanResult {
  const text = String(raw || "");
  const reasons = new Set<string>();
  const matches: string[] = [];

  for (const { reason, re } of PATTERNS) {
    const found = text.match(re);
    if (!found) continue;
    const snippet = found[0];
    if (reason === "phone number" && !looksLikePhone(snippet)) continue;
    // Allow mentorbees.com links only.
    if (
      reason === "personal website / URL" &&
      /mentorbees\.com/i.test(snippet)
    ) {
      continue;
    }
    reasons.add(reason);
    matches.push(snippet);
  }

  return {
    ok: reasons.size === 0,
    reasons: [...reasons],
    matches,
  };
}

export function assertNoContactSharing(raw: string) {
  const result = scanForContactSharing(raw);
  if (!result.ok) {
    const detail = result.reasons.join(", ");
    throw new Error(
      `For safety, Mentorbees keeps mentoring inside the platform. Remove ${detail} before sending.`,
    );
  }
  return result;
}

export function contactPolicyCopy() {
  return "Keep chat on Mentorbees — phone numbers, emails, WhatsApp, and social links are blocked so sessions stay safe and trackable.";
}
