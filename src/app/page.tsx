import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { SignInButton } from "@/components/sign-in-button";
import { AuthRedirect } from "@/components/auth-redirect";
import { TorchHero } from "@/components/landing/torch-hero";
import { siteFonts } from "@/components/site/fonts";
import { SiteFooter } from "@/components/site/site-footer";
import site from "@/components/site/site.module.css";
import { CURRENT_VERSION } from "@/content/changelog";
import { AUTHOR, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#faq", label: "FAQ" },
  { href: "/changelog", label: "What's new" },
  { href: "/feedback", label: "Feedback" },
];

const HIDDEN_FILES = [
  "passport-scan.jpg",
  "tax-return-2025.pdf",
  "journal.md",
  "medical-report.pdf",
  "bank-statements",
  "offer-letter.pdf",
  "wedding-vows-draft.docx",
  "aadhaar.png",
  "passwords-old.txt",
  "therapy-notes.md",
  "lease-agreement.pdf",
  "surprise-party-list.xlsx",
  "salary-slips",
  "will-and-testament.pdf",
  "love-letters",
  "insurance-policy.pdf",
  "resume-secret-v4.docx",
  "birth-certificate.jpg",
];

const MOVES = [
  {
    word: "Sign in.",
    desc: "With Google. Undrive asks for one narrow permission and nothing else.",
  },
  {
    word: "Drop.",
    desc: "Drag files in. They go straight from your browser to the hidden folder.",
  },
  {
    word: "Gone.",
    desc: "From Drive, that is. Open Undrive and they're all still there.",
  },
];

const FACTS = [
  {
    term: <code>drive.appdata</code>,
    desc: "The only scope Undrive requests. It can't see or touch your regular Drive files.",
  },
  {
    term: "Nothing in the middle",
    desc: "Files move between your browser and Google. Undrive never stores, logs or processes them.",
  },
  {
    term: "Your own quota",
    desc: "Hidden files use the Google storage you already have. No subscription.",
  },
  {
    term: "PIN lock",
    desc: "An extra lock on this device, for the person who borrows your laptop.",
  },
  {
    term: "7-day trash",
    desc: "Deleted something? Restore it within a week.",
  },
  {
    term: "ZIP export",
    desc: "Take the whole vault with you in one download.",
  },
];

const ROADMAP = [
  {
    name: "End-to-end encryption",
    status: "Next up",
    desc: "AES-256-GCM with a vault password only you know. Zero-knowledge, so not even Google could read your files.",
  },
  {
    name: "Chrome extension",
    status: "Planned",
    desc: "Right-click to send files to your vault, a quick popup, and a shortcut right inside Google Drive.",
  },
  {
    name: "Android app",
    status: "Q1 2027",
    desc: "Currently hiding. More on that in a second.",
    href: "#android",
  },
];

const FAQ_DATA = [
  {
    q: "Can Google see my files?",
    a: "Google stores the raw data. Files are hidden from Drive's interface but not encrypted yet. End-to-end encryption is the next phase.",
  },
  {
    q: "Does this count toward my storage?",
    a: "Yes. Files in the hidden folder use your normal Google Drive quota (15 GB free, or whatever plan you have).",
  },
  {
    q: "Can I see these files in Google Drive?",
    a: "No. The hidden folder doesn't appear in Drive's web UI, mobile apps or desktop sync. Only Undrive can open it.",
  },
  {
    q: "What if I stop using Undrive?",
    a: "Your files stay in the hidden folder. Reconnect anytime, or revoke access in your Google Account settings to delete the hidden data.",
  },
  {
    q: "Is my data safe?",
    a: "As safe as anything in Google Drive. Undrive never stores, logs or processes your files on its servers. Everything happens between your browser and Google's API.",
  },
];

