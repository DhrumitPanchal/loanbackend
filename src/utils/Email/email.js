import { EmailConfig } from "../../config/index.js";
import dotenv from "dotenv";
dotenv.config();

function sendEmail(to, subject, message) {
  console.log({
    from: process.env.EMAIL_FROM,
    to: to,
    subject: subject,
    html: message,
  });
  EmailConfig.transporter
    .sendMail({
      from: process.env.EMAIL_FROM,
      to: to,
      subject: subject,
      html: message,
    })
    .then(() => {
      console.log(`Email sent to ${to} with subject "${subject}"`);
    })
    .catch((error) => {
      console.error(`Failed to send email to ${to}:`, error);
      throw error;
    });
}
export { sendEmail };
// `<p>Hello ${user.name},</p><p>Please <a href="${resetLink}">click here</a> to reset your password.</p>`
