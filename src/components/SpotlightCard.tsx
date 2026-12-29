import React, { useRef } from 'react';

interface SpotlightCardProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function SpotlightCard({ id, className = '', children }: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;

    // Gentle max 2-degree 3D tilt around card center
    const rotateX = (-ny * 4).toFixed(3);
    const rotateY = (nx * 4).toFixed(3);

    el.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
    el.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
    el.style.setProperty('--spot-opacity', '1');
    el.style.transition = 'transform 80ms linear';
    el.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
    el.style.transition = 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <article
      ref={cardRef}
      id={id}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-card ${className}`}
    >
      <div className="spotlight-card-sheen" aria-hidden="true" />
      <div className="spotlight-card-glow" aria-hidden="true" />
      {children}
    </article>
  );
}
