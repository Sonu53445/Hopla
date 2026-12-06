import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroFrames from 'virtual:hero-frames';
import { siteConfig } from '../config/site';
import './HeroScroll.css';

gsap.registerPlugin(ScrollTrigger);

const MOBILE_BREAKPOINT = 768;

/**
 * Draws an image onto the canvas while handling DPR (capped at 2):
 * - Landscape viewports use full `cover` framing
 * - Narrow portrait viewports fit cleanly inside the horizontal width so the
 *   sneaker toe and heel are never cropped off on phones
 */
function drawHeroFrame(canvas, img) {
  if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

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

  // Match light studio frame edge tone so portrait framing has zero visible box edges
  ctx.fillStyle = '#DEDCD9';
  ctx.fillRect(0, 0, targetW, targetH);

  const canvasAspect = targetW / targetH;
  const imgAspect = img.naturalWidth / img.naturalHeight;

  let scale;
  if (canvasAspect >= 1.05) {
    // Landscape desktop/tablet: full-bleed cover
    scale = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight);
  } else {
    // Portrait phone/tablet: keep entire sneaker toe-to-heel uncropped while filling width
    const widthFitScale = (targetW * 1.18) / img.naturalWidth;
    const maxHeightScale = (targetH * 0.56) / img.naturalHeight;
    scale = Math.min(widthFitScale, maxHeightScale);
  }

  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const dx = (targetW - drawW) / 2;
  const dy = canvasAspect >= 1.05 ? (targetH - drawH) / 2 : targetH * 0.58 - drawH / 2;

  ctx.drawImage(img, dx, dy, drawW, drawH);

  if (canvasAspect < 1.05) {
    // Feather the 16:9 frame top/bottom boundaries smoothly into the light studio canvas
    const feather = Math.max(24, Math.round(drawH * 0.14));
    const topGrad = ctx.createLinearGradient(0, Math.max(0, dy - 2), 0, dy + feather);
    topGrad.addColorStop(0, '#DEDCD9');
    topGrad.addColorStop(1, 'rgba(222, 220, 217, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, Math.max(0, dy - 2), targetW, feather + 2);

    const botStart = Math.max(0, dy + drawH - feather);
    const botGrad = ctx.createLinearGradient(0, botStart, 0, Math.min(targetH, dy + drawH + 2));
    botGrad.addColorStop(0, 'rgba(222, 220, 217, 0)');
    botGrad.addColorStop(1, '#DEDCD9');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, botStart, targetW, feather + 2);
  }
  void imgAspect;
}

/**
 * Phase 1 Pinned Scroll-Scrubbed Hero:
 * - Loads first frame immediately, preloads remaining desktop or mobile WebPs with 0–100% counter
 * - Scrubs frame sequence smoothly via GSAP ScrollTrigger + rAF canvas rendering
 * - Choreographs "Walk." -> "Happy." -> "Hopla." Ultra headlines & coral parallax orb
 */
