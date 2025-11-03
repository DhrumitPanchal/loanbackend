import dotenv from "dotenv";
dotenv.config();
import nodemailer from "nodemailer";
const HOST = process.env.EMAIL_HOST;
const PORT = process.env.EMAIL_PORT;
const USER = process.env.EMAIL_USER;
const PASSWORD = process.env.EMAIL_PASS;

console.log("=============>", {
  HOST,
  PORT,
  USER,
  PASSWORD,
});
let transporter = nodemailer.createTransport({
  host: HOST, // Correct SMTP server
  port: PORT, // SMTP port (use 465 for SSL, 587 for STARTTLS)
  secure: false, // Use STARTTLS
  auth: {
    user: USER,
    pass: PASSWORD,
  },
});

export { transporter, HOST, PORT, USER, PASSWORD };
