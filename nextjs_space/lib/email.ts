import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SES_SMTP_HOST,
  port: Number(process.env.SES_SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SES_SMTP_USER,
    pass: process.env.SES_SMTP_PASS,
  },
})

interface SendEmailParams {
  to: string[]
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const fromEmail = process.env.SES_FROM_EMAIL || 'noreply@example.com'

  const info = await transporter.sendMail({
    from: `"Pentagon Infosec" <${fromEmail}>`,
    to: to.join(', '),
    subject,
    html,
  })

  return info
}

export function buildExpiryEmailHtml(params: {
  certificateName: string
  clientName: string
  certificateNumber: string
  expiryDate: string
  daysRemaining: number
  issuingAuthority: string
}) {
  const { certificateName, clientName, certificateNumber, expiryDate, daysRemaining, issuingAuthority } = params
  const urgencyColor = daysRemaining <= 3 ? '#DC2626' : daysRemaining <= 15 ? '#F97316' : '#EAB308'
  const urgencyText = daysRemaining <= 0 ? 'EXPIRED' : daysRemaining <= 3 ? 'CRITICAL' : daysRemaining <= 15 ? 'URGENT' : 'UPCOMING'

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background-color:#1a1a2e;padding:24px;text-align:center;">
              <h1 style="color:#FF6B35;margin:0;font-size:24px;">Pentagon Infosec</h1>
              <p style="color:#9ca3af;margin:4px 0 0;font-size:14px;">Certificate Expiry Alert</p>
            </td>
          </tr>
          <!-- Urgency Badge -->
          <tr>
            <td style="padding:24px 24px 0;text-align:center;">
              <span style="display:inline-block;background-color:${urgencyColor};color:#ffffff;padding:6px 16px;border-radius:20px;font-size:13px;font-weight:bold;letter-spacing:1px;">
                ⚠ ${urgencyText} — ${daysRemaining <= 0 ? 'Certificate has expired!' : daysRemaining + ' day' + (daysRemaining !== 1 ? 's' : '') + ' remaining'}
              </span>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:24px;">
              <p style="color:#374151;font-size:15px;line-height:1.6;margin:0 0 16px;">The following certificate is ${daysRemaining <= 0 ? 'expired' : 'approaching its expiry date'}. Please take action to ensure compliance continuity.</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;">
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;"><strong style="color:#6b7280;font-size:13px;">Certificate</strong><br/><span style="color:#111827;font-size:15px;">${certificateName}</span></td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;"><strong style="color:#6b7280;font-size:13px;">Client</strong><br/><span style="color:#111827;font-size:15px;">${clientName}</span></td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;"><strong style="color:#6b7280;font-size:13px;">Certificate No.</strong><br/><span style="color:#111827;font-size:15px;">${certificateNumber}</span></td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;"><strong style="color:#6b7280;font-size:13px;">Issuing Authority</strong><br/><span style="color:#111827;font-size:15px;">${issuingAuthority}</span></td></tr>
                <tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;"><strong style="color:#6b7280;font-size:13px;">Expiry Date</strong><br/><span style="color:${urgencyColor};font-size:15px;font-weight:bold;">${expiryDate}</span></td></tr>
                <tr><td style="padding:12px 16px;"><strong style="color:#6b7280;font-size:13px;">Days Remaining</strong><br/><span style="color:${urgencyColor};font-size:15px;font-weight:bold;">${daysRemaining <= 0 ? 'EXPIRED' : daysRemaining + ' days'}</span></td></tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;padding:16px 24px;text-align:center;border-top:1px solid #e5e7eb;">
              <p style="color:#9ca3af;font-size:12px;margin:0;">This is an automated notification from Pentagon Infosec Certificate Tracker.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
