const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to, subject, html
  })
}

exports.sendCircularAlert = async (
  to, regulator, title
) => {
  await sendEmail(
    to,
    '[BFSI] New ' + regulator + ' Circular: ' + title,
    '<h2>New ' + regulator + ' Circular</h2><p>' + title + '</p>'
  )
}

exports.sendDeadlineAlert = async (
  to, title, deadline, daysLeft
) => {
  await sendEmail(
    to,
    '[BFSI] Deadline in ' + daysLeft + ' day(s): ' + title,
    '<h2>Deadline Alert</h2><p>' + title + '</p>'
  )
}

exports.sendAnomalyAlert = async (to, txnId, score) => {
  await sendEmail(
    to,
    '[BFSI] Critical Anomaly: Transaction ' + txnId,
    '<h2>Critical Anomaly</h2><p>Score: ' + score + '/100</p>'
  )
}
