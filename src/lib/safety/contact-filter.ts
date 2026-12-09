export type ContactScanResult = {
  ok: boolean;
  reasons: string[];
  matches: string[];
};

/* ------------------------------------------------------------------ */
/* 1. Normalisation: defeat common ways of hiding a contact detail     */
/* ------------------------------------------------------------------ */

const DIGIT_WORDS: Record<string, string> = {
  zero: "0",
  oh: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
};

/** Runs of spelled-out digits, e.g. "oh nine one two seven". */
const DIGIT_WORD_RUN =
  /\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b(?:[\s.,\-+_/|*()]+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b)*/gi;

/**
 * Normalise text before scanning:
 * - NFKC folds full-width / styled digits and letters to plain ASCII
 * - zero-width characters are removed
 * - spelled-out digit runs become digits
 */
function normalizeForScan(raw: string): string {
  return String(raw || "")
    .normalize("NFKC")
    .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(DIGIT_WORD_RUN, (run) =>
      (run.match(/[a-z]+/gi) || [])
        .map((word) => DIGIT_WORDS[word.toLowerCase()] ?? "")
        .join(""),
    );
}

/** "w h a t s a p p" -> "whatsapp" so spaced-out keywords still match. */
function collapseSpacedLetters(text: string): string {
  return text.replace(/\b[a-z](?:[\s._-]+[a-z]\b){2,}/gi, (m) =>
    m.replace(/[\s._-]+/g, ""),
  );
}

/* ------------------------------------------------------------------ */
/* 2. Digit runs split by separators (e.g. 0+9-1-2_7+29+8+893)        */
/* ------------------------------------------------------------------ */

/** A run of digits possibly broken up by punctuation, operators or spaces. */
const DIGIT_SPAN = /\d(?:[\s+\-_.()/*·•,|~;\u2013\u2014]*\d)+/g;

/** Dates such as 2026-12-09, 09/12/2026, 2026 12 09 are not contact details. */
const DATE_LIKE =
  /^(?:\d{4}[\s\-/.]\d{1,2}[\s\-/.]\d{1,2}|\d{1,2}[\s\-/.]\d{1,2}[\s\-/.]\d{2,4})$/;

/** Money amounts and ranges such as £45,000 or 45,000-60,000. */
const MONEY_GROUP = /^\d{1,3}(?:,\d{3})*(?:\.\d+)?$/;

function isMoneyLike(span: string) {
  return span.split(/\s*[\-\u2013\u2014]\s*/).every((part) =>
    MONEY_GROUP.test(part.trim()),
  );
}

function scanDigitRuns(text: string, reasons: Set<string>, matches: string[]) {
  for (const found of text.matchAll(DIGIT_SPAN)) {
    const span = found[0];
    const digits = span.replace(/\D/g, "");
    if (digits.length < 7) continue;
    if (DATE_LIKE.test(span) && digits.length <= 8) continue;
    if (isMoneyLike(span)) continue;
    reasons.add("phone number");
    matches.push(span);
  }
}

/* ------------------------------------------------------------------ */
/* 3. Keyword / pattern rules                                          */
/* ------------------------------------------------------------------ */

const isMentorbeesLink = (snippet: string) => /mentorbees\.com/i.test(snippet);

const PATTERNS: Array<{
  reason: string;
  re: RegExp;
  exempt?: (snippet: string) => boolean;
  phoneCheck?: boolean;
}> = [
  {
    reason: "email address",
    re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  },
  {
    // "name (at) gmail (dot) com"
    reason: "email address",
    re: /\b[a-z0-9._-]{2,}\s*[([]\s*at\s*[)\]]\s*[a-z0-9-]{2,}\s*[([]?\s*(?:dot|\.)\s*[)\]]?\s*[a-z]{2,}\b/i,
  },
  {
    // "name at gmail dot com"
    reason: "email address",
    re: /\b[a-z0-9._-]{2,}\s+at\s+(?:gmail|yahoo|hotmail|outlook|icloud|protonmail|proton|live|aol)\s*(?:dot|\.)\s*[a-z]{2,}\b/i,
  },
  {
    reason: "email address",
    re: /\b(?:gmail|yahoo|hotmail|outlook|icloud|protonmail|aol)\s*(?:dot|\.)\s*(?:com|co\s*\.?\s*uk|net|org)\b/i,
  },
  {
    reason: "phone number",
    re: /(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}\b/,
    phoneCheck: true,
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
    exempt: isMentorbeesLink,
  },
  {
    // Bare domains such as "mysite.com" or "portfolio.co.uk"
    reason: "personal website / URL",
    re: /\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|app|xyz|info|biz|uk)\b/i,
    exempt: isMentorbeesLink,
  },
  {
    reason: "contact-sharing language",
    re: /\b(?:call me|text me|whatsapp me|dm me|message me on|reach me (?:at|on)|my (?:number|phone|email|whatsapp|no|num|digits|mobile|cell)|contact me (?:at|on)|email me|call me on|phone me|ring me|take (?:this|it|our chat) off(?:-|\s)?(?:platform|app|site)|off(?:-|\s)?platform)\b/i,
  },
  {
    reason: "handle / username invite",
    re: /\b(?:skype|snapchat|insta|instagram|ig|discord)\s*(?::|@)\s*[a-z0-9._-]{3,}|\b(?:my|our)\s+(?:skype|snapchat|insta|instagram|ig|discord)\b/i,
  },
];

function runPatterns(text: string, reasons: Set<string>, matches: string[]) {
  for (const { reason, re, exempt, phoneCheck } of PATTERNS) {
    const globalRe = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
    for (const found of text.matchAll(globalRe)) {
      const snippet = found[0];
      if (phoneCheck && !looksLikePhone(snippet)) continue;
      if (exempt?.(snippet)) continue;
      reasons.add(reason);
      matches.push(snippet);
    }
  }
}

/** Soften digit-only false positives like years or short codes. */
function looksLikePhone(match: string) {
  const digits = match.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

/* ------------------------------------------------------------------ */
/* 4. Public API                                                       */
/* ------------------------------------------------------------------ */

export function scanForContactSharing(raw: string): ContactScanResult {
  const base = normalizeForScan(raw);
  const variants = [base, collapseSpacedLetters(base)];

  const reasons = new Set<string>();
  const matches: string[] = [];

  for (const text of variants) {
    runPatterns(text, reasons, matches);
    scanDigitRuns(text, reasons, matches);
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
