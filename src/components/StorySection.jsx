import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { storyData } from '../data/story';
import './StorySection.css';

gsap.registerPlugin(ScrollTrigger);

function PillarShape({ shape }) {
  if (shape === 'cloud') {
    return (
      <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
        <path
          d="M19 46h27a11 11 0 0 0 1.4-21.9A15 15 0 0 0 18.2 21 12 12 0 0 0 19 46Z"
          fill="#FF5A36"
        />
      </svg>
    );
  }
  if (shape === 'spring') {
    return (
      <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
        <path
          d="M14 44c8-10 14-24 18-24s10 14 18 24"
          fill="none"
          stroke="#FF5A36"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="32" cy="14" r="6" fill="#1A1A1A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
      <circle cx="32" cy="32" r="22" fill="#FF5A36" />
      <circle cx="24" cy="27" r="3" fill="#1A1A1A" />
      <circle cx="40" cy="27" r="3" fill="#1A1A1A" />
      <path
        d="M22 37c2.5 5 17.5 5 20 0"
        fill="none"
        stroke="#1A1A1A"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HexBadge({ shape }) {
  return (
    <div className="story__hex-badge" aria-hidden="true">
      <svg className="story__hex-frame" viewBox="0 0 84 92" width="76" height="84">
        <path
          d="M36 4.5a12 12 0 0 1 12 0l26 15a12 12 0 0 1 6 10.4v30.2a12 12 0 0 1-6 10.4l-26 15a12 12 0 0 1-12 0l-26-15a12 12 0 0 1-6-10.4V29.9a12 12 0 0 1 6-10.4Z"
          fill="#FFFFFF"
          stroke="rgba(26, 26, 26, 0.06)"
          strokeWidth="1.5"
        />
      </svg>
      <span className="story__hex-icon">
        <PillarShape shape={shape} />
      </span>
    </div>
  );
}

/* Smooth sweeping wave passing exactly through the 3 milestone anchors */
const WAVE_PATH_D =
  'M 0,184 C 72,198 122,244 192,244 C 344,244 446,72 600,72 C 708,72 756,192 848,192 C 928,192 968,108 1044,108 C 1106,108 1152,124 1200,130';

/**
 * #story — About Hopla + Wave-style "Why Hopla" roadmap + "Meet the maker" card.
 * Features word-scrub reveal on headline and animated SVG wave draw on scroll.
 */
export function StorySection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const wordRefs = useRef([]);
  const wavePathRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Word scrub reveal on headline
      gsap.from(wordRefs.current.filter(Boolean), {
        y: 26,
        opacity: 0.12,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          end: 'top 35%',
          scrub: 0.6,
        },
      });

      // Draw the coral wave line across when "Why Hopla" enters
      const waveEl = wavePathRef.current;
      if (waveEl && typeof waveEl.getTotalLength === 'function') {
        const len = waveEl.getTotalLength();
        gsap.set(waveEl, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(waveEl, {
          strokeDashoffset: 0,
          duration: 1.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.story__pillars-wrap',
            start: 'top 78%',
            once: true,
          },
        });
      }

      gsap.from(cardRefs.current.filter(Boolean), {
        y: 28,
        opacity: 0,
        duration: 0.68,
        stagger: 0.14,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: '.story__pillars-wrap',
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const headlineWords = storyData.headline.split(' ');
  const pillarsTitleParts = storyData.pillarsTitle.replace(/\.$/, '');
  const hasDot = storyData.pillarsTitle.endsWith('.');

  return (
    <section id="story" ref={sectionRef} className="story" aria-labelledby="story-heading">
      <div className="container">
        <div className="story__top">
          <div className="story__intro">
            <h2 id="story-heading" className="story__title">
              {headlineWords.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className={`story__word ${word.includes('Hopla') ? 'story__word--accent' : ''}`}
                >
                  {word}{' '}
                </span>
              ))}
            </h2>
            <div className="story__copy">
              {storyData.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </div>

          {/* Meet the maker mini-card */}
          <aside className="story__maker" aria-label={storyData.maker.eyebrow}>
            <div className="story__maker-avatar" aria-hidden="true">
              {storyData.maker.initials}
            </div>
            <div className="story__maker-body">
              <span className="story__maker-eyebrow">{storyData.maker.eyebrow}</span>
              <strong className="story__maker-name">{storyData.maker.name}</strong>
              <span className="story__maker-role">{storyData.maker.role}</span>
              <p className="story__maker-note">{storyData.maker.note}</p>
            </div>
          </aside>
        </div>

        {/* Why Hopla — sweeping curved wave milestones */}
        <div className="story__pillars-wrap">
          <header className="story__pillars-head">
            <span className="story__pillars-eyebrow">
              <span className="story__eyebrow-line" aria-hidden="true" />
              <span>{storyData.pillarsEyebrow}</span>
              <span className="story__eyebrow-line" aria-hidden="true" />
            </span>
            <h3 className="story__pillars-title">
              {pillarsTitleParts}
              {hasDot && <span className="story__title-dot">.</span>}
            </h3>
          </header>

          <div className="story__wave-stage">
            {/* Desktop Horizontal Wave Line + Ambient Shadow */}
            <svg
              className="story__wave-svg"
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="story__wave-shadow"
                d={WAVE_PATH_D}
                transform="translate(0, 16)"
                fill="none"
              />
              <path ref={wavePathRef} className="story__wave-line" d={WAVE_PATH_D} fill="none" />
            </svg>

            {/* Mobile Vertical S-Wave Line */}
            <svg
              className="story__wave-svg-mobile"
              viewBox="0 0 60 400"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 30,24 C 48,90 12,150 30,200 C 48,250 12,315 30,376"
                fill="none"
                stroke="#FF5A36"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>

            <div className="story__pillars">
              {storyData.pillars.map((pillar, idx) => (
                <article
                  key={pillar.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`story__milestone story__milestone--${idx + 1}`}
                >
                  <div className="story__milestone-badge">
                    <HexBadge shape={pillar.shape} />
                  </div>

                  <div className="story__milestone-copy">
                    <span className="story__milestone-num" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <h4 className="story__card-title">{pillar.title}</h4>
                    <p className="story__card-desc">{pillar.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
