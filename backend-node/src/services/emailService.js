const nodemailer = require('nodemailer')

// ── Transporter ──────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
})

const smtpConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS)

// ── Send or Mock ─────────────────────────────────────────────────
async function sendEmail(mailOptions) {
  if (smtpConfigured) {
    await transporter.sendMail(mailOptions)
    return { sent: true, message: 'Email sent successfully.' }
  } else {
    console.log('📧 [MOCK EMAIL]')
    console.log('   To:      ', mailOptions.to)
    console.log('   Subject: ', mailOptions.subject)
    return { sent: false, message: 'Mock email logged. Add SMTP_USER and SMTP_PASS in .env to send real emails.' }
  }
}

// ── Anomaly Alert ─────────────────────────────────────────────────
async function sendAnomalyAlert({ to, transaction_id, amount, risk_level, explanations }) {
  const mailOptions = {
    from: process.env.SMTP_USER || 'bfsi@compliance.com',
    to: to,
    subject: `🚨 BFSI Alert: ${risk_level} Risk Anomaly Detected`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#dc2626;color:white;padding:20px;border-radius:8px 8px 0 0;">
          <h2 style="margin:0;">🚨 Anomaly Detected</h2>
          <p style="margin:5px 0 0 0;opacity:0.9;">BFSI Compliance Intelligence Platform</p>
        </div>
        <div style="background:#f9fafb;padding:20px;border:1px solid #e5e7eb;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:8px;font-weight:bold;color:#374151;">Transaction ID:</td>
              <td style="padding:8px;">${transaction_id}</td>
            </tr>
            <tr style="background:white;">
              <td style="padding:8px;font-weight:bold;color:#374151;">Amount:</td>
              <td style="padding:8px;">Rs. ${Number(amount).toLocaleString('en-IN')}</td>
            </tr>
            <tr>
              <td style="padding:8px;font-weight:bold;color:#374151;">Risk Level:</td>
              <td style="padding:8px;">
                <span style="background:${risk_level === 'HIGH' ? '#fee2e2' : '#fef3c7'};
                             color:${risk_level === 'HIGH' ? '#dc2626' : '#d97706'};
                             padding:4px 8px;border-radius:4px;font-weight:bold;">
                  ${risk_level}
                </span>
              </td>
            </tr>
            <tr style="background:white;">
              <td style="padding:8px;font-weight:bold;color:#374151;">Reasons:</td>
              <td style="padding:8px;">
                ${(explanations || []).map(e => `• ${e}`).join('<br>')}
              </td>
            </tr>
          </table>
          <div style="margin-top:20px;padding:12px;background:#fff7ed;
                      border-radius:6px;border-left:4px solid #f97316;">
            <strong>Action Required:</strong> Review this transaction in the Anomaly Monitor.
          </div>
        </div>
        <div style="background:#1e40af;color:white;padding:12px 20px;
                    border-radius:0 0 8px 8px;font-size:12px;">
          BFSI Compliance Intelligence Platform · Auto-generated alert
        </div>
      </div>
    `
  }
  return sendEmail(mailOptions)
}

// ── Task Reminder ─────────────────────────────────────────────────
async function sendTaskReminder({ to, task_title, due_date, priority }) {
  const mailOptions = {
    from: process.env.SMTP_USER || 'bfsi@compliance.com',
    to: to,
    subject: `⏰ Task Due Soon: ${task_title}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#1e40af;color:white;padding:20px;border-radius:8px 8px 0 0;">
          <h2 style="margin:0;">⏰ Task Deadline Reminder</h2>
          <p style="margin:5px 0 0 0;opacity:0.9;">BFSI Compliance Intelligence Platform</p>
        </div>
        <div style="background:#f9fafb;padding:20px;border:1px solid #e5e7eb;">
          <p style="color:#374151;font-size:16px;">The following compliance task is due soon:</p>
          <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;">
            <h3 style="margin:0 0 8px 0;color:#1e40af;">${task_title}</h3>
            <p style="margin:0;color:#6b7280;">Due Date: <strong>${due_date}</strong></p>
            <p style="margin:4px 0 0 0;color:#6b7280;">Priority:
              <span style="font-weight:bold;
                           color:${priority === 'high' ? '#dc2626' : '#d97706'};">
                ${(priority || '').toUpperCase()}
              </span>
            </p>
          </div>
          <div style="margin-top:16px;padding:12px;background:#eff6ff;border-radius:6px;">
            Please log in to the platform to update the task status.
          </div>
        </div>
        <div style="background:#1e40af;color:white;padding:12px 20px;
                    border-radius:0 0 8px 8px;font-size:12px;">
          BFSI Compliance Intelligence Platform · Auto-generated reminder
        </div>
      </div>
    `
  }
  return sendEmail(mailOptions)
}

// ── Report Ready ──────────────────────────────────────────────────
async function sendReportReady({ to, report_title, report_type }) {
  const mailOptions = {
    from: process.env.SMTP_USER || 'bfsi@compliance.com',
    to: to,
    subject: `📊 Report Ready: ${report_title}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <div style="background:#059669;color:white;padding:20px;border-radius:8px 8px 0 0;">
          <h2 style="margin:0;">📊 Report Ready</h2>
          <p style="margin:5px 0 0 0;opacity:0.9;">BFSI Compliance Intelligence Platform</p>
        </div>
        <div style="background:#f9fafb;padding:20px;border:1px solid #e5e7eb;">
          <p style="color:#374151;">Your compliance report has been generated:</p>
          <div style="background:white;padding:16px;border-radius:8px;border:1px solid #e5e7eb;">
            <h3 style="margin:0 0 8px 0;color:#059669;">${report_title}</h3>
            <p style="margin:0;color:#6b7280;">Type: ${report_type}</p>
          </div>
          <div style="margin-top:16px;padding:12px;background:#ecfdf5;border-radius:6px;">
            Log in to the platform to view and download your report.
          </div>
        </div>
        <div style="background:#1e40af;color:white;padding:12px 20px;
                    border-radius:0 0 8px 8px;font-size:12px;">
          BFSI Compliance Intelligence Platform · Auto-generated notification
        </div>
      </div>
    `
  }
  return sendEmail(mailOptions)
}

module.exports = { sendAnomalyAlert, sendTaskReminder, sendReportReady }