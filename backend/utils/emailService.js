const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: Number(process.env.SMTP_PORT || 2525),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'user',
    pass: process.env.SMTP_PASS || 'pass',
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_HOST) {
    return { sent: false, message: 'Email disabled because SMTP config is missing.' };
  }

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'crm@local.dev',
    to,
    subject,
    html,
  });

  return { sent: true, messageId: info.messageId };
};

module.exports = { sendEmail };
