import { useEffect, useMemo, useRef, useState } from 'react';
import { getShoeMedia, loadSingleImage, preloadShoeFolder } from '../utils/shoeImageLoader';
import './ShoeViewer.css';

/**
 * Renders a shoe in pseudo-3D:
 * - Canvas image-sequence scrubbing when 8+ angle photos exist
 * - 3D perspective tilt + gentle float + shadow fallback when 1-7 photos exist
 */
export function ShoeViewer({
  folder,
  alt,
  progress = 0,
  tiltX = 0,
  tiltY = 0,
  colorFilter = 'none',
  isActive = true,
  eager = false,
  reducedMotion = false,
  className = '',
}) {
  const media = useMemo(() => getShoeMedia(folder), [folder]);
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const [firstLoaded, setFirstLoaded] = useState(false);
  const [framesVersion, setFramesVersion] = useState(0);
  const [canvasBox, setCanvasBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setCanvasBox((prev) =>
        prev.width === Math.round(width) && prev.height === Math.round(height)
          ? prev
          : { width: Math.round(width), height: Math.round(height) }
      );
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [media.mode]);

  useEffect(() => {
    let cancelled = false;
    if (media.count === 0) return;

    loadSingleImage(media.images[0])
      .then((img) => {
        if (cancelled) return;
        framesRef.current[0] = img;
        setFirstLoaded(true);
      })
      .catch(() => {});

    if (media.mode === 'sequence' && (eager || isActive)) {
      preloadShoeFolder(folder, { allFrames: true }).then((imgs) => {
        if (cancelled) return;
        framesRef.current = imgs;
        setFramesVersion((v) => v + 1);
      });
    }

    return () => {
      cancelled = true;
    };
  }, [folder, media, eager, isActive]);

  useEffect(() => {
    if (media.mode !== 'sequence' || media.count === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const normalized = ((progress % 1) + 1) % 1;
    const frameIndex = Math.min(media.count - 1, Math.floor(normalized * media.count));
    const frameImg = framesRef.current[frameIndex] || framesRef.current[0];
    if (!frameImg || !frameImg.complete || frameImg.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, targetW, targetH);

    const scale = Math.min(targetW / frameImg.naturalWidth, targetH / frameImg.naturalHeight);
    const drawW = frameImg.naturalWidth * scale;
    const drawH = frameImg.naturalHeight * scale;
    const dx = (targetW - drawW) / 2;
    const dy = (targetH - drawH) / 2;
    ctx.drawImage(frameImg, dx, dy, drawW, drawH);
  }, [progress, media, firstLoaded, framesVersion, canvasBox]);

  const tiltTransform = useMemo(() => {
    if (reducedMotion) return undefined;
    if (media.mode === 'sequence') {
      const rx = (tiltY * 10).toFixed(2);
      const ry = (tiltX * 14).toFixed(2);
      return `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
    const progressAngle = Math.sin(progress * Math.PI * 2) * 24;
    const rx = (tiltY * 14).toFixed(2);
    const ry = (tiltX * 20 + progressAngle).toFixed(2);
    const rz = (Math.cos(progress * Math.PI * 2) * 5).toFixed(2);
    return `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
  }, [media.mode, progress, tiltX, tiltY, reducedMotion]);

  if (media.count === 0) {
    return (
      <div className={`shoe-viewer shoe-viewer--empty ${className}`} role="img" aria-label={alt}>
        <span>No images in /assets/shoes/{folder}</span>
      </div>
    );
  }

  return (
    <div
      className={`shoe-viewer ${isActive && !reducedMotion ? 'is-floating' : ''} ${className}`}
      data-shoe-mode={media.mode}
    >
      <div
        className="shoe-viewer__stage"
        style={{
          transform: tiltTransform,
          filter: colorFilter && colorFilter !== 'none' ? colorFilter : undefined,
        }}
      >
        {media.mode === 'sequence' ? (
          <>
            {!firstLoaded && (
              <img
                src={media.images[0]}
                alt={alt}
                className="shoe-viewer__img shoe-viewer__img--poster"
                loading={eager ? 'eager' : 'lazy'}
                draggable={false}
              />
            )}
            <canvas ref={canvasRef} className="shoe-viewer__canvas" role="img" aria-label={alt} />
          </>
        ) : (
          <img
            src={media.images[0]}
            alt={alt}
            className="shoe-viewer__img"
            loading={eager ? 'eager' : 'lazy'}
            draggable={false}
          />
        )}
      </div>

      <div className={`shoe-viewer__shadow ${isActive ? 'is-active' : ''}`} aria-hidden="true" />
    </div>
  );
}
