/**
 * Generates the ArbiBet Tools brand icon set from a single master SVG.
 * Run: node scripts/gen-icons.mjs
 *
 * Brand: crimson "rising-odds" arrow mark. The glyph is a bold upward trend
 * arrow with a faint parallel ghost line (the two bookmaker odds converging to
 * guaranteed profit) over a soft bar-chart base.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'assets', 'images');

// --- Brand palette -----------------------------------------------------------
const RED_TOP = '#FF4E67';
const RED_MID = '#EE2B4E';
const RED_BOT = '#C20E3A';

/** The core mark, drawn in a 1024x1024 coordinate space. `mono` renders it flat white. */
function glyph({ mono = false } = {}) {
  const stroke = mono ? '#ffffff' : '#ffffff';
  const ghost = mono ? '#ffffff' : '#ffffff';
  const ghostOpacity = mono ? 0.55 : 0.4;
  const barOpacity = mono ? 0.35 : 0.28;
  return `
    <!-- bar-chart base -->
    <g fill="${stroke}" opacity="${barOpacity}">
      <rect x="286" y="612" width="96" height="150" rx="30"/>
      <rect x="452" y="556" width="96" height="206" rx="30"/>
      <rect x="618" y="500" width="96" height="262" rx="30"/>
    </g>
    <!-- ghost odds line -->
    <polyline points="250,690 430,548 566,612 782,398"
      fill="none" stroke="${ghost}" stroke-opacity="${ghostOpacity}"
      stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- main rising line -->
    <polyline points="250,628 430,486 566,550 770,300"
      fill="none" stroke="${stroke}"
      stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- arrowhead -->
    <path d="M672 268 L800 262 L806 390"
      fill="none" stroke="${stroke}"
      stroke-width="74" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- node dots -->
    <g fill="${mono ? '#ffffff' : RED_MID}" stroke="${stroke}" stroke-width="20">
      <circle cx="250" cy="628" r="20"/>
      <circle cx="566" cy="550" r="20"/>
    </g>
  `;
}

function squircle(size, fill) {
  const r = size * 0.235; // iOS-style rounded corner
  return `<rect x="0" y="0" width="${size}" height="${size}" rx="${r}" ry="${r}" fill="${fill}"/>`;
}

/** Full badge: gradient squircle + glyph. */
function badgeSvg(size = 1024) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${RED_TOP}"/>
        <stop offset="0.55" stop-color="${RED_MID}"/>
        <stop offset="1" stop-color="${RED_BOT}"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.5" cy="0.32" r="0.75">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    ${squircle(1024, 'url(#bg)')}
    <rect x="0" y="0" width="1024" height="1024" rx="240" fill="url(#glow)"/>
    ${glyph()}
  </svg>`;
}

/** Android adaptive foreground: glyph only, scaled into the center safe zone, transparent bg. */
function foregroundSvg() {
  // Safe zone is the central ~66%. Scale glyph to ~0.62 and center it.
  const s = 0.62;
  const t = (1024 - 1024 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <g transform="translate(${t} ${t}) scale(${s})">${glyph()}</g>
  </svg>`;
}

/** Android adaptive background: gradient fill (full bleed, no rounding). */
function backgroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${RED_TOP}"/>
        <stop offset="0.55" stop-color="${RED_MID}"/>
        <stop offset="1" stop-color="${RED_BOT}"/>
      </linearGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#bg)"/>
  </svg>`;
}

/** Monochrome (themed-icon) layer: flat white glyph, transparent bg, safe-zone scaled. */
function monochromeSvg() {
  const s = 0.62;
  const t = (1024 - 1024 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <g transform="translate(${t} ${t}) scale(${s})">${glyph({ mono: true })}</g>
  </svg>`;
}

async function png(svg, size, file) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(OUT, file));
  console.log('wrote', file, `${size}x${size}`);
}

await png(badgeSvg(), 1024, 'icon.png');
await png(badgeSvg(), 1024, 'splash-icon.png');
await png(badgeSvg(), 64, 'favicon.png');
await png(foregroundSvg(), 1024, 'android-icon-foreground.png');
await png(backgroundSvg(), 1024, 'android-icon-background.png');
await png(monochromeSvg(), 1024, 'android-icon-monochrome.png');
console.log('done');
