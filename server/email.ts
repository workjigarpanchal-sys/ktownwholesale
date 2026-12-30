import nodemailer from 'nodemailer';
import type { InquiryItem, InquiryEmailStatus } from '../src/types.ts';

const DEFAULT_RECIPIENT = 'Ktownwhole1025@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanHeader(val: string, maxLen = 180): string {
  return val.replace(/[\r\n\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, maxLen);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveRecipient(siteContactEmail?: string): string {
  const envTo = cleanHeader(process.env.INQUIRY_TO_EMAIL || '', 160);
  if (envTo && EMAIL_RE.test(envTo)) return envTo;
  const siteTo = cleanHeader(siteContactEmail || '', 160);
  if (siteTo && EMAIL_RE.test(siteTo)) return siteTo;
  return DEFAULT_RECIPIENT;
}

function getSmtpSettings() {
  const user = cleanHeader(process.env.SMTP_USER || '', 160);
  const pass = (process.env.SMTP_PASS || '').trim();
  const explicitHost = cleanHeader(process.env.SMTP_HOST || '', 160);
  const host = explicitHost || (user ? 'smtp.gmail.com' : '');
  const portRaw = Number(process.env.SMTP_PORT || '');
  const port = Number.isFinite(portRaw) && portRaw > 0 && portRaw <= 65535 ? portRaw : 465;
  const secure = port === 465;
  const senderRaw = cleanHeader(process.env.SMTP_FROM || '', 180);
  const sender = senderRaw && EMAIL_RE.test(senderRaw) ? senderRaw : user;
  const configured = Boolean(host && user && pass);
  return { host, port, secure, user, pass, sender, configured };
}

export function getEmailConfigStatus(siteContactEmail?: string) {
  const smtp = getSmtpSettings();
  return {
    configured: smtp.configured,
    recipient: resolveRecipient(siteContactEmail),
    host: smtp.host || 'smtp.gmail.com',
    sender: smtp.sender || '',
  };
}

function createTransport() {
  const smtp = getSmtpSettings();
  if (!smtp.configured) return null;
  return nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000,
  });
}

function formatDateEst(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'America/New_York',
    }).format(new Date(iso)) + ' EST/EDT';
  } catch {
    return iso;
  }
}

