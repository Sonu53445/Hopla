import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { HeroScroll } from './components/HeroScroll';
import { StorySection } from './components/StorySection';
import { LineupSection } from './components/LineupSection';
import { CraftSection } from './components/CraftSection';
import { ReviewsSection } from './components/ReviewsSection';
import { FooterSection } from './components/FooterSection';
import { QuickViewModal } from './components/QuickViewModal';
import { ReviewModal } from './components/ReviewModal';
import { CylinderCursor } from './components/CylinderCursor';
import { TouchRipple } from './components/TouchRipple';

gsap.registerPlugin(ScrollTrigger);

/**
 * Full Hopla Landing Page:
 * Hero -> #story -> #lineup -> #craft -> #reviews -> #contact
 */
export default function App() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [selectedModal, setSelectedModal] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [prefilledShoe, setPrefilledShoe] = useState('');

  const lenisRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync Lenis smooth scroll with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause Lenis while any modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedModal || reviewModalOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedModal, reviewModalOpen]);

  const handleNavigate = useCallback((href) => {
    const target = document.querySelector(href);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  const handleEnquire = useCallback(
    (shoeLabel) => {
      setSelectedModal(null);
      setPrefilledShoe(shoeLabel);
      setTimeout(() => handleNavigate('#contact'), 90);
    },
    [handleNavigate]
  );

  const handleSeeAllReviews = useCallback(
    (shoeId) => {
      setSelectedModal(null);
      setReviewFilter(shoeId);
      setTimeout(() => handleNavigate('#reviews'), 90);
    },
    [handleNavigate]
  );

  return (
    <>
      <CylinderCursor reducedMotion={reducedMotion} />
      <TouchRipple reducedMotion={reducedMotion} />

      <Navbar onNavigate={handleNavigate} />

      <main>
        <HeroScroll reducedMotion={reducedMotion} />
        <StorySection reducedMotion={reducedMotion} />
        <LineupSection
          reducedMotion={reducedMotion}
          modalOpen={Boolean(selectedModal) || reviewModalOpen}
          onSelectShoe={(shoe, colorIndex = 0) => setSelectedModal({ shoe, colorIndex })}
        />
        <CraftSection reducedMotion={reducedMotion} />
        <ReviewsSection
          activeFilter={reviewFilter}
          onChangeFilter={setReviewFilter}
          reducedMotion={reducedMotion}
          onOpenShareModal={() => setReviewModalOpen(true)}
        />
      </main>

      <FooterSection
        prefilledShoe={prefilledShoe}
        reducedMotion={reducedMotion}
        onNavigate={handleNavigate}
      />

      <QuickViewModal
        shoe={selectedModal?.shoe || null}
        initialColorIndex={selectedModal?.colorIndex || 0}
        reducedMotion={reducedMotion}
        onClose={() => setSelectedModal(null)}
        onEnquire={handleEnquire}
        onSeeAllReviews={handleSeeAllReviews}
      />

      <ReviewModal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} />
    </>
  );
}
