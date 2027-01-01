import React from 'react';

export default function WorkspaceDock({ modules, statuses, onSelect }) {
  return (
    <nav
      aria-label="Workspace shortcuts"
      className="clarivo-side-rail fixed left-3 xl:left-5 top-1/2 z-30 hidden max-h-[82vh] -translate-y-1/2 min-[900px]:flex flex-col items-center gap-2 overflow-y-auto rounded-[26px] border border-cyan-100/15 bg-[#061522]/78 px-2 py-3.5 shadow-[0_20px_70px_rgba(0,0,0,.42)] backdrop-blur-xl"
    >
      <div className="mb-1 flex flex-col items-center gap-1.5 px-1">
        <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(34,211,238,.95)]" />
        <span className="clarivo-mono text-[8px] font-semibold tracking-[0.18em] text-slate-300 [writing-mode:vertical-rl]">
          WORKSPACES
        </span>
      </div>

      <div className="absolute bottom-6 top-6 left-1/2 -z-10 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-200/35 to-transparent" />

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
            className="clarivo-rail-item group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0b1d2b]/90 text-slate-100 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-white/35 hover:bg-[#123044]"
            style={{
              '--rail-accent': module.color,
              animationDelay: `${index * 65}ms`,
            }}
          >
            <span
              className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: `radial-gradient(circle at 50% 50%, ${module.color}32, transparent 72%)` }}
            />
            <span
              className="clarivo-mono relative z-10 text-[11px] font-bold tracking-[0.04em]"
              style={{ color: module.color }}
            >
              {module.num}
            </span>
            <span
              className="absolute -right-0.5 -top-0.5 z-20 h-2 w-2 rounded-full border border-[#061522]"
              style={{
                backgroundColor: pending > 0 ? '#fbbf24' : '#6ee7b7',
                boxShadow: pending > 0 ? '0 0 9px rgba(251,191,36,.7)' : '0 0 8px rgba(110,231,183,.45)',
              }}
            />
            <span
              className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-30 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-cyan-100/20 bg-[#071522]/95 px-3 py-2 text-[11px] font-semibold tracking-wide text-white opacity-0 shadow-xl backdrop-blur-xl transition-all duration-200 group-hover:opacity-100 2xl:block"
            >
              {module.short}
            </span>
          </button>
        );
      })}

      <div className="mt-1 flex flex-col items-center gap-1 px-1">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-200/80 shadow-[0_0_9px_rgba(240,201,121,.8)]" />
        <span className="clarivo-mono text-[8px] tracking-[0.12em] text-slate-400 [writing-mode:vertical-rl]">
          01—{String(modules.length).padStart(2, '0')}
        </span>
      </div>
    </nav>
  );
}
