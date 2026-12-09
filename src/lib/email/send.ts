import nodemailer from "nodemailer";
import {
  getAppConfig,
  getSmtpConfig,
  type SmtpConfig,
} from "@/lib/email/settings";
import {
  emailButton,
  emailCodeBlock,
  emailDetailTable,
  emailHeading,
  emailMuted,
  emailText,
  getAppBaseUrl,
  renderEmailDocument,
} from "@/lib/email/template";

export async function createMailTransport(config?: SmtpConfig) {
  const smtp = config || (await getSmtpConfig());
  if (!smtp.enabled || !smtp.host) {
    throw new Error("Email is not configured");
  }
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.user
      ? {
          user: smtp.user,
          pass: smtp.password,
        }
      : undefined,
  });
}

export async function sendMail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const smtp = await getSmtpConfig();
  if (!smtp.enabled || !smtp.host || !smtp.fromEmail) {
    throw new Error("Email is not configured");
  }
  const transport = await createMailTransport(smtp);
  const from = smtp.fromName
    ? `"${smtp.fromName}" <${smtp.fromEmail}>`
    : smtp.fromEmail;
  await transport.sendMail({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });
}

export async function sendSignupOtpEmail(params: {
  to: string;
  code: string;
  firstName?: string;
  ttlMinutes: number;
}) {
  const name = params.firstName?.trim() || "there";
  const html = await renderEmailDocument({
    title: "Verify your email",
    preheader: `Your Mentorbees code is ${params.code}. Expires in ${params.ttlMinutes} minutes.`,
    bodyHtml: [
      emailHeading("Verify your email"),
      emailText(
        `Hi ${name}, use this code to finish creating your Mentorbees account. It expires in ${params.ttlMinutes} minutes.`,
      ),
      emailCodeBlock(params.code),
      emailMuted(
        "If you did not start signup, you can ignore this email safely.",
      ),
    ].join(""),
  });

  await sendMail({
    to: params.to,
    subject: `Your Mentorbees verification code`,
    text: `Hi ${name},\n\nYour verification code is ${params.code}. It expires in ${params.ttlMinutes} minutes.\n\nIf you did not start signup, you can ignore this email.`,
    html,
  });
}

export async function sendSmtpTestEmail(to: string) {
  const baseUrl = getAppBaseUrl();
  const html = await renderEmailDocument({
    title: "SMTP test",
    preheader: "Your Mentorbees email settings are working.",
    bodyHtml: [
      emailHeading("SMTP looks good"),
      emailText(
        "This is a test message from your Mentorbees admin settings. Outbound email is configured correctly.",
      ),
      emailButton("Open Mentorbees", baseUrl),
      emailMuted("You can safely delete this email."),
    ].join(""),
    footerNote: "Sent from Admin → Email / SMTP as a connection test.",
  });

  await sendMail({
    to,
    subject: "Mentorbees SMTP test",
    text: "Your SMTP settings are working. This is a test message from Mentorbees admin.",
    html,
  });
}

export type MentorOnboardingNotice = {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile?: string | null;
  townCity?: string | null;
  country?: string | null;
  companyWorked?: string | null;
  availability?: string | null;
  yearsExperience?: number | null;
  hourlyRate?: number | null;
  currency?: string | null;
  skills?: string[];
  technologies?: string[];
  industries?: string[];
  certifications?: string[];
};

/** Notify the configured admin inbox about a new mentor application. */
export async function sendMentorOnboardingNotice(
  notice: MentorOnboardingNotice,
) {
  const [app, smtp] = await Promise.all([getAppConfig(), getSmtpConfig()]);
  const to = app.mentorOnboardingNotifyEmail?.trim();
  if (!to) return { sent: false as const, reason: "no-recipient" as const };
  if (!smtp.enabled || !smtp.host || !smtp.fromEmail) {
    return { sent: false as const, reason: "smtp-not-ready" as const };
  }

  const baseUrl = getAppBaseUrl();
  const fullName = `${notice.firstName} ${notice.lastName}`.trim();
  const rate =
    notice.hourlyRate != null && notice.hourlyRate > 0
      ? `${notice.currency || "GBP"} ${Number(notice.hourlyRate).toFixed(2)}/hr`
      : "";
  const reviewUrl = `${baseUrl}/admin/mentors`;

  const html = await renderEmailDocument({
    title: "New mentor application",
    preheader: `${fullName} just applied to become a Mentorbees mentor.`,
    bodyHtml: [
      emailHeading("New mentor onboarding request"),
      emailText(
        `${fullName} submitted a mentor application and is waiting for approval. Review their details below, then approve them in Admin → Mentors.`,
      ),
      emailDetailTable([
        { label: "Name", value: fullName },
        { label: "Email", value: notice.email },
        { label: "Mobile", value: notice.mobile || "" },
        {
          label: "Location",
          value: [notice.townCity, notice.country].filter(Boolean).join(", "),
        },
        { label: "Company", value: notice.companyWorked || "" },
        { label: "Availability", value: notice.availability || "" },
        {
          label: "Experience",
          value:
            notice.yearsExperience != null
              ? `${notice.yearsExperience} year${notice.yearsExperience === 1 ? "" : "s"}`
              : "",
        },
        { label: "Rate", value: rate },
        {
          label: "Skills",
          value: (notice.skills || []).join(", "),
        },
        {
          label: "Technologies",
          value: (notice.technologies || []).join(", "),
        },
        {
          label: "Industries",
          value: (notice.industries || []).join(", "),
        },
        {
          label: "Certifications",
          value: (notice.certifications || []).join(", "),
        },
      ]),
      emailButton("Review mentor applications", reviewUrl),
      emailMuted(
        "This notice is sent every time someone applies as a mentor.",
      ),
    ].join(""),
    footerNote: "Mentorbees admin notification · mentor onboarding",
  });

  const textLines = [
    `New mentor onboarding request from ${fullName}`,
    `Email: ${notice.email}`,
    notice.mobile ? `Mobile: ${notice.mobile}` : "",
    notice.companyWorked ? `Company: ${notice.companyWorked}` : "",
    notice.yearsExperience != null
      ? `Experience: ${notice.yearsExperience} years`
      : "",
    rate ? `Rate: ${rate}` : "",
    (notice.skills || []).length
      ? `Skills: ${notice.skills!.join(", ")}`
      : "",
    `Review: ${reviewUrl}`,
  ].filter(Boolean);

  await sendMail({
    to,
    subject: `New mentor application · ${fullName}`,
    text: textLines.join("\n"),
    html,
  });

  return { sent: true as const };
}
