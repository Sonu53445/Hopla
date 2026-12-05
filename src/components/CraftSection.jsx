import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { craftData } from '../data/craft';
import { ShoeViewer } from './ShoeViewer';
import './CraftSection.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * #craft (03 / Craft) — Interactive anatomy hotspot pins + construction specs.
 */
export function CraftSection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [activeNum, setActiveNum] = useState(craftData.specs[0].num);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(stageRef.current, {
        scale: 0.9,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="craft" ref={sectionRef} className="craft" aria-labelledby="craft-heading">
      <div className="container craft__inner" ref={stageRef}>
        <div className="craft__visual">
          <div className="craft__circle" aria-hidden="true" />
          <div className="craft__shoe">
            <ShoeViewer
              folder="bounce-boot"
              alt="Hopla Pace shoe cutaway view highlighting mesh upper and EVA sole"
              progress={0.05}
              isActive={true}
              eager={false}
              reducedMotion={reducedMotion}
            />

            {/* Interactive Shoe Hotspot Pins */}
            <div className="craft__hotspots" aria-label="Shoe construction hotspots">
              {craftData.specs.map((spec) => {
                const isActive = activeNum === spec.num;
                return (
                  <button
                    key={spec.num}
                    type="button"
                    className={`craft__pin ${isActive ? 'is-active' : ''}`}
                    style={{ left: `${spec.hotspot.x}%`, top: `${spec.hotspot.y}%` }}
                    aria-label={`Inspect ${spec.title}`}
                    aria-pressed={isActive}
                    data-cursor="click"
                    onMouseEnter={() => setActiveNum(spec.num)}
                    onFocus={() => setActiveNum(spec.num)}
                    onClick={() => setActiveNum(spec.num)}
                  >
                    <span>{spec.num}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="craft__body">
          <h2 id="craft-heading" className="craft__title">
            {craftData.title}
          </h2>
          <p className="craft__sub">{craftData.subtitle}</p>

          <div className="craft__specs">
            {craftData.specs.map((spec) => {
              const isActive = activeNum === spec.num;
              return (
                <button
                  key={spec.num}
                  type="button"
                  className={`craft__spec ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveNum(spec.num)}
                  onFocus={() => setActiveNum(spec.num)}
                  onClick={() => setActiveNum(spec.num)}
                  data-cursor="click"
                >
                  <span className="craft__spec-num">{spec.num}</span>
                  <div>
                    <h3 className="craft__spec-title">{spec.title}</h3>
                    <p className="craft__spec-detail">{spec.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
