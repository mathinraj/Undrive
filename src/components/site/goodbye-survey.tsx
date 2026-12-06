"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { EMAIL_PATTERN, sendFeedback } from "@/lib/emailjs";
import styles from "./site.module.css";

const REASONS = [
  {
    value: "Not sure how it works",
    question: "What was confusing?",
    nudge: (
      <>
        Fair. The short version: your files sit in a hidden folder inside your own
        Google Drive, and only Undrive can open it.{" "}
        <Link href="/#how-it-works">The slightly longer version</Link>.
      </>
    ),
  },
  {
    value: "Missing a feature I need",
    question: "Which feature were you looking for?",
    nudge: (
      <>
        We build what people ask for. <Link href="/#roadmap">See what&apos;s coming</Link>,
        then tell us what&apos;s missing below.
      </>
    ),
  },
  {
    value: "Something broke",
    question: "What went wrong?",
    nudge: (
      <>
        Sorry about that. Describe what happened below and leave your email, and
        we&apos;ll tell you when it&apos;s fixed.
      </>
    ),
  },
  {
    value: "Privacy concerns",
    question: "What worried you?",
    nudge: (
      <>
        <strong>The honest answer:</strong> files are hidden from Drive but not
        encrypted yet, so Google stores the raw data. End-to-end encryption is the
        next phase. Undrive itself never stores or sees your files.
      </>
    ),
  },
  {
    value: "Waiting for the Android app",
    question: "Anything you'd want it to do?",
    nudge: (
      <>
        Very reasonable. It&apos;s still hiding, even from us. It comes out in the
        first quarter of 2027.
      </>
    ),
  },
  {
    value: "Something else",
    question: "What made you leave?",
    nudge: <>We&apos;re all ears. Anything that would bring you back helps.</>,
  },
];

type Status = "idle" | "sending" | "sent" | "error";

export function GoodbyeSurvey() {
  const id = useId();
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const selected = REASONS.find((r) => r.value === reason);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const detail = String(data.get("detail") ?? "").trim();
    setStatus("sending");
    try {
      await sendFeedback({
        category: "Goodbye survey",
        message: `Reason: ${reason}\n\n${selected?.question ?? "Details"}\n${detail || "None provided"}`,
        email: String(data.get("email") ?? "").trim(),
      });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.thanks} role="status">
        <h3>Thank you. Truly.</h3>
        <p>Your files stay hidden either way. The door&apos;s always open.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>What&apos;s the main reason?</legend>
        <div className={styles.choices}>
          {REASONS.map((r) => (
            <label key={r.value} className={styles.choice}>
              <input
                type="radio"
                name="reason"
                value={r.value}
                required
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
              />
              <span>{r.value}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {selected && <p className={styles.nudge}>{selected.nudge}</p>}

      <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor={`${id}-detail`}>
          {selected?.question ?? "Tell us more"} (optional)
        </label>
        <textarea
          id={`${id}-detail`}
          name="detail"
          className={styles.textarea}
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
          Only if you&apos;d like a reply. We won&apos;t use it for anything else.
        </p>
      </div>

      <div role="status" aria-live="polite">
        {status === "error" && (
          <p className={styles.errorText}>That didn&apos;t send. Please try again in a moment.</p>
        )}
      </div>

      <div>
        <button type="submit" className={styles.cta} disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
