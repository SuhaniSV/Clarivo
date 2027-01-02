import React from 'react';

export default function FlippedModuleCard({ isFlipped, onClick, onMouseEnter, className = '', accentColor = '#a78bfa', children }) {
  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`clarivo-flip-card ${className}`}
      style={{
        '--workspace-accent': accentColor,
        perspective: '1600px',
        transformStyle: 'preserve-3d',
        WebkitTransformStyle: 'preserve-3d',
        transformOrigin: '50% 48%',
        willChange: 'transform, filter',
        backfaceVisibility: 'visible',
        filter: isFlipped
          ? `drop-shadow(0 28px 46px rgba(0,0,0,.30)) drop-shadow(0 0 24px ${accentColor}55)`
          : 'drop-shadow(0 12px 24px rgba(0,0,0,.18))',
        transform: isFlipped
          ? 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'
          : 'translate3d(0, 42px, -240px) rotateX(-13deg) rotateY(180deg) rotateZ(-2deg) scale(.82)',
        transition: 'transform 880ms cubic-bezier(.18,.88,.22,1), filter 650ms ease',
      }}
    >
      {children}
    </div>
  );
}
