import Link from "next/link";
import { Logo } from "@/components/logo";
import { SignInButton } from "@/components/sign-in-button";
import { cn } from "@/lib/utils";
import { siteFonts } from "./fonts";
import { SiteFooter } from "./site-footer";
import styles from "./site.module.css";

const NAV = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#privacy", label: "Privacy" },
  { href: "/changelog", label: "What's new" },
  { href: "/feedback", label: "Feedback" },
];

interface SiteShellProps {
  current?: string;
  children: React.ReactNode;
}

export function SiteShell({ current, children }: SiteShellProps) {
  return (
    <div className={cn(styles.page, siteFonts)}>
      <div className={styles.grain} aria-hidden="true" />
      <header className={cn(styles.bar, styles.subpageBar)}>
        <Link href="/" className={styles.brand}>
          <Logo size={26} />
          Undrive
        </Link>
        <nav className={styles.navLinks} aria-label="Main navigation">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <SignInButton className={styles.textLink}>Open your vault</SignInButton>
      </header>
      <main className={styles.main}>{children}</main>
      <SiteFooter className={styles.subpageFooter} />
    </div>
  );
}
