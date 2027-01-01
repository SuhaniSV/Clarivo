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
          ? 'translateZ(0px) rotateY(0deg) scale(1)'
          : 'translateZ(-28px) rotateY(180deg) scale(0.95)',
        transition: 'transform 780ms cubic-bezier(0.65, 0, 0.35, 1)',
      }}
    >
      {children}
    </div>
  );
}
