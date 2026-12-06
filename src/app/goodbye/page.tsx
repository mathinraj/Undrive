import type { Metadata } from "next";
import Link from "next/link";
import { SignInButton } from "@/components/sign-in-button";
import { GoodbyeSurvey } from "@/components/site/goodbye-survey";
import { SiteShell } from "@/components/site/site-shell";
import styles from "@/components/site/site.module.css";

export const metadata: Metadata = {
  title: "Signed out",
  robots: { index: false, follow: true },
};

export default function GoodbyePage() {
  return (
    <SiteShell>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          Signed out. <span className={styles.titleAccent}>Files still hidden.</span>
        </h1>
        <p className={styles.lede}>
          Your vault stays tucked away in your Google Drive until you come back.
          Nobody else can see it while you&apos;re gone.
        </p>
        <div className={styles.actions}>
          <SignInButton className={styles.cta}>Open your vault</SignInButton>
          <Link href="/" className={styles.ghostButton}>
            Back to home
          </Link>
        </div>
      </section>

      <section className={styles.formSection} aria-labelledby="survey-heading">
        <div className={styles.formIntro}>
          <h2 id="survey-heading" className={styles.heading}>
            Leaving for good?
          </h2>
          <p>
            Tell us why in a few seconds. It&apos;s optional, and it decides what we
            build next.
          </p>
        </div>
        <GoodbyeSurvey />
      </section>
    </SiteShell>
  );
}
