import React from 'react';

export default function FlippedModuleCard({ isFlipped, onClick, className = '', children }) {
  return (
    <div
      onClick={onClick}
      className={className}
      style={{
        transformStyle: 'preserve-3d',
        WebkitTransformStyle: 'preserve-3d',
        transformOrigin: '50% 50%',
        willChange: 'transform',
        backfaceVisibility: 'visible',
        transform: isFlipped
          ? 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'
          : 'translate3d(0, 28px, -190px) rotateX(-10deg) rotateY(180deg) rotateZ(-1.5deg) scale(0.76)',
        transition: 'transform 1050ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {children}
    </div>
  );
}
