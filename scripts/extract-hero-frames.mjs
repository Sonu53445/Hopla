/**
 * Extracts hero animation frames into responsive desktop (up to 1920px) & mobile (960px)
 * WebP sequences inside public/assets/hero/{desktop,mobile}/.
 *
 * Input priority (originals are NEVER modified):
 *   1. Any .gif/.mp4/.mov/.webm files in ./assets/hero/ (played sequentially as chapters)
 *   2. Existing extracted source frames in "./shoes gif/" (ezgif-frame-*.jpg)
 *
 * Caps output at 144 frames (evenly sampled) at WebP quality 90.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const ROOT = process.cwd();
const GIF_INPUT_DIR = path.join(ROOT, 'assets', 'hero');
const FALLBACK_FRAMES_DIR = path.join(ROOT, 'shoes gif');
const OUT_DESKTOP = path.join(ROOT, 'public', 'assets', 'hero', 'desktop');
const OUT_MOBILE = path.join(ROOT, 'public', 'assets', 'hero', 'mobile');

const MAX_FRAMES = 144; // Target 120-150 cap
const DESKTOP_WIDTH = 1920; // Preserves up to 1080p HD (withoutEnlargement keeps 720p at 1280px)
const MOBILE_WIDTH = 960;   // Crisp on 2x DPR phones without upscaling
const WEBP_QUALITY = 90;    // High quality to avoid compounding source compression artifacts
const LEAD_SKIP_FOR_FADE_IN = 20; // Skip initial fade-in mist so first frame immediately shows vibrant sneaker

function findFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    // Check common WinGet install path on Windows if not yet in PATH
    const localAppData = process.env.LOCALAPPDATA || '';
    const wingetPkgs = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(wingetPkgs)) {
      for (const pkg of fs.readdirSync(wingetPkgs)) {
        if (pkg.toLowerCase().includes('ffmpeg')) {
          const stack = [path.join(wingetPkgs, pkg)];
          while (stack.length) {
            const cur = stack.pop();
            for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
              const full = path.join(cur, entry.name);
              if (entry.isDirectory()) stack.push(full);
              else if (entry.name.toLowerCase() === 'ffmpeg.exe') return full;
            }
          }
        }
      }
    }
    return null;
  }
}

function clearDirectory(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const file of fs.readdirSync(dir)) {
    fs.unlinkSync(path.join(dir, file));
  }
}

function evenlySample(items, targetCount) {
  if (items.length <= targetCount) return items;
  const sampled = [];
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.round((i * (items.length - 1)) / (targetCount - 1));
    sampled.push(items[idx]);
  }
  return sampled;
}

async function main() {
  let sourceFrames = [];
  let tempDir = null;

  const mediaFiles = fs.existsSync(GIF_INPUT_DIR)
    ? fs
        .readdirSync(GIF_INPUT_DIR)
        .filter((f) => /\.(gif|mp4|mov|webm)$/i.test(f))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];

  if (mediaFiles.length > 0) {
    const ffmpegBin = findFfmpeg();
    if (!ffmpegBin) {
      console.error(
        'ffmpeg is required to extract GIF/video files from assets/hero/. Install ffmpeg (e.g. `winget install Gyan.FFmpeg`) and try again.'
      );
      process.exit(1);
    }

    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hopla-hero-'));
    console.log(`Found ${mediaFiles.length} hero media file(s) in assets/hero/: ${mediaFiles.join(', ')}`);

    for (let c = 0; c < mediaFiles.length; c++) {
      const mediaPath = path.join(GIF_INPUT_DIR, mediaFiles[c]);
      const chapterDir = path.join(tempDir, `chapter-${c + 1}`);
      fs.mkdirSync(chapterDir, { recursive: true });
      execFileSync(
        ffmpegBin,
        ['-y', '-i', mediaPath, '-vsync', '0', path.join(chapterDir, 'frame-%04d.png')],
        { stdio: 'inherit' }
      );
      const extracted = fs
        .readdirSync(chapterDir)
        .filter((f) => /\.png$/i.test(f))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((f) => path.join(chapterDir, f));
      sourceFrames.push(...extracted);
    }
  } else if (fs.existsSync(FALLBACK_FRAMES_DIR)) {
    const allFrames = fs
      .readdirSync(FALLBACK_FRAMES_DIR)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f) => path.join(FALLBACK_FRAMES_DIR, f));

    // Start after initial fade-in blank studio frames so first frame immediately shows shoe
    sourceFrames =
      allFrames.length > LEAD_SKIP_FOR_FADE_IN + 30
        ? allFrames.slice(LEAD_SKIP_FOR_FADE_IN)
        : allFrames;

    console.log(
      `No GIF in assets/hero/; using ${sourceFrames.length} source frames from "shoes gif/" (originals untouched).`
    );
  } else {
    console.error('No GIFs found in assets/hero/ and no source frames in "shoes gif/".');
    process.exit(1);
  }

  const chosen = evenlySample(sourceFrames, MAX_FRAMES);
  console.log(`Sampling ${chosen.length} frames -> desktop (${DESKTOP_WIDTH}px) & mobile (${MOBILE_WIDTH}px) WebP...`);

  clearDirectory(OUT_DESKTOP);
  clearDirectory(OUT_MOBILE);

  for (let i = 0; i < chosen.length; i++) {
    const name = `${String(i + 1).padStart(3, '0')}.webp`;
    const input = chosen[i];

    await Promise.all([
      sharp(input)
        .resize({ width: DESKTOP_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toFile(path.join(OUT_DESKTOP, name)),
      sharp(input)
        .resize({ width: MOBILE_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toFile(path.join(OUT_MOBILE, name)),
    ]);
  }

  if (tempDir) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  const desktopBytes = fs
    .readdirSync(OUT_DESKTOP)
    .reduce((sum, f) => sum + fs.statSync(path.join(OUT_DESKTOP, f)).size, 0);
  const mobileBytes = fs
    .readdirSync(OUT_MOBILE)
    .reduce((sum, f) => sum + fs.statSync(path.join(OUT_MOBILE, f)).size, 0);

  console.log(
    `Done! ${chosen.length} frames written.\n` +
      `  Desktop (${DESKTOP_WIDTH}px): ${(desktopBytes / 1024 / 1024).toFixed(2)} MB total\n` +
      `  Mobile  (${MOBILE_WIDTH}px): ${(mobileBytes / 1024 / 1024).toFixed(2)} MB total`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
