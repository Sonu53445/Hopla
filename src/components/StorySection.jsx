import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { storyData } from '../data/story';
import './StorySection.css';

gsap.registerPlugin(ScrollTrigger);

function PillarShape({ shape }) {
  if (shape === 'cloud') {
    return (
      <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
        <path
          d="M19 46h27a11 11 0 0 0 1.4-21.9A15 15 0 0 0 18.2 21 12 12 0 0 0 19 46Z"
          fill="#FF5A36"
        />
      </svg>
    );
  }
  if (shape === 'spring') {
    return (
      <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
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
    <svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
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

/**
 * #story — About Hopla + 3 "Why Hopla" cards + "Meet the maker" card.
 * Features word-scrub reveal on headline as section enters.
 */
export function StorySection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const wordRefs = useRef([]);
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

      gsap.from(cardRefs.current.filter(Boolean), {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: '.story__pillars',
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const headlineWords = storyData.headline.split(' ');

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

        {/* Why Hopla — 3 playful SVG icon cards */}
        <div className="story__pillars-wrap">
          <h3 className="story__pillars-title">{storyData.pillarsTitle}</h3>
          <div className="story__pillars">
            {storyData.pillars.map((pillar, idx) => (
              <article
                key={pillar.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="story__card"
                style={{ '--pillar-tint': pillar.tint }}
              >
                <div className="story__icon-wrap">
                  <PillarShape shape={pillar.shape} />
                </div>
                <h4 className="story__card-title">{pillar.title}</h4>
                <p className="story__card-desc">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
