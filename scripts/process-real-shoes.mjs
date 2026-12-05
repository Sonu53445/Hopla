/**
 * Converts generated studio JPG shoe photos into clean, transparent-background
 * 800x800 WebP assets in public/assets/shoes/<folder>/01.webp.
 *
 * Uses border flood-fill + anti-aliased alpha feathering so white shoe soles
 * stay 100% solid while outer white studio backdrop becomes transparent.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR =
  'C:\\Users\\ITS\\.gemini\\antigravity\\brain\\2ace0b18-280c-45e6-8c61-38d9b19dc505';
const OUTPUT_ROOT = path.resolve(process.cwd(), 'public/assets/shoes');
const TARGET_SIZE = 800;

const SOURCES = [
  {
    folder: 'cloud-sneaker',
    src: path.join(ARTIFACT_DIR, 'cloud_sneaker_01_final_1796460193630.jpg'),
    flop: false,
    bgLuminance: 245,
    maxChroma: 12,
    trimShadowBelowY: 0.72,
  },
  {
    folder: 'zip-runner',
    src: path.join(ARTIFACT_DIR, 'zip_runner_01_1796460155734.jpg'),
    flop: false,
    bgLuminance: 245,
    maxChroma: 12,
    trimShadowBelowY: 0.74,
  },
  {
    folder: 'dapper-derby',
    src: path.join(ARTIFACT_DIR, 'dapper_derby_01_v2_1796460179036.jpg'),
    flop: false,
    bgLuminance: 242,
    maxChroma: 14,
    trimShadowBelowY: 0.75,
  },
  {
    folder: 'lazy-loafer',
    src: path.join(ARTIFACT_DIR, 'lazy_loafer_01_v2_1796460180985.jpg'),
    flop: false,
    bgLuminance: 242,
    maxChroma: 14,
    trimShadowBelowY: 0.75,
  },
  {
    folder: 'puffy-slide',
    src: path.join(ARTIFACT_DIR, 'puffy_slide_01_final_1796460188133.jpg'),
    flop: false,
    bgLuminance: 245,
    maxChroma: 14,
    trimShadowBelowY: 1.0,
  },
  {
    folder: 'bounce-boot',
    src: path.join(ARTIFACT_DIR, 'bounce_boot_01_clean_1796460187055.jpg'),
    flop: true, // Mirror horizontally so all 6 shoes consistently face right
    bgLuminance: 245,
    maxChroma: 14,
    trimShadowBelowY: 1.0,
  },
];

function removeStudioBackground(data, width, height, { bgLuminance, maxChroma, trimShadowBelowY }) {
  const total = width * height;
  const visited = new Uint8Array(total);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgPixel = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const lum = (r + g + b) / 3;
    const y = Math.floor(idx / width);

    // Pure studio white everywhere
    if (min >= bgLuminance && chroma <= maxChroma) return true;

    // Gentle neutral-gray floor shadow removal only in the lower floor zone
    if (y >= height * trimShadowBelowY && lum >= 204 && chroma <= 8) {
      return true;
    }
    return false;
  };

  // Seed flood-fill from all 4 borders
  for (let x = 0; x < width; x++) {
    const top = x;
    const bot = (height - 1) * width + x;
    if (isBgPixel(top)) {
      visited[top] = 1;
      queue[tail++] = top;
    }
    if (!visited[bot] && isBgPixel(bot)) {
      visited[bot] = 1;
      queue[tail++] = bot;
    }
  }
  for (let y = 1; y < height - 1; y++) {
    const left = y * width;
    const right = y * width + (width - 1);
    if (!visited[left] && isBgPixel(left)) {
      visited[left] = 1;
      queue[tail++] = left;
    }
    if (!visited[right] && isBgPixel(right)) {
      visited[right] = 1;
      queue[tail++] = right;
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    bgMask[idx] = 1;
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) {
      const n = idx - 1;
      if (!visited[n] && isBgPixel(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < width - 1) {
      const n = idx + 1;
      if (!visited[n] && isBgPixel(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = idx - width;
      if (!visited[n] && isBgPixel(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < height - 1) {
      const n = idx + width;
      if (!visited[n] && isBgPixel(n)) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Apply transparency + 1px anti-aliased edge feathering
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (bgMask[i]) {
      data[p + 3] = 0;
      continue;
    }

    const x = i % width;
    const y = (i - x) / width;
    let bgNeighbors = 0;
    if (x > 0 && bgMask[i - 1]) bgNeighbors++;
    if (x < width - 1 && bgMask[i + 1]) bgNeighbors++;
    if (y > 0 && bgMask[i - width]) bgNeighbors++;
    if (y < height - 1 && bgMask[i + width]) bgNeighbors++;

    if (bgNeighbors > 0) {
      const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
      if (lum > 225) {
        data[p + 3] = Math.round(255 * (1 - bgNeighbors * 0.2));
      }
    }
  }
}

async function processAll() {
  for (const item of SOURCES) {
    const folderDir = path.join(OUTPUT_ROOT, item.folder);

    // Clear old placeholder frames in this folder
    if (fs.existsSync(folderDir)) {
      for (const file of fs.readdirSync(folderDir)) {
        if (/\.(webp|png|jpe?g)$/i.test(file)) {
          fs.unlinkSync(path.join(folderDir, file));
        }
      }
    } else {
      fs.mkdirSync(folderDir, { recursive: true });
    }

    let pipeline = sharp(item.src).ensureAlpha();
    if (item.flop) {
      pipeline = pipeline.flop();
    }

    const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
    removeStudioBackground(data, info.width, info.height, item);

    // Trim excess transparent space, then fit cleanly inside 800x800 with padding
    const trimmed = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .trim({ threshold: 4 })
      .png()
      .toBuffer();

    const outPath = path.join(folderDir, '01.webp');
    await sharp(trimmed)
      .resize(TARGET_SIZE - 80, TARGET_SIZE - 80, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .extend({
        top: 40,
        bottom: 40,
        left: 40,
        right: 40,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .webp({ quality: 92, alphaQuality: 98 })
      .toFile(outPath);

    console.log(`Processed real cutout: ${item.folder}/01.webp`);
  }
}

processAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
