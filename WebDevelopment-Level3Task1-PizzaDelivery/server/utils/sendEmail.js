const nodemailer = require("nodemailer");
const { SECURE_SMTP_PORT } = require("../constants");

async function sendEmail(to, subject, text) {
  // No SMTP settings: print the email in the terminal instead
  if (!process.env.SMTP_HOST) {
    console.log("---------- EMAIL (SMTP not set, so it is printed here) ----------");
    console.log("To: " + to);
    console.log("Subject: " + subject);
    console.log(text);
    console.log("-----------------------------------------------------------------");
    return;
  }

  const port = Number(process.env.SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: port,
    secure: port === SECURE_SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: to,
    subject: subject,
    text: text
  });
}

module.exports = sendEmail;
