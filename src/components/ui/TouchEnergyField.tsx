import { useEffect, useRef, useState } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/**
 * Global touch-sensing & cursor spotlight overlay for Sentra's futuristic glass cockpit.
 * Renders soft theme-tinted glow following the pointer and crisp expanding ripple rings on tap/click.
 * Uses pointer-events-none so it never interferes with UI interactions.
 */
export function TouchEnergyField() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const move = (x: number, y: number) => {
      if (!glowRef.current) return;
      glowRef.current.style.transform = `translate3d(${x - 160}px, ${y - 160}px, 0)`;
      glowRef.current.style.opacity = '1';
    };

    const spawnRipple = (x: number, y: number) => {
      const id = ++idRef.current;
      setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };

    const onPointerMove = (e: PointerEvent) => move(e.clientX, e.clientY);
    const onPointerDown = (e: PointerEvent) => {
      move(e.clientX, e.clientY);
      spawnRipple(e.clientX, e.clientY);
    };
    const onLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = '0';
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[5] overflow-hidden no-print"
    >
      {/* Smooth Theme-Tinted Pointer/Touch Spotlight */}
      <div
        ref={glowRef}
        className="w-[320px] h-[320px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--sentra-accent) 22%, transparent) 0%, transparent 68%)',
          willChange: 'transform',
        }}
      />

      {/* Crisp Capacitive Touch Shockwave Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="sentra-touch-ripple"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
}
