import type { Metadata } from "next";
import Link from "next/link";
import { FeedbackForm } from "@/components/site/feedback-form";
import { SiteShell } from "@/components/site/site-shell";
import styles from "@/components/site/site.module.css";
import { FEEDBACK_ITEMS, type FeedbackItem, type FeedbackType } from "@/content/feedback";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Feedback tracker",
  description:
    "Bug reports and feature requests from Undrive users, and what we did about each one. Send yours.",
  alternates: { canonical: "/feedback" },
};

const TYPE: Record<FeedbackType, { label: string; className?: string }> = {
  bug: { label: "Bug", className: styles.kindFixed },
  feature: { label: "Feature", className: styles.kindNew },
  improvement: { label: "Improvement" },
};

const DAY = 24 * 60 * 60 * 1000;

function formatDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function statusText(item: FeedbackItem) {
  if (item.status === "reported") return "Reported";
  if (item.status === "in-progress") return "In progress";
  if (!item.resolvedOn) return "Released";
  const days = Math.max(
    0,
    Math.round((Date.parse(item.resolvedOn) - Date.parse(item.reportedOn)) / DAY)
  );
  return days === 0 ? "Fixed same day" : `Fixed in ${days} day${days === 1 ? "" : "s"}`;
}

export default function FeedbackPage() {
  return (
    <SiteShell current="/feedback">
      <section className={styles.hero}>
        <h1 className={styles.title}>
          You asked. <span className={styles.titleAccent}>We built it.</span>
        </h1>
        <p className={styles.lede}>
          Every bug report and feature request from Undrive users, and what we did
          about it. Shipped changes land in <Link href="/changelog">What&apos;s new</Link>.
        </p>
      </section>

      <div className={styles.timeline}>
        {FEEDBACK_ITEMS.length === 0 ? (
          <div className={styles.empty}>
            <h2 className={styles.heading}>Suspiciously quiet.</h2>
            <p>
              Nothing here yet. Undrive is new, so the first report on this page
              could be yours. Hidden files, visible feedback.
            </p>
          </div>
        ) : (
          FEEDBACK_ITEMS.map((item) => (
            <article key={item.title} className={styles.entry}>
              <div className={styles.entryMeta}>
                <time className={styles.label} dateTime={item.reportedOn}>
                  {formatDay(item.reportedOn)}
                </time>
                <span
                  className={cn(styles.badge, item.status !== "released" && styles.badgeQuiet)}
                >
                  {statusText(item)}
                </span>
                {item.version && (
                  <Link className={styles.label} href={`/changelog#v${item.version}`}>
                    v{item.version}
                  </Link>
                )}
              </div>
              <div>
                <span className={cn(styles.kind, TYPE[item.type].className)}>
                  {TYPE[item.type].label} · {item.source}
                </span>
                <h2 className={styles.summary}>{item.title}</h2>
                <p className={styles.quote}>&ldquo;{item.feedback}&rdquo;</p>
                {item.resolution && (
                  <div className={styles.change}>
                    <span className={styles.kind}>
                      {item.status === "released" ? "What we did" : "What we're doing"}
                    </span>
                    <p>{item.resolution}</p>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <section id="send" className={styles.formSection} aria-labelledby="send-heading">
        <div className={styles.formIntro}>
          <h2 id="send-heading" className={styles.heading}>
            Something broken, or missing?
          </h2>
          <p>
            Tell us. Leave your email if you&apos;d like to hear back when it&apos;s
            fixed or built.
          </p>
        </div>
        <FeedbackForm />
      </section>
    </SiteShell>
  );
}
