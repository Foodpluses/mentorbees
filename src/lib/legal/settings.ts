import { prisma } from "@/lib/prisma";

export type LegalConfig = {
  termsTitle: string;
  termsEffectiveDate: string;
  termsBody: string;
  privacyTitle: string;
  privacyEffectiveDate: string;
  privacyBody: string;
};

const KEY = "legal.documents";

export function defaultLegalConfig(): LegalConfig {
  return {
    termsTitle: "Terms of Service",
    termsEffectiveDate: "Effective 01/07/2024",
    termsBody: [
      "These Terms of Service govern your use of Mentorbees at https://www.mentorbees.com. By creating an account or using the Service, you agree to be bound by these Terms.",
      "Some parts of the Service are billed on a subscription basis. Billing cycles are monthly or bi-annual. Subscriptions renew automatically unless cancelled through your account or by contacting support at admin@mentorbees.com. Except when required by law, paid subscription fees are non-refundable.",
      "The Service is intended only for individuals at least sixteen (16) years old. You are responsible for maintaining the confidentiality of your account credentials and for Content you post.",
      "Contact: admin@mentorbees.com",
    ].join("\n\n"),
    privacyTitle: "Privacy Policy",
    privacyEffectiveDate: "Effective 01/07/2024",
    privacyBody: [
      "Mentorbees collects account information (name, email, mobile, skills, and related profile data) to operate mentoring, subscriptions, and support. Email and phone numbers are not shown publicly on profiles.",
      "We may use analytics providers to understand how the Service is used. Payment details for subscriptions are processed by third-party payment processors and are not stored in full on Mentorbees servers.",
      "Cookie preferences can be managed in your browser. For privacy questions, contact admin@mentorbees.com.",
    ].join("\n\n"),
  };
}

export async function getLegalConfig(): Promise<LegalConfig> {
  const defaults = defaultLegalConfig();
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: KEY } });
    if (!row?.value) return defaults;
    const parsed = JSON.parse(row.value) as Partial<LegalConfig>;
    return {
      termsTitle: parsed.termsTitle?.trim() || defaults.termsTitle,
      termsEffectiveDate:
        parsed.termsEffectiveDate?.trim() || defaults.termsEffectiveDate,
      termsBody: parsed.termsBody?.trim() || defaults.termsBody,
      privacyTitle: parsed.privacyTitle?.trim() || defaults.privacyTitle,
      privacyEffectiveDate:
        parsed.privacyEffectiveDate?.trim() || defaults.privacyEffectiveDate,
      privacyBody: parsed.privacyBody?.trim() || defaults.privacyBody,
    };
  } catch {
    return defaults;
  }
}

export async function saveLegalConfig(next: LegalConfig) {
  await prisma.siteSetting.upsert({
    where: { key: KEY },
    update: { value: JSON.stringify(next) },
    create: { key: KEY, value: JSON.stringify(next) },
  });
}
