import { getAppConfig } from "@/lib/email/settings";

export function getAppBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    process.env.AUTH_URL ||
    "https://mentorbees.com"
  ).replace(/\/$/, "");
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function renderEmailDocument(params: {
  title: string;
  preheader?: string;
  bodyHtml: string;
  footerNote?: string;
}) {
  const app = await getAppConfig();
  const baseUrl = getAppBaseUrl();
  const logoUrl = `${baseUrl}/brand/logo.png`;
  const siteName = escapeHtml(app.siteName || "Mentorbees");
  const support = escapeHtml("help@mentorbees.com");
  const year = new Date().getFullYear();
  const preheader = escapeHtml(params.preheader || "");
  const footerNote = params.footerNote
    ? escapeHtml(params.footerNote)
    : "You’re receiving this because of activity on your Mentorbees account.";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light" />
  <title>${escapeHtml(params.title)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6f8;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${preheader}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f6f8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;width:100%;">
          <tr>
            <td align="center" style="padding:0 0 20px;">
              <a href="${baseUrl}" style="text-decoration:none;">
                <img src="${logoUrl}" width="148" alt="${siteName}" style="display:block;width:148px;max-width:60%;height:auto;border:0;" />
              </a>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border:1px solid rgba(18,24,38,0.08);border-radius:18px;overflow:hidden;box-shadow:0 18px 40px rgba(12,20,34,0.06);">
              <div style="height:3px;background:linear-gradient(90deg,#c9a227 0%,#162033 55%,#c9a227 100%);"></div>
              <div style="padding:32px 28px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#162033;">
                ${params.bodyHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:22px 12px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
              <p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#7b8494;">
                ${footerNote}
              </p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#9aa3b2;">
                <a href="${baseUrl}" style="color:#162033;text-decoration:none;font-weight:600;">${siteName}</a>
                · <a href="mailto:${support}" style="color:#7b8494;text-decoration:none;">${support}</a>
                · © ${year}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function emailHeading(text: string) {
  return `<h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;font-weight:600;letter-spacing:-0.02em;color:#162033;">${escapeHtml(text)}</h1>`;
}

export function emailText(text: string) {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#4b5568;">${escapeHtml(text)}</p>`;
}

export function emailMuted(text: string) {
  return `<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#7b8494;">${escapeHtml(text)}</p>`;
}

export function emailCodeBlock(code: string) {
  const safe = escapeHtml(code);
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
      <tr>
        <td align="center" style="background:#f7f8fa;border:1px solid rgba(18,24,38,0.08);border-radius:14px;padding:22px 16px;">
          <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#c9a227;font-weight:700;">Verification code</p>
          <p style="margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:34px;letter-spacing:0.28em;font-weight:700;color:#162033;">${safe}</p>
        </td>
      </tr>
    </table>
  `;
}

export function emailButton(label: string, href: string) {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px;">
      <tr>
        <td style="border-radius:999px;background:#162033;">
          <a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 22px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a>
        </td>
      </tr>
    </table>
  `;
}

export function emailDetailTable(rows: Array<{ label: string; value: string }>) {
  const body = rows
    .filter((row) => row.value.trim())
    .map(
      (row, index) => `
      <tr>
        <td style="padding:12px 0;${index === 0 ? "" : "border-top:1px solid rgba(18,24,38,0.08);"}vertical-align:top;width:38%;">
          <p style="margin:0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:#7b8494;">${escapeHtml(row.label)}</p>
        </td>
        <td style="padding:12px 0;${index === 0 ? "" : "border-top:1px solid rgba(18,24,38,0.08);"}vertical-align:top;">
          <p style="margin:0;font-size:14px;line-height:1.5;font-weight:600;color:#162033;">${escapeHtml(row.value)}</p>
        </td>
      </tr>`,
    )
    .join("");

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;background:#f7f8fa;border:1px solid rgba(18,24,38,0.08);border-radius:14px;">
      <tr>
        <td style="padding:8px 18px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            ${body}
          </table>
        </td>
      </tr>
    </table>
  `;
}
