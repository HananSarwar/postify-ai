import nodemailer from 'nodemailer'

// Without SMTP settings (local dev) the email is printed to the console instead
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null

export const sendMail = async (to, subject, html) => {
  if (!transporter) {
    console.log(`[mail] To: ${to} | ${subject}\n${html}`)
    return
  }
  await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html })
}
