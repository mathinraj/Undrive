"use client";

import { useId, useState } from "react";
import { EMAIL_PATTERN, sendFeedback } from "@/lib/emailjs";
import styles from "./site.module.css";

const TYPES = [
  { value: "Bug report", placeholder: "What happened, what you expected, and which browser you use" },
  { value: "Feature idea", placeholder: "What you'd like Undrive to do, and how you'd use it" },
  { value: "Something else", placeholder: "Anything on your mind" },
];

type Status = "idle" | "sending" | "sent" | "error";

export function FeedbackForm() {
  const id = useId();
  const [type, setType] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    setStatus("sending");
    try {
      await sendFeedback({
        category: String(data.get("type")),
        message: String(data.get("message") ?? "").trim(),
        email,
      });
      setSentTo(email);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.thanks} role="status">
        <h3>Got it. Thank you.</h3>
        <p>
          {sentTo
            ? `We'll reply to ${sentTo} once there's news.`
            : "We read every message. Watch this page for what happens next."}
        </p>
      </div>
    );
  }

  const placeholder = TYPES.find((t) => t.value === type)?.placeholder ?? TYPES[2].placeholder;

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>What kind of feedback?</legend>
        <div className={styles.choices}>
          {TYPES.map((t) => (
            <label key={t.value} className={styles.choice}>
              <input
                type="radio"
                name="type"
                value={t.value}
                required
                checked={type === t.value}
                onChange={() => setType(t.value)}
              />
              <span>{t.value}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor={`${id}-message`}>
          Tell us more
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          className={styles.textarea}
          placeholder={placeholder}
          required
          minLength={10}
          maxLength={4000}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor={`${id}-email`}>
          Your email (optional)
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          className={styles.input}
          placeholder="you@example.com"
          autoComplete="email"
          pattern={EMAIL_PATTERN}
          aria-describedby={`${id}-email-hint`}
        />
        <p id={`${id}-email-hint`} className={styles.hintText}>
          Only used to tell you when it&apos;s done. Your message also includes your
          browser and screen size to help us reproduce bugs. Never your files.
        </p>
      </div>

      <div role="status" aria-live="polite">
        {status === "error" && (
          <p className={styles.errorText}>That didn&apos;t send. Please try again in a moment.</p>
        )}
      </div>

      <div>
        <button type="submit" className={styles.cta} disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}
