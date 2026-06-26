const EmailLog = require('../models/EmailLog');
const { sendEmail } = require('../utils/emailService');

const sendFollowUpEmail = async (req, res) => {
  try {
    const { leadId, to, subject, message } = req.body;
    const result = await sendEmail({ to, subject, html: `<p>${message}</p>` });

    await EmailLog.create({
      to,
      subject,
      body: message,
      status: result.sent ? 'sent' : 'failed',
      leadId: leadId || null,
    });

    res.json({ success: result.sent, message: result.sent ? 'Email sent' : result.message });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error sending email' });
  }
};

module.exports = { sendFollowUpEmail };
