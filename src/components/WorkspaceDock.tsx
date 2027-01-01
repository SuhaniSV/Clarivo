import React from 'react';

const PALETTE_ACCENTS = {
  cyanGold: '#e8c77d',
  emeraldNeon: '#63f0bb',
  violetPulse: '#c4a5ff',
};

export default function WorkspaceDock({ modules, statuses, activeId, paletteId = 'cyanGold', onSelect }) {
  const accent = PALETTE_ACCENTS[paletteId] || PALETTE_ACCENTS.cyanGold;

  return (
    <nav
      aria-label="Quick workspace navigation"
      className="fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1 overflow-x-auto clarivo-dock-enter rounded-full border border-white/15 bg-[#070b14]/80 p-1.5 shadow-[0_16px_54px_rgba(0,0,0,0.42)] backdrop-blur-2xl"
      style={{ boxShadow: `0 16px 54px rgba(0,0,0,.42), 0 0 28px ${accent}18` }}
    >
      {modules.map((module) => {
        const isActive = activeId === module.id;
        const live = statuses?.[module.id];
        const pending = Number(live?.pendingCount || 0);
        return (
          <button
            key={module.id}
            type="button"
            onClick={() => onSelect(module.id)}
            aria-label={`Open ${module.num} ${module.title}`}
            title={module.title}
            className={`group relative flex shrink-0 items-center gap-2 rounded-full px-2.5 py-2 transition-all duration-300 hover:-translate-y-0.5 sm:px-3.5 ${isActive ? 'bg-white/[0.13]' : 'hover:bg-white/[0.08]'}`}
            style={{
              border: isActive ? `1px solid ${module.color}88` : '1px solid transparent',
              boxShadow: isActive ? `0 0 18px ${module.color}20` : 'none',
            }}
          >
            <span
              className="clarivo-mono text-[10px] font-medium tracking-wider transition-colors"
              style={{ color: isActive ? module.color : '#8d9aa9' }}
            >
              {module.num}
            </span>
            <span className="hidden whitespace-nowrap text-[10px] font-semibold tracking-wide text-slate-200 sm:inline">
              {module.short}
            </span>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: pending > 0 ? '#fbbf24' : '#6ee7b7' }}
            />
          </button>
        );
      })}
    </nav>
  );
}
