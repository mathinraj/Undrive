import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Undrive: Your Drive, unseen. Hidden storage in your own Google Drive.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563EB"/><stop offset="1" stop-color="#0F1D4A"/></linearGradient></defs><rect x="16" y="16" width="480" height="480" rx="96" fill="url(#g)"/><path d="M118 170v-20c0-14 11-24 24-24h66l34 34h132c14 0 24 10 24 24v0H118z" fill="rgba(255,255,255,0.1)"/><rect x="118" y="170" width="276" height="196" rx="18" fill="rgba(255,255,255,0.06)" stroke="white" stroke-width="16" stroke-linejoin="round"/><path d="M118 186v-22c0-14 11-24 24-24h66l34 34" fill="none" stroke="white" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(256,278)"><path d="M-54 0c0 0 22-32 54-32s54 32 54 32-22 32-54 32-54-32-54-32z" fill="none" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle r="16" fill="white"/><line x1="-38" y1="28" x2="38" y2="-28" stroke="white" stroke-width="14" stroke-linecap="round"/></g></svg>`;

const FILES = [
  "passport-scan.jpg",
  "tax-return-2025.pdf",
  "journal.md",
  "medical-report.pdf",
  "bank-statements",
  "offer-letter.pdf",
  "wedding-vows-draft.docx",
  "passwords-old.txt",
  "therapy-notes.md",
  "lease-agreement.pdf",
  "surprise-party-list.xlsx",
  "love-letters",
];

const TAGLINE = "Hidden storage inside your own Google Drive. Free.";
const DOMAIN = "undrive-app.vercel.app";

type Weight = 400 | 600 | 700 | 900;

async function loadGoogleFont(name: string, family: string, text: string) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`)
    ).text();
    const faces = [...css.matchAll(/font-weight: (\d+);[^}]*?src: url\((.+?)\) format\('(?:opentype|truetype)'\)/g)];
    return await Promise.all(
      faces.map(async ([, weight, url]) => ({
        name,
        data: await (await fetch(url)).arrayBuffer(),
        weight: Number(weight) as Weight,
        style: "normal" as const,
      }))
    );
  } catch {
    return [];
  }
}

export default async function OgImage() {
  const bodyText = ["Undrive", "Your Drive,", TAGLINE, DOMAIN, ...FILES].join("");
  const [geist, archivo] = await Promise.all([
    loadGoogleFont("Geist", "Geist:wght@400;600;700", bodyText),
    loadGoogleFont("Archivo", "Archivo:wdth,wght@72,900", "UNSEEN."),
  ]);
  const hasArchivo = archivo.length > 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "#0b0d12",
          position: "relative",
          fontFamily: geist.length ? "Geist" : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexWrap: "wrap",
            alignContent: "center",
            gap: "4px 26px",
            padding: "0 0 80px",
            fontSize: 46,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#171b26",
          }}
        >
          {FILES.map((name, i) => (
            <span key={name} style={{ color: i === 2 || i === 4 || i === 5 ? "#8fa3d9" : undefined }}>
              {name}
            </span>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "radial-gradient(circle 320px at 78% 30%, rgba(91,134,255,0.22), rgba(11,13,18,0) 70%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img
            src={`data:image/svg+xml,${encodeURIComponent(LOGO)}`}
            width={44}
            height={44}
            alt=""
          />
          <span style={{ fontSize: 30, fontWeight: 700, color: "#eceae4", letterSpacing: "-0.02em" }}>
            Undrive
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 52, fontWeight: 600, color: "#9ea2ae", letterSpacing: "-0.03em" }}>
            Your Drive,
          </span>
          <span
            style={{
              fontFamily: hasArchivo ? "Archivo" : undefined,
              fontSize: hasArchivo ? 250 : 190,
              fontWeight: 900,
              lineHeight: 0.86,
              letterSpacing: "-0.05em",
              color: "#eceae4",
              marginLeft: -6,
            }}
          >
            UNSEEN.
          </span>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 26,
              fontSize: 24,
              color: "#9ea2ae",
            }}
          >
            <span>{TAGLINE}</span>
            <span style={{ color: "#5b86ff" }}>{DOMAIN}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: geist.length || hasArchivo ? [...geist, ...archivo] : undefined,
    }
  );
}
