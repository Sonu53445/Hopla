import { useEffect, useState } from 'react';
import './TouchRipple.css';

/**
 * Touch-only coral ripple effect on mobile taps.
 */
export function TouchRipple({ reducedMotion }) {
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    if (reducedMotion) return;

    const handlePointerDown = (event) => {
      if (event.pointerType !== 'touch') return;
      const id = `${Date.now()}-${Math.random()}`;
      setRipples((prev) => [...prev.slice(-4), { id, x: event.clientX, y: event.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 520);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [reducedMotion]);

  if (reducedMotion || ripples.length === 0) return null;

  return (
    <div className="touch-ripple-layer" aria-hidden="true">
      {ripples.map((r) => (
        <span key={r.id} className="touch-ripple" style={{ left: `${r.x}px`, top: `${r.y}px` }} />
      ))}
    </div>
  );
}