export function buildFormattedInquiryEmail(
  inquiry: InquiryItem,
  businessName: string,
  adminUrl?: string,
): { subject: string; text: string; html: string } {
  const safeBiz = cleanHeader(businessName || 'K-Town Wholesale', 120);
  const subjectName = cleanHeader(inquiry.businessName || inquiry.name, 80);
  const subjectType = cleanHeader(inquiry.inquiryType || 'Wholesale Inquiry', 60);
  const subject = `[${safeBiz}] New Inquiry: ${subjectType} — ${subjectName} (${inquiry.id})`;
  const formattedTime = formatDateEst(inquiry.createdAt);

  const textLines = [
    `${safeBiz} — New Website Inquiry`,
    '========================================',
    `Reference ID:   ${inquiry.id}`,
    `Received:       ${formattedTime}`,
    `Full Name:      ${inquiry.name}`,
    `Business Name:  ${inquiry.businessName || 'Not provided'}`,
    `Email:          ${inquiry.email}`,
    `Phone:          ${inquiry.phone || 'Not provided'}`,
    `Inquiry Type:   ${inquiry.inquiryType}`,
    `Product / SKU:  ${inquiry.productRef || 'Not specified'}`,
    `21+ Confirmed:  ${inquiry.ageConfirmed ? 'Yes (wholesale business inquiry)' : 'No'}`,
    '',
    'Message:',
    '----------------------------------------',
    inquiry.message,
    '----------------------------------------',
    '',
    adminUrl ? `Manage in Admin: ${adminUrl}` : '',
    `Reply directly to this email to respond to ${inquiry.name} <${inquiry.email}>.`,
  ].filter((l) => l !== '');

  const row = (label: string, value: string, isMono = false) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;width:170px;font-size:13px;font-weight:600;color:#475569;vertical-align:top;background:#f8fafc;">
        ${escapeHtml(label)}
      </td>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;vertical-align:top;${isMono ? 'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;' : ''}">
        ${value}
      </td>
    </tr>`;

  const safeReplyHref = EMAIL_RE.test(inquiry.email)
    ? `mailto:${encodeURIComponent(inquiry.email)}`
    : '';
  const safeAdminHref = adminUrl && /^https?:\/\//i.test(adminUrl) ? escapeHtml(adminUrl) : '';

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="background:#0b2131;padding:22px 26px;">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#38bdf8;">
            ${escapeHtml(safeBiz)} &middot; Website Lead
          </p>
          <h1 style="margin:6px 0 0 0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
            New Contact Page Inquiry
          </h1>
          <p style="margin:6px 0 0 0;font-size:13px;color:#cbd5e1;">
            Ref: <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#ffffff;">${escapeHtml(inquiry.id)}</span>
            &nbsp;&middot;&nbsp;${escapeHtml(formattedTime)}
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:22px 26px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;border-collapse:separate;">
            ${row('Full Name', escapeHtml(inquiry.name))}
            ${row('Business / Store', escapeHtml(inquiry.businessName || 'Not provided'))}
            ${row(
              'Customer Email',
              safeReplyHref
                ? `<a href="${safeReplyHref}" style="color:#0077e6;text-decoration:none;font-weight:600;">${escapeHtml(inquiry.email)}</a>`
                : escapeHtml(inquiry.email),
            )}
            ${row('Phone Number', escapeHtml(inquiry.phone || 'Not provided'))}
            ${row('Inquiry Type', `<strong>${escapeHtml(inquiry.inquiryType)}</strong>`)}
            ${row('Product / SKU', escapeHtml(inquiry.productRef || 'Not specified'), Boolean(inquiry.productRef))}
            ${row('21+ Verification', inquiry.ageConfirmed ? 'Confirmed (licensed wholesale inquiry)' : 'Not confirmed')}
          </table>

          <div style="margin-top:20px;border:1px solid #e2e8f0;border-left:4px solid #0077e6;border-radius:8px;background:#f8fafc;padding:16px 18px;">
            <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;">
              Message Details
            </p>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-line;">${escapeHtml(inquiry.message)}</p>
          </div>

          <div style="margin-top:22px;">
            ${
              safeReplyHref
                ? `<a href="${safeReplyHref}?subject=${encodeURIComponent(`Re: ${inquiry.inquiryType} (${inquiry.id})`)}" style="display:inline-block;background:#0077e6;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;margin-right:10px;">Reply to Customer</a>`
                : ''
            }
            ${
              safeAdminHref
                ? `<a href="${safeAdminHref}" style="display:inline-block;background:#0b2131;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;">Open Admin Inquiries</a>`
                : ''
            }
          </div>
        </td>
      </tr>
      <tr>
        <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 26px;font-size:12px;color:#64748b;">
          Sent automatically from your ${escapeHtml(safeBiz)} Contact page. Hit <strong>Reply</strong> in your email client to respond directly to ${escapeHtml(inquiry.name)}.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject,
    text: textLines.join('\n'),
    html,
  };
}

export async function sendInquiryEmail(
  inquiry: InquiryItem,
  opts: {
    businessName: string;
    siteContactEmail?: string;
    adminUrl?: string;
  },
): Promise<{ status: InquiryEmailStatus; recipient: string; sentAt?: string; error?: string }> {
  const recipient = resolveRecipient(opts.siteContactEmail);
  const smtp = getSmtpSettings();
  if (!smtp.configured) {
    return {
      status: 'not_configured',
      recipient,
      error: 'Email delivery credentials (SMTP_USER / SMTP_PASS) are not configured yet.',
    };
  }

  const transport = createTransport();
  if (!transport) {
    return {
      status: 'not_configured',
      recipient,
      error: 'Email transport is not configured.',
    };
  }

  const { subject, text, html } = buildFormattedInquiryEmail(
    inquiry,
    opts.businessName,
    opts.adminUrl,
  );
  const fromName = cleanHeader(opts.businessName || 'K-Town Wholesale', 80).replace(/["<>]/g, '');

  try {
    await transport.sendMail({
      from: `"${fromName}" <${smtp.sender}>`,
      to: recipient,
      replyTo: EMAIL_RE.test(inquiry.email) ? cleanHeader(inquiry.email, 160) : undefined,
      subject,
      text,
      html,
    });
    return {
      status: 'sent',
      recipient,
      sentAt: new Date().toISOString(),
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Unable to send email';
    // Return concise non-sensitive message
    const safeMsg = rawMsg.replace(/[\r\n]+/g, ' ').slice(0, 180);
    console.error('[email] Inquiry delivery failed:', safeMsg);
    return {
      status: 'failed',
      recipient,
      error: 'Email delivery failed. Check SMTP_HOST, SMTP_USER, and SMTP_PASS (Gmail App Password).',
    };
  }
}

export async function sendTestEmail(opts: {
  businessName: string;
  siteContactEmail?: string;
  adminUrl?: string;
}): Promise<{ ok: boolean; recipient: string; error?: string }> {
  const sample: InquiryItem = {
    id: 'inq-test0001',
    name: 'Test Notification',
    businessName: opts.businessName,
    email: resolveRecipient(opts.siteContactEmail),
    phone: '865-625-4097',
    inquiryType: 'Email Delivery Test',
    productRef: 'SMTP Check',
    message:
      'This is a test message confirming that inquiries submitted on your Contact page will be formatted and delivered cleanly to this inbox.',
    ageConfirmed: true,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  const result = await sendInquiryEmail(sample, opts);
  return {
    ok: result.status === 'sent',
    recipient: result.recipient,
    error: result.error,
  };
}