export function HeroScroll({ reducedMotion }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const orbRef = useRef(null);
  const hintRef = useRef(null);
  const progressBarRef = useRef(null);
  const beatRefs = useRef([]);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );
  const [loadProgress, setLoadProgress] = useState(0);
  const [isPreloaded, setIsPreloaded] = useState(false);

  const framesRef = useRef([]);
  const currentFrameIndexRef = useRef(0);
  const rafDrawPendingRef = useRef(false);

  // Pick responsive WebP sequence (960px mobile vs 1920px desktop)
  const frameUrls = useMemo(() => {
    if (isMobile && heroFrames.mobile?.length) return heroFrames.mobile;
    return heroFrames.desktop || [];
  }, [isMobile]);

  // Listen for viewport resize / orientation changes & refresh ScrollTrigger
  useEffect(() => {
    let resizeTimer = null;
    const handleResize = () => {
      const nextMobile = window.innerWidth < MOBILE_BREAKPOINT;
      setIsMobile((prev) => (prev === nextMobile ? prev : nextMobile));

      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const img = framesRef.current[currentFrameIndexRef.current] || framesRef.current[0];
        if (img) drawHeroFrame(canvasRef.current, img);
        ScrollTrigger.refresh();
      }, 140);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Schedule a single rAF canvas redraw whenever frame index updates (with nearest loaded fallback)
  const requestDraw = (index) => {
    currentFrameIndexRef.current = index;
    if (rafDrawPendingRef.current) return;
    rafDrawPendingRef.current = true;
    requestAnimationFrame(() => {
      rafDrawPendingRef.current = false;
      const frames = framesRef.current;
      let targetImg = frames[currentFrameIndexRef.current];
      if (!targetImg) {
        for (let offset = 1; offset < frames.length; offset++) {
          const prev = frames[currentFrameIndexRef.current - offset];
          const next = frames[currentFrameIndexRef.current + offset];
          if (prev) {
            targetImg = prev;
            break;
          }
          if (next) {
            targetImg = next;
            break;
          }
        }
      }
      drawHeroFrame(canvasRef.current, targetImg || frames[0]);
    });
  };

  // Paint frame 0 immediately, mark hero ready after initial 25-frame buffer, stream the rest silently
  useEffect(() => {
    if (frameUrls.length === 0) return;

    let cancelled = false;
    const total = frameUrls.length;
    const readyThreshold = Math.min(25, total);
    framesRef.current = new Array(total);

    if (reducedMotion) {
      const staticIndex = total - 1;
      const staticImg = new Image();
      staticImg.decoding = 'async';
      staticImg.onload = () => {
        if (cancelled) return;
        framesRef.current[staticIndex] = staticImg;
        currentFrameIndexRef.current = staticIndex;
        drawHeroFrame(canvasRef.current, staticImg);
        setLoadProgress(100);
        setIsPreloaded(true);
      };
      staticImg.src = frameUrls[staticIndex];
      return () => {
        cancelled = true;
      };
    }

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      const pct = Math.min(100, Math.round((loadedCount / readyThreshold) * 100));
      setLoadProgress(pct);
      if (loadedCount >= readyThreshold) {
        setIsPreloaded(true);
      }
    };

    // Paint frame 0 immediately so canvas is never blank
    const firstImg = new Image();
    firstImg.decoding = 'async';
    firstImg.onload = () => {
      if (cancelled) return;
      framesRef.current[0] = firstImg;
      requestDraw(0);
      markLoaded();
    };
    firstImg.onerror = () => {
      if (!cancelled) markLoaded();
    };
    firstImg.src = frameUrls[0];

    // Load evenly spaced key frames first, then stream remaining frames quietly in background
    const order = [];
    const seen = new Set([0]);
    for (let step = 0; step < readyThreshold; step++) {
      const idx = Math.round((step * (total - 1)) / Math.max(1, readyThreshold - 1));
      if (!seen.has(idx)) {
        seen.add(idx);
        order.push(idx);
      }
    }
    for (let i = 1; i < total; i++) {
      if (!seen.has(i)) order.push(i);
    }

    for (const i of order) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[i] = img;
        markLoaded();
      };
      img.onerror = () => {
        if (!cancelled) markLoaded();
      };
      img.src = frameUrls[i];
    }

    return () => {
      cancelled = true;
    };
  }, [frameUrls, reducedMotion]);

  // Pinned ScrollTrigger choreography using gsap.matchMedia()
  useEffect(() => {
    if (reducedMotion || frameUrls.length === 0) return;

    const totalFrames = frameUrls.length;
    const mm = gsap.matchMedia();

    const setupTimeline = (pinDistance) => {
      const ctx = gsap.context(() => {
        // Initial hidden states for headline beats
        beatRefs.current.forEach((el) => {
          if (el) gsap.set(el, { opacity: 0, y: 36, scale: 0.94 });
        });

        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: pinDistance,
          pin: true,
          scrub: siteConfig.hero.scrubSmoothing,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // 1. Scrub canvas frame via rAF
            const frameIdx = Math.min(totalFrames - 1, Math.floor(p * (totalFrames - 1)));
            requestDraw(frameIdx);

            // 2. Coral progress bar (pure transform scaleX)
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
            }

            // 3. Fade out scroll hint as soon as user starts scrolling
            if (hintRef.current) {
              const hintOpacity = Math.max(0, 1 - p * 18);
              hintRef.current.style.opacity = hintOpacity.toFixed(3);
            }

            // 4. Slow coral parallax orb motion
            if (orbRef.current) {
              const orbX = (p - 0.5) * 90;
              const orbY = Math.sin(p * Math.PI) * -36;
              const orbScale = 0.92 + Math.sin(p * Math.PI) * 0.28;
              orbRef.current.style.transform = `translate3d(${orbX.toFixed(1)}px, ${orbY.toFixed(1)}px, 0) scale(${orbScale.toFixed(3)})`;
            }

            // 5. Choreograph "Walk." -> "Happy." -> "Hopla." headline beats
            siteConfig.hero.beats.forEach((beat, idx) => {
              const el = beatRefs.current[idx];
              if (!el) return;

              let opacity = 0;
              let y = 32;
              let scale = 0.94;

              if (p >= beat.start && p < beat.peakStart) {
                const t = (p - beat.start) / (beat.peakStart - beat.start);
                const ease = 1 - Math.pow(1 - t, 3);
                opacity = ease;
                y = (1 - ease) * 32;
                scale = 0.94 + ease * 0.06;
              } else if (p >= beat.peakStart && p <= beat.peakEnd) {
                opacity = 1;
                y = 0;
                scale = 1;
              } else if (p > beat.peakEnd && p <= beat.end) {
                const t = (p - beat.peakEnd) / (beat.end - beat.peakEnd);
                opacity = 1 - t;
                y = -t * 24;
                scale = 1 + t * 0.03;
              }

              el.style.opacity = opacity.toFixed(3);
              el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
            });

            // 6. Smooth exit handoff at the very end of the pin
            if (stageRef.current) {
              if (p > 0.9) {
                const exitT = (p - 0.9) / 0.1;
                stageRef.current.style.opacity = (1 - exitT * 0.72).toFixed(3);
                stageRef.current.style.transform = `translate3d(0, ${(-exitT * 24).toFixed(1)}px, 0)`;
              } else {
                stageRef.current.style.opacity = '1';
                stageRef.current.style.transform = 'translate3d(0, 0, 0)';
              }
            }
          },
        });

        return () => st.kill();
      }, sectionRef);

      return () => ctx.revert();
    };

    mm.add('(min-width: 768px)', () => setupTimeline(siteConfig.hero.pinDistanceDesktop));
    mm.add('(max-width: 767px)', () => setupTimeline(siteConfig.hero.pinDistanceMobile));

    return () => mm.revert();
  }, [frameUrls.length, reducedMotion]);

  return (
    <section id="hero" ref={sectionRef} className="hero-scroll" aria-label="Hopla hero showcase">
      <div ref={stageRef} className="hero-scroll__stage">
        {/* Background canvas rendering responsive WebP frames */}
        <canvas
          ref={canvasRef}
          className="hero-scroll__canvas"
          role="img"
          aria-label={siteConfig.hero.canvasAriaLabel}
        />

        {/* Soft coral parallax orb */}
        <div ref={orbRef} className="hero-scroll__orb" aria-hidden="true" />

        {/* Soft edge blend into cream page background */}
        <div className="hero-scroll__edge-blend" aria-hidden="true" />

        {/* Choreographed Ultra Headlines */}
        {reducedMotion ? (
          <div className="container hero-scroll__static-copy">
            <h1 className="hero-scroll__headline">{siteConfig.hero.reducedMotionTitle}</h1>
            <p className="hero-scroll__sub">{siteConfig.hero.reducedMotionSub}</p>
          </div>
        ) : (
          <div className="container hero-scroll__beats">
            <h1 className="sr-only">
              {siteConfig.brandName} — {siteConfig.hero.reducedMotionTitle}
            </h1>
            {siteConfig.hero.beats.map((beat, idx) => (
              <div
                key={beat.id}
                ref={(el) => {
                  beatRefs.current[idx] = el;
                }}
                className="hero-scroll__beat"
                aria-hidden="true"
              >
                <span
                  className={`hero-scroll__headline ${
                    beat.accent ? 'hero-scroll__headline--accent' : ''
                  }`}
                >
                  {beat.word}
                </span>
                <p className="hero-scroll__sub">{beat.sub}</p>
              </div>
            ))}
          </div>
        )}

        {/* Playful scroll hint (fades out on scroll start) */}
        {!reducedMotion && (
          <div ref={hintRef} className="hero-scroll__hint" aria-hidden="true">
            <span className="hero-scroll__hint-pill">
              <span className="hero-scroll__hint-dot" />
            </span>
            <span>{siteConfig.hero.scrollHint}</span>
          </div>
        )}

        {/* Thin coral scroll progress bar */}
        {!reducedMotion && (
          <div className="hero-scroll__progress-track" aria-hidden="true">
            <div ref={progressBarRef} className="hero-scroll__progress-bar" />
          </div>
        )}
      </div>

      {/* Minimal preloader counter (0 to 100%) */}
      {!reducedMotion && (
        <div
          className={`hero-loader ${isPreloaded ? 'is-done' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className="hero-loader__dot" aria-hidden="true" />
          <span className="hero-loader__brand">{siteConfig.brandName}</span>
          <span className="hero-loader__pct">{loadProgress}%</span>
        </div>
      )}
    </section>
  );
}
