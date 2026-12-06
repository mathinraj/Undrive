import Link from "next/link";
import { Logo } from "@/components/logo";
import { CURRENT_VERSION } from "@/content/changelog";
import { AUTHOR } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./site.module.css";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn(styles.footer, className)}>
      <Link href="/" className={styles.footerBrand}>
        <Logo size={20} />
        Undrive
      </Link>
      <nav className={styles.footerLinks} aria-label="Footer">
        <Link href="/#faq">FAQ</Link>
        <Link href="/changelog">What&apos;s new</Link>
        <Link href="/feedback">Feedback tracker</Link>
        <Link href="/feedback#send">Send feedback</Link>
      </nav>
      <p className={styles.footerMeta}>
        <span>
          Made by{" "}
          <a href={AUTHOR.url} target="_blank" rel="noopener">
            {AUTHOR.name}
          </a>
        </span>
        <Link href="/changelog">v{CURRENT_VERSION}</Link>
        <span>&copy; {new Date().getFullYear()}</span>
      </p>
    </footer>
  );
}
