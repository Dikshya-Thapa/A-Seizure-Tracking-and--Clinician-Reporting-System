const nodemailer = require("nodemailer");

const port = Number(process.env.EMAIL_PORT);

// One transporter for the whole server, so a connection is not opened for every email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port,
  secure: port === 465, // 465 uses TLS from the start, 587 upgrades with STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // Fail fast when the mail server cannot be reached
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

const sendEmail = async ({ to, subject, text, html, attachments }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
    attachments,
  });
};

module.exports = sendEmail;