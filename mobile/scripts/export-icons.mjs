// Exports Undrive mobile branding PNGs from the geometry of ../public/logo.svg using headless Chrome.
// Usage (from mobile/): node scripts/export-icons.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const mobileRoot = resolve(fileURLToPath(import.meta.url), '..', '..');
const outDir = join(mobileRoot, 'assets', 'images');
mkdirSync(outDir, { recursive: true });

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const browser = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!browser) {
  throw new Error('Could not find Chrome or Edge binary for SVG rasterization.');
}

// Shared folder + eye-off mark directly matching ../public/logo.svg (centered around 256,246).
const GRADIENT_DEFS = `
  <defs>
    <linearGradient id="undriveBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563EB"/>
      <stop offset="100%" stop-color="#0F1D4A"/>
    </linearGradient>
    <filter id="undriveShadow">
      <feDropShadow dx="0" dy="5" stdDeviation="8" flood-color="#000" flood-opacity="0.45"/>
    </filter>
  </defs>`;

const MARK_GROUP = (opts = { fill: true, shadow: true }) => `
  <g${opts.shadow ? ' filter="url(#undriveShadow)"' : ''}>
    ${opts.fill ? `<path d="M118 170v-20c0-14 11-24 24-24h66l34 34h132c14 0 24 10 24 24v0H118z" fill="rgba(255,255,255,0.12)"/>` : ''}
    <rect x="118" y="170" width="276" height="196" rx="18"
          fill="${opts.fill ? 'rgba(255,255,255,0.06)' : 'none'}" stroke="white" stroke-width="16" stroke-linejoin="round"/>
    <path d="M118 186v-22c0-14 11-24 24-24h66l34 34"
          fill="none" stroke="white" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
  </g>
  <g transform="translate(256,278)">
    <path d="M-54 0c0 0 22-32 54-32s54 32 54 32-22 32-54 32-54-32-54-32z"
          fill="none" stroke="white" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="0" r="16" fill="white" opacity="0.95"/>
    <line x1="-38" y1="28" x2="38" y2="-28" stroke="white" stroke-width="14" stroke-linecap="round"/>
  </g>`;

function wrapSvg(size, body) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
  svg { display: block; width: ${size}px; height: ${size}px; }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
  ${body}
</svg>
</body>
</html>`;
}

// Note: Android adaptive icons mask the outer ~18% on each side (safe circle diameter = 66%).
const TARGETS = [
  {
    name: 'icon.png',
    size: 1024,
    html: wrapSvg(1024, `${GRADIENT_DEFS}<rect width="512" height="512" fill="url(#undriveBg)"/>${MARK_GROUP({ fill: true, shadow: true })}`),
  },
  {
    name: 'android-icon-background.png',
    size: 432,
    html: wrapSvg(432, `${GRADIENT_DEFS}<rect width="512" height="512" fill="url(#undriveBg)"/>`),
  },
  {
    name: 'android-icon-foreground.png',
    size: 432,
    // Scale 0.72 centered around (256,256) so folder corners sit comfortably inside the adaptive safe zone.
    html: wrapSvg(432, `${GRADIENT_DEFS}<g transform="translate(256,256) scale(0.72) translate(-256,-248)">${MARK_GROUP({ fill: true, shadow: true })}</g>`),
  },
  {
    name: 'android-icon-monochrome.png',
    size: 432,
    html: wrapSvg(432, `<g transform="translate(256,256) scale(0.72) translate(-256,-248)">${MARK_GROUP({ fill: false, shadow: false })}</g>`),
  },
  {
    name: 'splash-icon.png',
    size: 512,
    html: wrapSvg(512, `${GRADIENT_DEFS}<rect x="16" y="16" width="480" height="480" rx="96" fill="url(#undriveBg)"/>${MARK_GROUP({ fill: true, shadow: true })}`),
  },
];

const workDir = mkdtempSync(join(tmpdir(), 'undrive-icons-'));
try {
  for (const target of TARGETS) {
    const htmlPath = join(workDir, `${target.name}.html`);
    const outPath = join(outDir, target.name);
    writeFileSync(htmlPath, target.html, 'utf8');
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--default-background-color=00000000',
        `--window-size=${target.size},${target.size}`,
        `--screenshot=${outPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: 'pipe' }
    );
    console.log(`Generated ${target.name} (${target.size}x${target.size})`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
