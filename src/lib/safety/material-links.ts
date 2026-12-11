import { assertNoContactSharing } from "@/lib/safety/contact-filter";

const BLOCKED_CONTACT_HOSTS = [
  "wa.me",
  "whatsapp.com",
  "t.me",
  "telegram.me",
  "telegram.org",
  "signal.me",
  "instagram.com",
  "facebook.com",
  "fb.me",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "calendly.com",
  "discord.gg",
  "snapchat.com",
  "tiktok.com",
];

export function validateMaterialUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
  } catch {
    throw new Error("Enter a valid link starting with https://");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http:// or https:// resource links are allowed.");
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (
    BLOCKED_CONTACT_HOSTS.some(
      (blocked) => host === blocked || host.endsWith(`.${blocked}`),
    )
  ) {
    throw new Error(
      "Social and personal messaging links aren’t allowed in session materials. Share docs, slides, repos, or study links instead.",
    );
  }

  return parsed.toString();
}

export function validateMaterialText(title: string, notes?: string) {
  assertNoContactSharing(title);
  if (notes?.trim()) {
    assertNoContactSharing(notes);
  }
}
