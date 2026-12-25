import { CURRENT_VERSION } from "@/content/changelog";

// EmailJS public credentials are designed to ship in client code.
const EMAILJS_SERVICE_ID = "service_em2o2a6";
const EMAILJS_TEMPLATE_ID = "template_6595ut4";
const EMAILJS_PUBLIC_KEY = "R2Yro3gG1FbXS9fJm";
const FEEDBACK_URL = "https://mailrio.vercel.app/api/feedback";

export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";

interface FeedbackEmail {
  category: string;
  message: string;
  email?: string;
}

function clientDetails() {
  return [
    "── Details ──",
    `Undrive: v${CURRENT_VERSION}`,
    `Page: ${window.location.pathname}`,
    `Language / time zone: ${navigator.language} · ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
    `Screen: ${screen.width}×${screen.height} @${window.devicePixelRatio}x`,
    `User agent: ${navigator.userAgent}`,
  ].join("\n");
}

export async function sendFeedback({ category, message, email }: FeedbackEmail) {
  // Mailr runs alongside EmailJS during the transition; its failures only log.
  fetch(FEEDBACK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      app: "undrive-web",
      type: "feedback",
      message: `[${category}]\n${message}\n\n${clientDetails()}`,
      email: email ?? "",
      website: "",
    }),
  }).catch((e) => console.warn("Mailr relay failed", e));
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        from_email: email || "Not provided",
        category: `Undrive · ${category}`,
        message: `${message}\n\nReply to: ${email || "No email given"}\n\n${clientDetails()}`,
        timestamp: new Date().toISOString(),
        version: `Undrive v${CURRENT_VERSION}`,
      },
    }),
  });
  if (!res.ok) throw new Error(`EmailJS responded ${res.status}`);
}
