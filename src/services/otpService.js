// Sends a one-time code by email through EmailJS (https://www.emailjs.com), which works
// from the browser. Without the three VITE_EMAILJS_* values (see .env.example) it runs in
// "demo mode" and shows the code on screen instead of emailing it.
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const emailConfigured = Boolean(SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY);

export const generateOtp = () =>
  String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

export async function sendOtpEmail({ toEmail, toName, otp, collegeName }) {
  if (!emailConfigured) return { ok: true, demo: true };

  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: {
          to_email: toEmail,
          to_name: toName,
          otp_code: otp,
          college: collegeName,
          expires_in: "10 minutes",
          // Aliases so EmailJS's built-in "One-Time Password" template also works unchanged.
          email: toEmail,
          passcode: otp,
          time: new Date(Date.now() + 10 * 60 * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      }),
    });
    if (!response.ok) console.error("EmailJS could not send the email:", response.status, await response.text());
    return { ok: response.ok, demo: false };
  } catch {
    return { ok: false, demo: false };
  }
}
