import React from 'react';

function WorkspaceRail({ modules, statuses, onSelect, side }) {
  const isLeft = side === 'left';

  return (
    <nav
      aria-label={`${isLeft ? 'First' : 'Second'} four workspaces`}
      className={`clarivo-side-rail fixed top-1/2 z-30 hidden min-[900px]:flex -translate-y-1/2 flex-col items-center gap-3 rounded-[28px] border border-white/[0.10] bg-[#07121b]/38 px-1.5 py-4 shadow-[0_18px_60px_rgba(0,0,0,0.22)] backdrop-blur-md xl:gap-4 xl:px-2.5 xl:py-5 ${isLeft ? 'left-3 xl:left-5' : 'right-3 xl:right-5'}`}
    >
      <div className="mb-1 flex flex-col items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,.9)]" />
        <span className="clarivo-mono text-[7px] tracking-[0.18em] text-slate-500 [writing-mode:vertical-rl]">
          {isLeft ? 'DISCOVER' : 'BUILD'}
        </span>
      </div>

      <div className="absolute bottom-5 top-5 left-1/2 -z-10 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent" />

      {modules.map((module, index) => {
        const live = statuses?.[module.id];
        const pending = Number(live?.pendingCount || 0);
        return (
          <button
            key={module.id}
            type="button"
            onClick={() => onSelect(module.id)}
            aria-label={`Open workspace ${module.num}: ${module.title}`}
            title={`${module.num} · ${module.title}`}
            className="clarivo-rail-item group relative flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.10] bg-[#0a1821]/55 text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-white/30 hover:bg-[#102833]/90 xl:h-14 xl:w-14 xl:rounded-[20px]"
            style={{
              '--rail-accent': module.color,
              animationDelay: `${index * 90}ms`,
            }}
          >
            <span className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 xl:rounded-[20px]"
              style={{ background: `radial-gradient(circle at 50% 50%, ${module.color}22, transparent 72%)` }}
            />
            <span
              className="clarivo-mono relative z-10 text-[10px] font-semibold tracking-wider xl:text-xs"
              style={{ color: module.color }}
            >
              {module.num}
            </span>
            <span
              className="absolute -right-0.5 -top-0.5 z-20 h-2 w-2 rounded-full border border-[#07121b]"
              style={{
                backgroundColor: pending > 0 ? '#fbbf24' : '#6ee7b7',
                boxShadow: pending > 0 ? '0 0 9px rgba(251,191,36,.7)' : '0 0 8px rgba(110,231,183,.45)',
              }}
            />
            <span className="pointer-events-none absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#07121b]/95 px-2.5 py-1.5 text-[9px] font-semibold tracking-wide text-white opacity-0 shadow-xl transition-all duration-200 group-hover:opacity-100 2xl:block"
              style={{ [isLeft ? 'left' : 'right']: 'calc(100% + 10px)' }}
            >
              {module.short}
            </span>
          </button>
        );
      })}

      <div className="mt-1 flex flex-col items-center gap-1">
        <span className="h-1 w-1 rounded-full bg-amber-200/70 shadow-[0_0_8px_rgba(240,201,121,.75)]" />
        <span className="clarivo-mono text-[7px] tracking-[0.16em] text-slate-600 [writing-mode:vertical-rl]">
          0{isLeft ? '1' : '2'}—0{isLeft ? '4' : '8'}
        </span>
      </div>
    </nav>
  );
}

export default function WorkspaceDock({ modules, statuses, onSelect }) {
  return (
    <>
      <WorkspaceRail modules={modules.slice(0, 4)} statuses={statuses} onSelect={onSelect} side="left" />
      <WorkspaceRail modules={modules.slice(4, 8)} statuses={statuses} onSelect={onSelect} side="right" />
    </>
  );
}
