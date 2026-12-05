/**
 * Generates clean, transparent-background WebP placeholder shoe silhouettes
 * across multiple 3D-like rotation angles into public/assets/shoes/<folder>/.
 *
 * Run with: node scripts/generate-placeholders.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUTPUT_ROOT = path.resolve(process.cwd(), 'public/assets/shoes');
const SIZE = 640;

const SHOE_SPECS = [
  {
    folder: 'cloud-sneaker',
    frames: 12,
    upper: '#FF5A36',
    upperShade: '#E04220',
    accent: '#FFE8DC',
    sole: '#FFFDF9',
    outsole: '#1A1A1A',
    style: 'sneaker',
  },
  {
    folder: 'zip-runner',
    frames: 12,
    upper: '#259B78',
    upperShade: '#19775B',
    accent: '#FF5A36',
    sole: '#FFFFFF',
    outsole: '#1A1A1A',
    style: 'runner',
  },
  {
    folder: 'dapper-derby',
    frames: 12,
    upper: '#5B4B8A',
    upperShade: '#413469',
    accent: '#FFB5A3',
    sole: '#8D5B4C',
    outsole: '#2B1F1B',
    style: 'derby',
  },
  {
    folder: 'lazy-loafer',
    frames: 12,
    upper: '#E69F28',
    upperShade: '#C48112',
    accent: '#FFF3D1',
    sole: '#FAF5EB',
    outsole: '#3A322B',
    style: 'loafer',
  },
  {
    folder: 'puffy-slide',
    frames: 12,
    upper: '#3B82C4',
    upperShade: '#28649E',
    accent: '#E3EFFA',
    sole: '#7EB6E8',
    outsole: '#1A1A1A',
    style: 'slide',
  },
  {
    // Intentionally 2 frames so you can also see the 1-2 photo tilt/float fallback in action
    folder: 'bounce-boot',
    frames: 2,
    upper: '#C84B6E',
    upperShade: '#9E3452',
    accent: '#232023',
    sole: '#1A1A1A',
    outsole: '#FF5A36',
    style: 'boot',
  },
];

function renderShoeSvg(spec, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  // cos controls horizontal foreshortening & side flip; sin controls 3D depth offset
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const scaleX = Math.max(0.24, Math.abs(cos));
  const flip = cos < 0 ? -1 : 1;
  const depthShift = sin * 28;
  const tiltY = sin * 7;

  const isBackView = Math.abs(cos) < 0.42;

  let upperPath = '';
  let solePath = '';
  let detailMarkup = '';

  if (spec.style === 'sneaker') {
    solePath = `M -190 52 Q 0 68 195 50 L 185 88 Q 0 100 -182 84 Z`;
    upperPath = `M -168 54 C -175 -20 -145 -80 -95 -88 C -55 -94 -20 -45 25 -35 C 95 -20 175 0 185 52 Z`;
    detailMarkup = `
      <path d="M -82 -52 L -20 -25 M -65 -38 L -5 -12 M -48 -24 L 10 0" stroke="${spec.accent}" stroke-width="10" stroke-linecap="round"/>
      <rect x="-165" y="-58" width="28" height="40" rx="12" fill="${spec.accent}"/>
      <circle cx="-110" cy="8" r="14" fill="${spec.accent}" opacity="0.9"/>
    `;
  } else if (spec.style === 'runner') {
    solePath = `M -188 46 Q 10 66 205 34 L 192 78 Q 0 98 -182 82 Z`;
    upperPath = `M -168 50 C -172 -15 -140 -70 -96 -74 C -58 -78 -15 -34 38 -24 C 110 -10 178 4 195 40 Z`;
    detailMarkup = `
      <path d="M -110 22 Q 0 -10 135 28" fill="none" stroke="${spec.accent}" stroke-width="14" stroke-linecap="round"/>
      <path d="M -76 -44 L -12 -18 M -56 -28 L 8 -4" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
    `;
  } else if (spec.style === 'derby') {
    solePath = `M -184 56 L -184 94 L -96 94 L -88 76 L 188 74 L 194 56 Z`;
    upperPath = `M -172 56 C -176 -5 -144 -68 -95 -72 C -50 -75 -16 -34 30 -24 C 105 -8 184 10 192 56 Z`;
    detailMarkup = `
      <path d="M -68 -40 L -15 -16 M -52 -25 L 2 -4" stroke="${spec.accent}" stroke-width="7" stroke-linecap="round"/>
      <path d="M -92 56 C -70 2 -10 -10 45 56" fill="none" stroke="${spec.upperShade}" stroke-width="6"/>
    `;
  } else if (spec.style === 'loafer') {
    solePath = `M -182 54 Q 0 68 192 54 L 184 82 Q 0 92 -176 80 Z`;
    upperPath = `M -168 54 C -172 6 -146 -44 -98 -48 C -56 -52 -24 -18 28 -14 C 102 -8 178 8 188 54 Z`;
    detailMarkup = `
      <rect x="-42" y="-32" width="54" height="24" rx="10" transform="rotate(14 -15 -20)" fill="${spec.accent}"/>
      <ellipse cx="-15" cy="-20" rx="12" ry="5" transform="rotate(14 -15 -20)" fill="${spec.upperShade}"/>
    `;
  } else if (spec.style === 'slide') {
    solePath = `M -190 42 Q 0 22 194 42 L 186 86 Q 0 98 -182 86 Z`;
    upperPath = `M -82 44 C -84 -54 58 -58 64 44 Z`;
    detailMarkup = `
      <path d="M -54 8 Q -10 -22 36 8" fill="none" stroke="${spec.accent}" stroke-width="12" stroke-linecap="round"/>
      <path d="M -165 56 Q 0 42 165 56" fill="none" stroke="${spec.accent}" stroke-width="6" opacity="0.7"/>
    `;
  } else {
    // Chelsea boot
    solePath = `M -178 52 L 186 52 L 182 92 L 130 92 L 122 82 L 80 92 L 40 82 L -10 92 L -60 82 L -115 92 L -175 92 Z`;
    upperPath = `M -154 54 L -144 -128 C -110 -142 -48 -142 -16 -120 L -4 -36 C 55 -20 158 0 182 54 Z`;
    detailMarkup = `
      <rect x="-112" y="-102" width="58" height="92" rx="22" fill="${spec.accent}"/>
      <path d="M -146 -128 L -156 -156" stroke="${spec.outsole}" stroke-width="14" stroke-linecap="round"/>
    `;
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    <linearGradient id="upperGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.upper}"/>
      <stop offset="100%" stop-color="${spec.upperShade}"/>
    </linearGradient>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#1A1A1A" flood-opacity="0.16"/>
    </filter>
  </defs>

  <g transform="translate(${SIZE / 2}, ${SIZE / 2 + tiltY}) scale(${(flip * scaleX).toFixed(4)}, 1)" filter="url(#softGlow)">
    <!-- 3D depth rim -->
    <g transform="translate(${depthShift.toFixed(1)}, 4)" opacity="0.35">
      <path d="${upperPath}" fill="${spec.upperShade}"/>
      <path d="${solePath}" fill="${spec.outsole}"/>
    </g>

    <!-- Main Shoe Body -->
    <path d="${upperPath}" fill="url(#upperGrad)" stroke="#1A1A1A" stroke-width="7" stroke-linejoin="round"/>
    ${!isBackView ? detailMarkup : `<ellipse cx="0" cy="-10" rx="54" ry="52" fill="${spec.accent}" opacity="0.28"/>`}

    <!-- Cushioned Midsole & Outsole -->
    <path d="${solePath}" fill="${spec.sole}" stroke="#1A1A1A" stroke-width="7" stroke-linejoin="round"/>
    <path d="M -176 80 Q 0 92 180 78" fill="none" stroke="${spec.outsole}" stroke-width="10" stroke-linecap="round"/>
  </g>
</svg>`;
}

async function generateAll() {
  for (const spec of SHOE_SPECS) {
    const dir = path.join(OUTPUT_ROOT, spec.folder);
    fs.mkdirSync(dir, { recursive: true });

    for (let i = 0; i < spec.frames; i++) {
      const angle = (i / spec.frames) * 360;
      const svg = renderShoeSvg(spec, angle);
      const filename = `${String(i + 1).padStart(2, '0')}.webp`;
      const outPath = path.join(dir, filename);

      await sharp(Buffer.from(svg))
        .webp({ quality: 88, alphaQuality: 95 })
        .toFile(outPath);
    }
    console.log(`Generated ${spec.frames} WebP frames for ${spec.folder}`);
  }
}

generateAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
