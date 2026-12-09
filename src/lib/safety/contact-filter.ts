export type ContactScanResult = {
  ok: boolean;
  reasons: string[];
  matches: string[];
};

/* ------------------------------------------------------------------ */
/* 1. Normalisation: defeat obfuscation, homoglyphs & number words     */
/* ------------------------------------------------------------------ */

const SINGLE_DIGIT_WORDS: Record<string, string> = {
  zero: "0",
  nought: "0",
  nil: "0",
  oh: "0",
  o: "0",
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

const TEEN_TENS_WORDS: Record<string, string> = {
  ten: "10",
  eleven: "11",
  twelve: "12",
  thirteen: "13",
  fourteen: "14",
  fifteen: "15",
  sixteen: "16",
  seventeen: "17",
  eighteen: "18",
  nineteen: "19",
  twenty: "20",
  thirty: "30",
  forty: "40",
  fifty: "50",
  sixty: "60",
  seventy: "70",
  eighty: "80",
  ninety: "90",
};

const ALL_NUMBER_WORD_PATTERN =
  /\b(?:double|triple|zero|nought|nil|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b(?:[\s.,\-+_/|*()!@#$%^&]+(?:double|triple|zero|nought|nil|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|\d+)\b)*/gi;

function wordsRunToDigits(run: string): string {
  const tokens = run.match(/[a-z]+|\d+/gi) || [];
  let out = "";
  let repeat = 1;
  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (low === "double") {
      repeat = 2;
      continue;
    }
    if (low === "triple") {
      repeat = 3;
      continue;
    }
    if (/^\d+$/.test(tok)) {
      out += tok.repeat(repeat);
      repeat = 1;
      continue;
    }
    if (SINGLE_DIGIT_WORDS[low] !== undefined) {
      out += SINGLE_DIGIT_WORDS[low].repeat(repeat);
      repeat = 1;
      continue;
    }
    if (TEEN_TENS_WORDS[low] !== undefined) {
      out += TEEN_TENS_WORDS[low];
      repeat = 1;
    }
  }
  return out;
}

/**
 * Normalise text before scanning:
 * - NFKC folds full-width / styled digits and letters to plain ASCII
 * - zero-width characters & soft hyphens are stripped
 * - spelled-out number runs (including "double seven", "twenty three") become digits
 */
function normalizeForScan(raw: string): string {
  return String(raw || "")
    .normalize("NFKC")
    .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(ALL_NUMBER_WORD_PATTERN, (run) => {
      const tokens = run.match(/[a-z]+|\d+/gi) || [];
      // Avoid turning a single normal English word like "one" or "two" into a digit
      if (tokens.length < 2) return run;
      const digits = wordsRunToDigits(run);
      return digits.length >= 2 ? digits : run;
    });
}

/** Collapse spaced / symbol-separated letters like "g.m.a.i.l" or "w h a t s a p p". */
function collapseObfuscatedLetters(text: string): string {
  return text.replace(
    /\b[a-z0-9](?:[\s._\-+*/|!@#$%^&~`'"(),:;]+[a-z0-9]){2,}\b/gi,
    (m) => {
      // Only collapse if mostly single characters separated by symbols/spaces
      const parts = m.split(/[\s._\-+*/|!@#$%^&~`'"(),:;]+/).filter(Boolean);
      const singleCharCount = parts.filter((p) => p.length === 1).length;
      if (singleCharCount >= Math.ceil(parts.length * 0.65)) {
        return parts.join("");
      }
      return m;
    },
  );
}

/** Collapse all non-alphanumeric separators for strict provider keyword scanning. */
function stripPunctuationForKeywords(text: string): string {
  return text
    .toLowerCase()
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/[^a-z\s]/g, "");
}

/* ------------------------------------------------------------------ */
/* 2. Digit runs split by separators (e.g. 0+9-1-2_7+29+8+893)        */
/* ------------------------------------------------------------------ */

/** A run of digits broken up by any punctuation, symbols, operators or spaces. */
const DIGIT_SPAN = /\d(?:[\s+\-_.()/*·•,|~;!@#$%^&'"<>?[\]{}\u2013\u2014]*\d)+/g;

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

const HALF_NUMBER_HINT =
  /\b(?:part\s*[12]|first\s*half|second\s*half|rest\s*(?:is|of)|next\s*(?:digits|part|numbers)|my\s*(?:code|access|pin|digits|num|no|line|contact)|take\s*this|add\s*these|put\s*together)\b/i;

function scanDigitRuns(text: string, reasons: Set<string>, matches: string[]) {
  for (const found of text.matchAll(DIGIT_SPAN)) {
    const span = found[0];
    const digits = span.replace(/\D/g, "");
    if (DATE_LIKE.test(span) && digits.length <= 8) continue;
    if (isMoneyLike(span)) continue;

    // 6+ digits in any obfuscated/separated span is almost always a phone/contact number
    if (digits.length >= 6) {
      reasons.add("phone number");
      matches.push(span);
      continue;
    }

    // 4-5 digits with heavy non-standard obfuscation (like 0+9-1_2) or half-number hint
    const hasWeirdSep = /[+_/*~;!@#$%^&|]/.test(span);
    if (digits.length >= 4 && (hasWeirdSep || HALF_NUMBER_HINT.test(text))) {
      reasons.add("split or obfuscated phone number");
      matches.push(span);
    }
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
    // Any mention of major email providers (even with trailing symbols like gmail! or gmail#)
    reason: "email provider / address",
    re: /\b(?:gmail|g-?mail|yahoo|ymail|hotmail|outlook|icloud|protonmail|proton\.me|live\.com|aol\.com)\b/i,
  },
  {
    // "name (at) domain (dot) com" or "name at something dot com/uk/net/org"
    reason: "obfuscated email address",
    re: /\b[a-z0-9._-]{2,}\s*(?:@|[([]?\s*at\s*[)\]]?)\s*[a-z0-9._-]{2,}\s*(?:\.|[([]?\s*(?:dot|d0t)\s*[)\]]?)\s*(?:com|co|uk|net|org|io|me|ng|ca|de|fr)\b/i,
  },
  {
    // Spelled-out "dot com" / "dot co dot uk" / "dot net" / "dot org"
    reason: "obfuscated email or website",
    re: /\b(?:dot|d0t)\s+(?:com|co\s+dot\s+uk|co\.uk|net|org|io|uk)\b/i,
  },
  {
    reason: "phone number",
    re: /(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,4}\b/,
    phoneCheck: true,
  },
  {
    reason: "WhatsApp / messaging app",
    re: /\b(?:wa\.me|api\.whatsapp\.com|whatsapp|what'?s\s*app|wapp|wsp|t\.me|telegram\.me|telegram|signal\.me|viber|wechat|imessage)\b/i,
  },
  {
    reason: "social / external contact link",
    re: /\b(?:linkedin\.com|instagram\.com|facebook\.com|fb\.me|x\.com\/|twitter\.com|discord\.gg|calendly\.com|zoom\.us|meet\.google\.com|teams\.microsoft\.com)\b/i,
  },
  {
    reason: "personal website / URL",
    re: /\bhttps?:\/\/[^\s]+|\bwww\.[^\s]+/i,
    exempt: isMentorbeesLink,
  },
  {
    // Bare domains such as "mysite.com" or "portfolio.co.uk"
    reason: "personal website / URL",
    re: /\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|app|xyz|info|biz|uk|ng|me)\b/i,
    exempt: isMentorbeesLink,
  },
  {
    reason: "contact-sharing language",
    re: /\b(?:call me|text me|whatsapp me|dm me|pm me|message me on|reach me (?:at|on)|hit me up on|add me on|find me on|my (?:number|phone|email|mail|whatsapp|no|num|digits|mobile|cell|handle|username|linkedin|instagram|insta|ig|twitter|telegram|snapchat|discord)|contact me (?:at|on)|email me|mail me|call me on|phone me|ring me|take (?:this|it|our chat) off(?:-|\s)?(?:platform|app|site)|off(?:-|\s)?platform|outside (?:the )?(?:app|platform|site))\b/i,
  },
  {
    reason: "handle / username invite",
    re: /(?:^|\s)@[a-z0-9._-]{3,}\b|\b(?:skype|snapchat|insta|instagram|ig|discord|telegram|twitter|linkedin)\s*(?::|@|is|-)\s*[a-z0-9._-]{2,}/i,
  },
];

function runPatterns(text: string, reasons: Set<string>, matches: string[]) {
  for (const { reason, re, exempt, phoneCheck } of PATTERNS) {
    const globalRe = new RegExp(
      re.source,
      re.flags.includes("g") ? re.flags : `${re.flags}g`,
    );
    for (const found of text.matchAll(globalRe)) {
      const snippet = found[0];
      if (phoneCheck && !looksLikePhone(snippet)) continue;
      if (exempt?.(snippet)) continue;
      reasons.add(reason);
      matches.push(snippet);
    }
  }
}

/** Check stripped text for heavily obfuscated email/messaging keywords like "g!m@a#i$l" or "w-h-a-t-s-a-p-p". */
const STRICT_STRIPPED_KEYWORDS: Array<{ reason: string; re: RegExp }> = [
  { reason: "obfuscated email provider", re: /\b(?:gmail|yahoo|hotmail|outlook|icloud|protonmail)\b/i },
  { reason: "obfuscated messaging app", re: /\b(?:whatsapp|telegram|snapchat|instagram|calendly)\b/i },
];

function looksLikePhone(match: string) {
  const digits = match.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

/* ------------------------------------------------------------------ */
/* 4. Public API (single message + multi-message split detection)      */
/* ------------------------------------------------------------------ */

export function scanForContactSharing(raw: string): ContactScanResult {
  const base = normalizeForScan(raw);
  const collapsed = collapseObfuscatedLetters(base);
  const stripped = stripPunctuationForKeywords(collapsed);
  const variants = [base, collapsed];

  const reasons = new Set<string>();
  const matches: string[] = [];

  for (const text of variants) {
    runPatterns(text, reasons, matches);
    scanDigitRuns(text, reasons, matches);
  }

  for (const { reason, re } of STRICT_STRIPPED_KEYWORDS) {
    const found = stripped.match(re);
    if (found) {
      reasons.add(reason);
      matches.push(found[0]);
    }
  }

  return {
    ok: reasons.size === 0,
    reasons: [...reasons],
    matches,
  };
}

/**
 * Also scan across recent messages from the same sender so splitting a phone number
 * or email across 2-4 separate messages ("07700" then "900123", or "john" then "at gmail dot com")
 * is caught and blocked.
 */
export function scanWithRecentContext(
  currentBody: string,
  recentSenderBodies: string[],
): ContactScanResult {
  const direct = scanForContactSharing(currentBody);
  if (!direct.ok) return direct;

  if (recentSenderBodies.length === 0) return direct;

  // 1. Check concatenated text of recent messages + current message
  const combinedText = [...recentSenderBodies.slice(-4), currentBody].join(" ");
  const combinedScan = scanForContactSharing(combinedText);
  if (!combinedScan.ok) {
    return {
      ok: false,
      reasons: combinedScan.reasons.map((r) => `split ${r} across messages`),
      matches: combinedScan.matches,
    };
  }

  // 2. Check if sender is dripping short digit chunks across consecutive messages
  const normalizedCurrent = normalizeForScan(currentBody);
  const currentDigits = normalizedCurrent.replace(/\D/g, "");
  if (currentDigits.length >= 2 && currentDigits.length <= 6) {
    let accumulatedDigits = currentDigits;
    for (let i = recentSenderBodies.length - 1; i >= 0; i -= 1) {
      const prevNorm = normalizeForScan(recentSenderBodies[i]);
      const prevDigits = prevNorm.replace(/\D/g, "");
      if (prevDigits.length >= 2 && prevDigits.length <= 6 && !DATE_LIKE.test(prevNorm.trim())) {
        accumulatedDigits = prevDigits + accumulatedDigits;
      } else {
        break;
      }
    }
    if (accumulatedDigits.length >= 7) {
      return {
        ok: false,
        reasons: ["phone number split across multiple messages"],
        matches: [accumulatedDigits],
      };
    }
  }

  return { ok: true, reasons: [], matches: [] };
}

export function assertNoContactSharing(
  raw: string,
  recentSenderBodies: string[] = [],
) {
  const result =
    recentSenderBodies.length > 0
      ? scanWithRecentContext(raw, recentSenderBodies)
      : scanForContactSharing(raw);
  if (!result.ok) {
    const detail = result.reasons.join(", ");
    throw new Error(
      `For safety, Mentorbees keeps mentoring inside the platform. Remove ${detail} before sending.`,
    );
  }
  return result;
}

export function contactPolicyCopy() {
  return "Keep chat on Mentorbees — phone numbers, emails, WhatsApp, social handles, and split contact details are blocked so sessions stay safe and trackable.";
}
