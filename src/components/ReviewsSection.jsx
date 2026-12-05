import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { shoes } from '../data/shoes';
import { computeReviewSummary, formatReviewDate, reviews } from '../data/reviews';
import './ReviewsSection.css';

gsap.registerPlugin(ScrollTrigger);

function ReviewCard({ review, shoe, reducedMotion }) {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
    cardRef.current.style.transform = `perspective(700px) rotateX(${(ny * 5).toFixed(1)}deg) rotateY(${(nx * 6).toFixed(1)}deg) translateY(-3px)`;
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
  };

  return (
    <article
      ref={cardRef}
      className="review-card"
      data-cursor="swipe"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="review-card__head">
        <div
          className="review-card__avatar"
          style={{ backgroundColor: shoe?.chipBg || 'var(--tint-peach)' }}
          aria-hidden="true"
        >
          {review.name.charAt(0)}
        </div>
        <div className="review-card__author">
          <strong>{review.name}</strong>
          <span>{review.city}</span>
        </div>
        <div className="review-card__stars" aria-label={`${review.rating} out of 5 stars`}>
          {'★'.repeat(review.rating)}
          <span className="review-card__stars-empty">{'★'.repeat(5 - review.rating)}</span>
        </div>
      </div>

      <p className="review-card__text">“{review.text}”</p>

      <div className="review-card__foot">
        <span
          className="review-card__shoe-chip"
          style={{ backgroundColor: shoe?.chipBg || 'var(--tint-peach)' }}
        >
          {shoe?.name || review.shoeId}
        </span>
        <time className="review-card__date" dateTime={review.dateISO}>
          {formatReviewDate(review.dateISO)}
        </time>
      </div>
    </article>
  );
}

/**
 * #reviews (04 / Reviews) — "What walkers say":
 * - Honesty badge whenever any displayed review has `sample: true`
 * - Filter chips ("All" + each shoe), animated staggered transitions
 * - Left summary card: animated count-up average, sequential stars, 5->1 animated bars
 * - Desktop: 2 counter-moving marquees reacting to scroll velocity (pause on hover)
 * - Mobile: swipeable snap carousel with dots
 * - Reduced motion: clean static grid
 */
