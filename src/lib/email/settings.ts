import { prisma } from "@/lib/prisma";

export type SmtpConfig = {
  enabled: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  fromName: string;
  fromEmail: string;
};

export type AppConfig = {
  otpEnabled: boolean;
  otpTtlMinutes: number;
  supportEmail: string;
  siteName: string;
  /** Admin inbox notified when a mentor applies for onboarding. */
  mentorOnboardingNotifyEmail: string;
};

export const SMTP_SETTING_KEY = "smtp.config";
export const APP_SETTING_KEY = "app.config";

export const defaultSmtpConfig = (): SmtpConfig => ({
  enabled: false,
  host: "",
  port: 587,
  secure: false,
  user: "",
  password: "",
  fromName: "Mentorbees",
  fromEmail: "",
});

export const defaultAppConfig = (): AppConfig => ({
  otpEnabled: true,
  otpTtlMinutes: 10,
  supportEmail: "help@mentorbees.com",
  siteName: "Mentorbees",
  mentorOnboardingNotifyEmail: "",
});

export async function getSmtpConfig(): Promise<SmtpConfig> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: SMTP_SETTING_KEY },
  });
  if (!row?.value) return defaultSmtpConfig();
  try {
    return { ...defaultSmtpConfig(), ...(JSON.parse(row.value) as Partial<SmtpConfig>) };
  } catch {
    return defaultSmtpConfig();
  }
}

export async function saveSmtpConfig(config: SmtpConfig) {
  await prisma.siteSetting.upsert({
    where: { key: SMTP_SETTING_KEY },
    update: { value: JSON.stringify(config) },
    create: { key: SMTP_SETTING_KEY, value: JSON.stringify(config) },
  });
}

export function toPublicSmtpConfig(config: SmtpConfig) {
  const mask = (v: string) => (v ? `${v.slice(0, 2)}…${v.slice(-2)}` : "");
  return {
    enabled: config.enabled,
    host: config.host,
    port: config.port,
    secure: config.secure,
    user: config.user,
    passwordSet: Boolean(config.password),
    passwordMasked: mask(config.password),
    fromName: config.fromName,
    fromEmail: config.fromEmail,
  };
}

export async function getAppConfig(): Promise<AppConfig> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: APP_SETTING_KEY },
  });
  if (!row?.value) return defaultAppConfig();
  try {
    return { ...defaultAppConfig(), ...(JSON.parse(row.value) as Partial<AppConfig>) };
  } catch {
    return defaultAppConfig();
  }
}

export async function saveAppConfig(config: AppConfig) {
  await prisma.siteSetting.upsert({
    where: { key: APP_SETTING_KEY },
    update: { value: JSON.stringify(config) },
    create: { key: APP_SETTING_KEY, value: JSON.stringify(config) },
  });
}

export async function isSignupOtpRequired() {
  const [app, smtp] = await Promise.all([getAppConfig(), getSmtpConfig()]);
  return app.otpEnabled && smtp.enabled && Boolean(smtp.host && smtp.fromEmail);
}
