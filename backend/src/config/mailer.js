// Forgot-password OTP emails go out through Brevo's transactional email
// API (https://www.brevo.com) — a free service (300 emails/day) that
// doesn't require using a personal Gmail account. See .env.example for
// how BREVO_API_KEY / EMAIL_FROM get set.
//
// If these aren't configured, we log instead of sending so local/dev
// setups don't crash — the OTP is still written to the server log so
// you can test the flow without real email.
const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export async function sendOtpEmail({ to, name, otp, purpose }) {
  const subject = "Your password reset code — Spoken English Bootcamp";
  const text = `Hi ${name},\n\nYour password reset code is: ${otp}\n\nThis code expires in 10 minutes. If you didn't request this, you can safely ignore this email.\n\n— Spoken English Bootcamp`;

  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.EMAIL_FROM;

  if (!apiKey || !fromEmail) {
    // No email credentials configured — fall back to a server log so the
    // flow can still be tested locally/before Brevo is set up.
    console.warn(
      `[mailer] BREVO_API_KEY/EMAIL_FROM not set — would have emailed OTP ${otp} to ${to} (${purpose})`
    );
    return;
  }

  const res = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Spoken English Bootcamp", email: fromEmail },
      to: [{ email: to, name }],
      subject,
      textContent: text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Brevo send failed (${res.status}): ${body}`);
  }
}