export function ReviewsSection({
  activeFilter = 'all',
  onChangeFilter,
  reducedMotion,
  onOpenShareModal,
}) {
  const sectionRef = useRef(null);
  const topTrackRef = useRef(null);
  const botTrackRef = useRef(null);
  const carouselRef = useRef(null);

  const [inView, setInView] = useState(false);
  const [displayAvg, setDisplayAvg] = useState(0);
  const [filledStars, setFilledStars] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  const shoeById = useMemo(() => {
    const map = {};
    for (const s of shoes) map[s.id] = s;
    return map;
  }, []);

  const displayedReviews = useMemo(() => {
    if (activeFilter === 'all') return reviews;
    return reviews.filter((r) => r.shoeId === activeFilter);
  }, [activeFilter]);

  const hasSampleReviews = useMemo(
    () => displayedReviews.some((r) => r.sample === true),
    [displayedReviews]
  );

  const summary = useMemo(() => computeReviewSummary(displayedReviews), [displayedReviews]);

  // Trigger summary animations when entering viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Animate average count-up and sequential star fill when summary or visibility changes
  useEffect(() => {
    if (!inView && !reducedMotion) return;

    if (reducedMotion) {
      setDisplayAvg(summary.average);
      setFilledStars(Math.round(summary.average));
      return;
    }

    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: summary.average,
      duration: 0.75,
      ease: 'power2.out',
      onUpdate: () => setDisplayAvg(Math.round(obj.val * 10) / 10),
    });

    setFilledStars(0);
    const targetStars = Math.round(summary.average);
    const timers = [];
    for (let s = 1; s <= targetStars; s++) {
      timers.push(setTimeout(() => setFilledStars(s), s * 110));
    }

    return () => {
      tween.kill();
      timers.forEach(clearTimeout);
    };
  }, [summary.average, inView, reducedMotion]);

  // Subtle scroll-velocity reaction (skew + speed) on the 2 marquee rows
  useEffect(() => {
    if (reducedMotion) return;

    let skewVal = 0;
    let rafId = null;

    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = self.getVelocity();
        skewVal = Math.max(-4, Math.min(4, v / 600));
      },
    });

    const syncSkew = () => {
      skewVal *= 0.9;
      const s = skewVal.toFixed(2);
      if (topTrackRef.current) {
        topTrackRef.current.style.setProperty('--scroll-skew', `${s}deg`);
      }
      if (botTrackRef.current) {
        botTrackRef.current.style.setProperty('--scroll-skew', `${(-skewVal).toFixed(2)}deg`);
      }
      rafId = requestAnimationFrame(syncSkew);
    };
    rafId = requestAnimationFrame(syncSkew);

    return () => {
      st.kill();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleSelectChip = (id) => {
    if (id === activeFilter) return;
    setCarouselIndex(0);
    if (carouselRef.current) carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    setAnimKey((k) => k + 1);
    onChangeFilter?.(id);
  };

  // Split cards cleanly across two opposite-direction marquee rows
  const rowA = useMemo(() => {
    const items = displayedReviews.filter((_, i) => i % 2 === 0);
    return items.length ? items : displayedReviews;
  }, [displayedReviews]);

  const rowB = useMemo(() => {
    const items = displayedReviews.filter((_, i) => i % 2 === 1);
    return items.length ? items : displayedReviews;
  }, [displayedReviews]);

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setCarouselIndex(Math.max(0, Math.min(displayedReviews.length - 1, idx)));
  };

  return (
    <section id="reviews" ref={sectionRef} className="reviews" aria-labelledby="reviews-heading">
      <div className="container">
        <div className="reviews__header">
          <div>
            <h2 id="reviews-heading" className="reviews__title">
              What walkers say
            </h2>
          </div>

          {hasSampleReviews && (
            <div className="reviews__sample-badge" role="note">
              Sample reviews - will be replaced with real customer feedback
            </div>
          )}
        </div>

        {/* Filter Chips */}
        <div className="reviews__chips" role="tablist" aria-label="Filter reviews by shoe">
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'all'}
            className={`reviews__chip ${activeFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => handleSelectChip('all')}
            data-cursor="click"
          >
            All ({reviews.length})
          </button>
          {shoes.map((shoe) => (
            <button
              key={shoe.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === shoe.id}
              className={`reviews__chip ${activeFilter === shoe.id ? 'is-active' : ''}`}
              onClick={() => handleSelectChip(shoe.id)}
              data-cursor="click"
            >
              {shoe.name}
            </button>
          ))}
        </div>

        <div className="reviews__layout">
          {/* Left: Summary Card */}
          <aside className="reviews__summary" aria-label="Rating breakdown">
            <div className="reviews__avg-row">
              <span className="reviews__avg-num">{displayAvg.toFixed(1)}</span>
              <div>
                <div className="reviews__avg-stars" aria-label={`${summary.average} out of 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`reviews__avg-star ${star <= filledStars ? 'is-filled' : ''}`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="reviews__based-on">
                  Based on {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>

            <div className="reviews__bars">
              {summary.distribution.map((row) => (
                <div key={row.stars} className="reviews__bar-row">
                  <span className="reviews__bar-label">{row.stars}★</span>
                  <div className="reviews__bar-track">
                    <div
                      className="reviews__bar-fill"
                      style={{ width: inView || reducedMotion ? `${row.pct}%` : '0%' }}
                    />
                  </div>
                  <span className="reviews__bar-count">{row.count}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn-accent reviews__share-btn"
              onClick={onOpenShareModal}
              data-cursor="click"
            >
              Share your review
            </button>
          </aside>

          {/* Right: Desktop 2-row opposite marquees (or static grid under reduced motion) */}
          <div key={animKey} className="reviews__showcase">
            {reducedMotion ? (
              <div className="reviews__static-grid">
                {displayedReviews.map((rev) => (
                  <ReviewCard
                    key={rev.id}
                    review={rev}
                    shoe={shoeById[rev.shoeId]}
                    reducedMotion={true}
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="reviews__marquees">
                  <div className="reviews__marquee-row">
                    <div ref={topTrackRef} className="reviews__marquee-track reviews__marquee-track--fwd">
                      {[...rowA, ...rowA].map((rev, i) => (
                        <ReviewCard
                          key={`${rev.id}-a-${i}`}
                          review={rev}
                          shoe={shoeById[rev.shoeId]}
                          reducedMotion={reducedMotion}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="reviews__marquee-row">
                    <div ref={botTrackRef} className="reviews__marquee-track reviews__marquee-track--rev">
                      {[...rowB, ...rowB].map((rev, i) => (
                        <ReviewCard
                          key={`${rev.id}-b-${i}`}
                          review={rev}
                          shoe={shoeById[rev.shoeId]}
                          reducedMotion={reducedMotion}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mobile Swipeable Snap Carousel */}
                <div className="reviews__mobile-wrap">
                  <div
                    ref={carouselRef}
                    className="reviews__carousel"
                    onScroll={handleCarouselScroll}
                  >
                    {displayedReviews.map((rev) => (
                      <div key={rev.id} className="reviews__carousel-slide">
                        <ReviewCard
                          review={rev}
                          shoe={shoeById[rev.shoeId]}
                          reducedMotion={false}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="reviews__carousel-dots" aria-hidden="true">
                    {displayedReviews.map((rev, i) => (
                      <button
                        key={rev.id}
                        type="button"
                        className={`reviews__carousel-dot ${i === carouselIndex ? 'is-active' : ''}`}
                        onClick={() => {
                          if (!carouselRef.current) return;
                          carouselRef.current.scrollTo({
                            left: i * carouselRef.current.clientWidth,
                            behavior: 'smooth',
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
