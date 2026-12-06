import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/site-shell";
import styles from "@/components/site/site.module.css";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <SiteShell>
      <section className={styles.hero}>
        <p className={styles.label}>404</p>
        <h1 className={styles.title}>
          Hidden <span className={styles.titleAccent}>too well.</span>
        </h1>
        <p className={styles.lede}>
          This page is so well hidden that even we can&apos;t find it. Your files are
          fine, though. They&apos;re hidden on purpose.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.cta}>
            Back to home
          </Link>
          <Link href="/feedback#send" className={styles.ghostButton}>
            Report a broken link
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
