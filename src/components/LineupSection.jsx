import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../config/site';
import { formatInr, shoes } from '../data/shoes';
import { computeReviewSummary, getReviewsForShoe } from '../data/reviews';
import { ShoeViewer } from './ShoeViewer';
import './LineupSection.css';

gsap.registerPlugin(ScrollTrigger);

function getRingRadius(width) {
  if (width < 420) return 152;
  if (width < 640) return 175;
  if (width < 1024) return 275;
  return 410;
}

/**
 * #lineup — Pinned 3D Cylinder Ring Collection:
 * - Ring rises from below on section enter
 * - Scroll step-snapping + drag/swipe inertia + keyboard arrow navigation
 * - Slow idle auto-rotation after 3s of inactivity (stops immediately on any interaction)
 * - Displays computed star rating from reviews data beneath price
 */
export function LineupSection({ reducedMotion, modalOpen, onSelectShoe }) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);

  const count = shoes.length;
  const stepDeg = 360 / count;

  const [radius, setRadius] = useState(() =>
    typeof window !== 'undefined' ? getRingRadius(window.innerWidth) : 410
  );
  const [scrollAngle, setScrollAngle] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [colorByShoe, setColorByShoe] = useState({});

  const dragOffsetRef = useRef(0);
  const lastInteractionRef = useRef(Date.now());
  const isInteractingRef = useRef(false);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });
  const inertiaRafRef = useRef(null);

  const markUserActive = useCallback(() => {
    lastInteractionRef.current = Date.now();
  }, []);

  // Precompute rating stats per shoe from reviews.js
  const ratingByShoe = useMemo(() => {
    const map = {};
    for (const shoe of shoes) {
      map[shoe.id] = computeReviewSummary(getReviewsForShoe(shoe.id));
    }
    return map;
  }, []);

  useEffect(() => {
    const onResize = () => setRadius(getRingRadius(window.innerWidth));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Ring rising entrance + pinned ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(viewportRef.current, {
        y: 65,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${(count - 1) * 52}%`,
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (count - 1),
          duration: { min: 0.25, max: 0.55 },
          delay: 0.08,
          ease: 'power2.out',
        },
        onUpdate: (self) => {
          markUserActive();
          setScrollAngle(-self.progress * (count - 1) * stepDeg);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [count, stepDeg, reducedMotion, markUserActive]);

  const updateDragOffset = useCallback((nextVal) => {
    dragOffsetRef.current = nextVal;
    setDragOffset(nextVal);
  }, []);

  // Idle auto-rotation: begins after 3s of no scroll/drag, stops instantly on any interaction
  useEffect(() => {
    if (reducedMotion || modalOpen) return;

    let rafId = null;
    const tick = () => {
      const idleMs = Date.now() - lastInteractionRef.current;
      if (!isInteractingRef.current && idleMs >= 3000) {
        updateDragOffset(dragOffsetRef.current - 0.1);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, modalOpen, updateDragOffset]);

  useEffect(() => {
    return () => {
      if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    };
  }, []);

  const totalAngle = scrollAngle + dragOffset;

  const activeIndex = useMemo(() => {
    const normalized = ((-totalAngle % 360) + 360) % 360;
    return Math.round(normalized / stepDeg) % count;
  }, [totalAngle, stepDeg, count]);

  const activeShoe = shoes[activeIndex];
  const activeRating = ratingByShoe[activeShoe.id];
  const activeColorIndex = colorByShoe[activeShoe.id] || 0;
  const activeColorway = activeShoe.colorways?.[activeColorIndex] || activeShoe.colorways?.[0];

  const startInertiaAndSnap = useCallback(
    (initialVelocity) => {
      if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);

      let velocity = initialVelocity;
      let current = dragOffsetRef.current;

      const step = () => {
        if (Math.abs(velocity) > 0.08) {
          current += velocity;
          velocity *= 0.92;
          updateDragOffset(current);
          inertiaRafRef.current = requestAnimationFrame(step);
          return;
        }

        const targetTotal = Math.round((scrollAngle + current) / stepDeg) * stepDeg;
        const targetDrag = targetTotal - scrollAngle;
        const diff = targetDrag - current;

        if (Math.abs(diff) > 0.15) {
          current += diff * 0.18;
          updateDragOffset(current);
          inertiaRafRef.current = requestAnimationFrame(step);
        } else {
          updateDragOffset(targetDrag);
        }
      };

      inertiaRafRef.current = requestAnimationFrame(step);
    },
    [scrollAngle, stepDeg, updateDragOffset]
  );

  const handlePointerDown = (event) => {
    if (event.target.closest('button')) return;
    markUserActive();
    isInteractingRef.current = true;
    if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);

    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startOffset: dragOffsetRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    markUserActive();

    const dx = event.clientX - state.startX;
    if (Math.abs(dx) > 4) state.moved = true;

    const now = performance.now();
    const dt = Math.max(8, now - state.lastTime);
    const deltaX = event.clientX - state.lastX;
    const sensitivity = window.innerWidth < 640 ? 0.36 : 0.24;

    state.velocity = (deltaX * sensitivity * 16) / dt;
    state.lastX = event.clientX;
    state.lastTime = now;

    updateDragOffset(state.startOffset + dx * sensitivity);
  };

  const handlePointerUp = () => {
    const state = dragStateRef.current;
    if (!state.active) return;
    state.active = false;
    isInteractingRef.current = false;
    markUserActive();
    setIsDragging(false);

    if (state.moved) {
      startInertiaAndSnap(Math.max(-9, Math.min(9, state.velocity)));
    }
  };

  const rotateBySteps = (deltaSteps) => {
    markUserActive();
    if (inertiaRafRef.current) cancelAnimationFrame(inertiaRafRef.current);
    const targetTotal =
      Math.round((scrollAngle + dragOffsetRef.current) / stepDeg) * stepDeg -
      deltaSteps * stepDeg;
    const targetDrag = targetTotal - scrollAngle;

    let current = dragOffsetRef.current;
    const animateStep = () => {
      const diff = targetDrag - current;
      if (Math.abs(diff) > 0.2) {
        current += diff * 0.2;
        updateDragOffset(current);
        inertiaRafRef.current = requestAnimationFrame(animateStep);
      } else {
        updateDragOffset(targetDrag);
      }
    };
    inertiaRafRef.current = requestAnimationFrame(animateStep);
  };

  const jumpToIndex = (index) => {
    let diff = index - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    rotateBySteps(diff);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      rotateBySteps(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      rotateBySteps(1);
    }
  };

  return (
    <section
      id="lineup"
      ref={sectionRef}
      className="lineup"
      style={{ backgroundColor: activeColorway?.tint || activeShoe.bgTint }}
      aria-labelledby="lineup-heading"
    >
      <div className="container lineup__header">
        <div>
          <h2 id="lineup-heading" className="lineup__title">
            {siteConfig.lineup.title}
          </h2>
        </div>
        <p className="lineup__hint">{siteConfig.lineup.dragHint}</p>
      </div>

      {/* 3D Cylinder Ring */}
      <div
        ref={viewportRef}
        className={`lineup__viewport ${isDragging ? 'is-dragging' : ''}`}
        data-cursor="drag"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="region"
        aria-roledescription="carousel"
        aria-label="Hopla shoe collection 3D ring"
      >
        <div
          className="lineup__ring"
          style={{
            transform: `translateZ(-${radius}px) rotateY(${totalAngle}deg)`,
          }}
        >
          {shoes.map((shoe, idx) => {
            const itemAngle = idx * stepDeg;
            let rel = ((itemAngle + totalAngle) % 360 + 360) % 360;
            if (rel > 180) rel -= 360;
            const absRel = Math.abs(rel);
            const isFront = idx === activeIndex;
            const depthRatio = Math.max(0, 1 - absRel / 180);
            const cardScale = isFront ? 1.06 : 0.72 + depthRatio * 0.24;
            const cardOpacity = isFront ? 1 : 0.36 + depthRatio * 0.52;
            const shoeProgress = rel / 360 + 0.12;

            return (
              <div
                key={shoe.id}
                className={`lineup__slot ${isFront ? 'is-front' : ''}`}
                style={{
                  transform: `rotateY(${itemAngle}deg) translateZ(${radius}px) scale(${cardScale.toFixed(3)})`,
                  opacity: cardOpacity.toFixed(3),
                  zIndex: Math.round(depthRatio * 100),
                }}
              >
                <div
                  className="lineup__card"
                  style={{ '--card-tint': shoe.cardTint }}
                  onClick={() => {
                    if (dragStateRef.current.moved) return;
                    markUserActive();
                    if (isFront) {
                      onSelectShoe(shoe, colorByShoe[shoe.id] || 0);
                    } else {
                      jumpToIndex(idx);
                    }
                  }}
                >
                  <ShoeViewer
                    folder={shoe.folder}
                    alt={`${shoe.name} — ${shoe.type}`}
                    progress={shoeProgress}
                    colorFilter={shoe.colorways?.[colorByShoe[shoe.id] || 0]?.filter}
                    isActive={isFront}
                    eager={idx < 2}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls & Active Shoe Details */}
      <div className="container lineup__footer">
        <div className="lineup__controls">
          <button
            type="button"
            className="lineup__arrow"
            onClick={() => rotateBySteps(-1)}
            aria-label="Previous shoe"
            data-cursor="click"
          >
            ←
          </button>
          <div className="lineup__dots" role="tablist" aria-label="Choose a shoe">
            {shoes.map((shoe, idx) => (
              <button
                key={shoe.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show ${shoe.name}`}
                className={`lineup__dot ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => jumpToIndex(idx)}
                data-cursor="click"
              />
            ))}
          </div>
          <button
            type="button"
            className="lineup__arrow"
            onClick={() => rotateBySteps(1)}
            aria-label="Next shoe"
            data-cursor="click"
          >
            →
          </button>
        </div>

        <div key={activeShoe.id} className="lineup__info">
          <div className="lineup__meta">
            <span className="lineup__type">{activeShoe.type}</span>
            <h3 className="lineup__name">{activeShoe.name}</h3>
            <p className="lineup__desc">{activeShoe.description}</p>
            {activeShoe.colorways?.length > 1 && (
              <div className="lineup__swatches" role="group" aria-label={`Colorways for ${activeShoe.name}`}>
                {activeShoe.colorways.map((cw, cIdx) => (
                  <button
                    key={cw.id}
                    type="button"
                    aria-label={`${cw.name} colorway`}
                    aria-pressed={activeColorIndex === cIdx}
                    className={`lineup__swatch ${activeColorIndex === cIdx ? 'is-active' : ''}`}
                    style={{ '--swatch-color': cw.swatch }}
                    onClick={() => {
                      markUserActive();
                      setColorByShoe((prev) => ({ ...prev, [activeShoe.id]: cIdx }));
                    }}
                    data-cursor="click"
                  />
                ))}
                <span className="lineup__swatch-name">{activeColorway?.name}</span>
              </div>
            )}
          </div>

          <div className="lineup__actions">
            <div className="lineup__price-block">
              <span className="lineup__price">{formatInr(activeShoe.priceInr)}</span>
              {activeRating?.count > 0 && (
                <span className="lineup__rating" aria-label={`Rated ${activeRating.average} out of 5`}>
                  <span className="lineup__stars" aria-hidden="true">
                    {'★'.repeat(Math.round(activeRating.average))}
                    {'☆'.repeat(5 - Math.round(activeRating.average))}
                  </span>
                  <span>
                    {activeRating.average.toFixed(1)} ({activeRating.count})
                  </span>
                </span>
              )}
            </div>
            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                markUserActive();
                onSelectShoe(activeShoe, activeColorIndex);
              }}
              data-cursor="click"
            >
              {siteConfig.lineup.viewButtonLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