export default function LandingPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_DATA.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Undrive",
    headline: "Your Drive, unseen.",
    description:
      "Hidden file storage inside your own Google Drive. Invisible from Drive UI, accessible only through Undrive.",
    url: SITE_URL,
    image: `${SITE_URL}/opengraph-image`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires a modern browser with JavaScript and a Google account",
    softwareVersion: CURRENT_VERSION,
    releaseNotes: `${SITE_URL}/changelog`,
    author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Hidden storage in Google Drive's appDataFolder, invisible in Drive's web UI, search, mobile apps and desktop sync",
      "Only the drive.appdata permission, so regular Drive files stay out of reach",
      "Files transfer directly between the browser and Google, with no Undrive server in between",
      "Uses your existing Google Drive storage quota",
      "Folders you can nest, move, copy and rename",
      "Image and PDF preview in the browser",
      "Export the whole vault as a ZIP",
      "PIN lock with auto-lock on the device",
      "Trash with 7-day restore",
      "Light, dark and system themes",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <AuthRedirect />

      <div className={cn(site.page, siteFonts)}>
        <div className={site.grain} aria-hidden="true" />

        <TorchHero className={styles.hero}>
          <div className={styles.inkWall} aria-hidden="true">
            {HIDDEN_FILES.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <div className={cn(styles.inkWall, styles.inkWallLit)} aria-hidden="true">
            {HIDDEN_FILES.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <div className={styles.torchGlow} aria-hidden="true" />

          <div className={site.bar}>
            <Link href="/" className={site.brand}>
              <Logo size={26} />
              Undrive
            </Link>
            <nav className={site.navLinks} aria-label="Main navigation">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <SignInButton className={site.textLink}>Open your vault</SignInButton>
          </div>

          <div className={styles.heroCopy}>
            <a href="#android" className={styles.heroBadge}>
              <span>Q1 2027</span>
              Android app, coming out of hiding
            </a>
            <h1 className={styles.title}>
              <span className={styles.titleSmall}>Your Drive,</span>
              <span className={styles.titleHuge}>unseen.</span>
            </h1>
            <div className={styles.heroFoot}>
              <p>
                Personal files kept in Google Drive&apos;s hidden app folder.
                Invisible in Drive. Right here for you.
              </p>
              <span className={styles.hint} aria-hidden="true">
                <span className={styles.hintFine}>(psst, move your cursor)</span>
                <span className={styles.hintTouch}>(psst, tap around)</span>
              </span>
              <SignInButton className={site.cta}>Open your vault</SignInButton>
            </div>
          </div>
        </TorchHero>

        <main>
          <section className={styles.section} aria-labelledby="statement-heading">
            <h2 id="statement-heading" className={styles.statement}>
              <span className={styles.statementLead}>
                Google Drive shows everything you store.
              </span>
              <span className={styles.almost}>Almost.</span>
            </h2>
            <div className={styles.aside}>
              <p>
                Every Google account has an <strong>appDataFolder</strong>: a
                private space each app gets, hidden from Drive&apos;s web UI,
                search, phone app and desktop sync. Undrive turns it into a
                vault you can actually browse.
              </p>
            </div>
          </section>

          <section id="how-it-works" className={styles.section} aria-label="How it works">
            <ol className={styles.moves}>
              {MOVES.map((move) => (
                <li key={move.word} className={styles.move}>
                  <span className={styles.moveWord}>{move.word}</span>
                  <p>{move.desc}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            id="privacy"
            className={cn(styles.section, styles.facts)}
            aria-labelledby="facts-heading"
          >
            <h2 id="facts-heading" className={styles.heading}>
              Small print, set large.
            </h2>
            <dl>
              {FACTS.map((fact) => (
                <div key={fact.desc} className={styles.fact}>
                  <dt>{fact.term}</dt>
                  <dd>{fact.desc}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            id="roadmap"
            className={cn(styles.section, styles.roadmap)}
            aria-labelledby="roadmap-heading"
          >
            <h2 id="roadmap-heading" className={styles.heading}>
              Coming next.
            </h2>
            <ol>
              {ROADMAP.map((item) => (
                <li key={item.name} className={styles.roadmapItem}>
                  <span className={styles.roadmapName}>{item.name}</span>
                  <span className={styles.roadmapStatus}>{item.status}</span>
                  <p>
                    {item.href ? <a href={item.href}>{item.desc}</a> : item.desc}
                  </p>
                </li>
              ))}
            </ol>
            <p className={styles.roadmapNote}>
              Want something else? <Link href="/feedback#send">Ask for it</Link>.
            </p>
          </section>

          <section
            id="android"
            className={cn(styles.section, styles.android)}
            aria-labelledby="android-heading"
          >
            <h2 id="android-heading" className={styles.androidWord}>
              Android
              <span className={styles.redact}>In hiding until Q1 2027</span>
            </h2>
            <div className={styles.androidCopy}>
              <div>
                <p>
                  Our Android app is so well hidden, even our developers keep
                  losing it. It comes out of hiding in the first quarter of 2027.
                </p>
                <small>
                  Until then, Undrive works in your phone&apos;s browser. Very
                  discreetly.
                </small>
              </div>
            </div>
          </section>

          <section
            id="faq"
            className={cn(styles.section, styles.faq)}
            aria-labelledby="faq-heading"
          >
            <h2 id="faq-heading" className={styles.heading}>
              Fair questions.
            </h2>
            {FAQ_DATA.map((faq, i) => (
              <details key={faq.q} open={i === 0}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </section>
        </main>

        <section className={styles.close} aria-label="Get started">
          <p>That&apos;s everything. No more big words.</p>
          <SignInButton className={styles.finalLink}>Open your vault</SignInButton>
          <SiteFooter className={styles.closeFooter} />
        </section>
      </div>
    </>
  );
}
