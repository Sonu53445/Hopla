import shoeManifest from 'virtual:shoe-images';

export const SEQUENCE_MIN_FRAMES = 8;
const imageCache = new Map();

export function getShoeMedia(folder) {
  const images = shoeManifest[folder] || [];
  const count = images.length;
  const mode = count >= SEQUENCE_MIN_FRAMES ? 'sequence' : 'fallback';
  return { images, count, mode };
}

export function loadSingleImage(src) {
  if (!src) return Promise.reject(new Error('Missing image source'));
  if (imageCache.has(src)) return imageCache.get(src);

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

export function preloadShoeFolder(folder, { allFrames = true } = {}) {
  const { images } = getShoeMedia(folder);
  if (images.length === 0) return Promise.resolve([]);
  if (!allFrames) {
    return loadSingleImage(images[0]).then((img) => [img]);
  }
  return Promise.all(images.map((src) => loadSingleImage(src).catch(() => null)));
}
