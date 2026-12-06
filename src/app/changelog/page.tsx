import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/site-shell";
import styles from "@/components/site/site.module.css";
import { CHANGELOG, type ChangeKind } from "@/content/changelog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "What's new",
  description:
    "Every Undrive release, from the first hidden vault to today. New features, improvements and fixes.",
  alternates: { canonical: "/changelog" },
};

const KIND: Record<ChangeKind, { label: string; className?: string }> = {
  new: { label: "New", className: styles.kindNew },
  improved: { label: "Improved" },
  fixed: { label: "Fixed", className: styles.kindFixed },
};

function formatMonth(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function ChangelogPage() {
  return (
    <SiteShell current="/changelog">
      <section className={styles.hero}>
        <h1 className={styles.title}>
          What&apos;s <span className={styles.titleAccent}>new.</span>
        </h1>
        <p className={styles.lede}>
          Every release of Undrive, from the first hidden vault to today. Got an
          idea for the next one? <Link href="/feedback#send">Tell us</Link>.
        </p>
      </section>

      <div className={styles.timeline}>
        {CHANGELOG.map((release, i) => (
          <article
            key={release.version}
            id={`v${release.version}`}
            className={styles.entry}
            aria-labelledby={`v${release.version}-title`}
          >
            <div className={styles.entryMeta}>
              <h2 id={`v${release.version}-title`} className={styles.version}>
                v{release.version}
              </h2>
              <time className={styles.label} dateTime={release.date}>
                {formatMonth(release.date)}
              </time>
              {i === 0 && <span className={styles.badge}>Latest</span>}
            </div>
            <div>
              <p className={styles.summary}>{release.summary}</p>
              <ul className={styles.changes}>
                {release.changes.map((change) => (
                  <li key={change.title} className={styles.change}>
                    <span className={cn(styles.kind, KIND[change.kind].className)}>
                      {KIND[change.kind].label}
                    </span>
                    <div>
                      <h3>{change.title}</h3>
                      <p>{change.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </SiteShell>
  );
}
