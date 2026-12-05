import { useEffect, useRef, useState } from 'react';
import './CylinderCursor.css';

/**
 * Desktop-only 3D-shaded rotating coral cylinder cursor:
 * - Lerps smoothly toward pointer
 * - Spins continuously + accelerates/tilts with mouse velocity
 * - States: "Click" (links/buttons), "Drag" (3D ring), "Swipe" (reviews), "Copy" (copy email)
 * - Squishes on press; disabled on touch devices and prefers-reduced-motion
 */
export function CylinderCursor({ reducedMotion }) {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef(null);
  const cylinderRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor');
      return;
    }

    document.body.classList.add('has-custom-cursor');

    let rafId = null;
    let visible = false;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let spinAngle = 0;
    let mode = 'default';
    let pressed = false;

    const getCursorMode = (target) => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('input, textarea, select')) return 'hidden';
      const explicit = target.closest('[data-cursor]');
      if (explicit) return explicit.getAttribute('data-cursor') || 'click';
      if (target.closest('a, button, [role="button"]')) return 'click';
      return 'default';
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }
      mode = getCursorMode(e.target);
    };

    const onPointerDown = () => {
      pressed = true;
    };

    const onPointerUp = () => {
      pressed = false;
    };

    const onMouseLeave = () => {
      visible = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const LABELS = {
      click: 'Click',
      drag: 'Drag',
      swipe: 'Swipe',
      copy: 'Copy',
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.22;
      currentY += dy * 0.22;

      const speed = Math.hypot(dx, dy);
      spinAngle = (spinAngle + 1.8 + Math.min(speed * 0.3, 10)) % 360;
      const tiltDeg = Math.max(-22, Math.min(22, dx * 0.55));

      const rootEl = cursorRef.current;
      const cylEl = cylinderRef.current;
      const lblEl = labelRef.current;

      if (rootEl && cylEl && lblEl) {
        const isHidden = !visible || mode === 'hidden';
        rootEl.style.opacity = isHidden ? '0' : '1';
        rootEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

        let baseScale = 1;
        if (mode === 'click' || mode === 'copy') baseScale = 1.48;
        if (mode === 'drag' || mode === 'swipe') baseScale = 1.8;

        const scaleX = pressed ? baseScale * 1.2 : baseScale;
        const scaleY = pressed ? baseScale * 0.76 : baseScale;

        cylEl.style.transform = `translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg) scale(${scaleX.toFixed(2)}, ${scaleY.toFixed(2)})`;
        cylEl.style.setProperty('--spin-offset', `${Math.sin((spinAngle * Math.PI) / 180) * 6}px`);

        lblEl.textContent = LABELS[mode] || '';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={cursorRef} className="cyl-cursor" aria-hidden="true">
      <div ref={cylinderRef} className="cyl-cursor__drum">
        <span className="cyl-cursor__shine" />
        <span className="cyl-cursor__cap-top" />
        <span className="cyl-cursor__cap-bottom" />
        <span ref={labelRef} className="cyl-cursor__label" />
      </div>
    </div>
  );
}
