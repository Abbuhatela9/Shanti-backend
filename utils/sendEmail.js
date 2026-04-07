import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config();

// 🔑 Set API Key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendEmail = async (to, subject, text) => {
  const msg = {
    to, // receiver email
    from: process.env.EMAIL_FROM, // verified sender
    subject,
    text,
  };
  console.log("Email payload:", msg); // For debugging purposes, remove in production

  try {
    await sgMail.send(msg);
    console.log("Email sent successfully");
  } catch (error) {
    console.error("SendGrid Error:", error.response?.body || error.message);
    throw new Error("Email sending failed");
  }
};