import nodemailer from "nodemailer";

// Forgot-password OTP emails go out through a Gmail account using an
// "app password" (not the account's normal password — see .env.example).
// If these aren't configured, we log instead of sending so local/dev
// setups don't crash — the OTP is still written to the server log so
// you can test the flow without real email.
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) return null;

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
  return transporter;
}

export async function sendOtpEmail({ to, name, otp, purpose }) {
  const subject = "Your password reset code — Spoken English Bootcamp";
  const text = `Hi ${name},\n\nYour password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you didn't request this, you can safely ignore this email.\n\n— Spoken English Bootcamp`;

  const t = getTransporter();
  if (!t) {
    // No email credentials configured — fall back to a server log so the
    // flow can still be tested locally.
    console.warn(
      `[mailer] EMAIL_USER/EMAIL_APP_PASSWORD not set — would have emailed OTP ${otp} to ${to} (${purpose})`
    );
    return;
  }

  await t.sendMail({
    from: `"Spoken English Bootcamp" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
}
