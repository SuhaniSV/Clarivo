import React, { forwardRef, useEffect } from 'react';
import { gsap } from 'gsap';

const HoverTooltip = forwardRef(function HoverTooltip({ module, status }, ref) {
  useEffect(() => {
    const node = ref && 'current' in ref ? ref.current : null;
    if (!node) return undefined;
    const tween = gsap.fromTo(
      node,
      { autoAlpha: 0, y: 10, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.22, ease: 'power3.out' }
    );
    return () => tween.kill();
  }, [module?.id, ref]);

  if (!module) return null;

  return (
    <div
      ref={ref}
      className="fixed z-40 pointer-events-none -translate-x-1/2 -translate-y-[112%] w-[min(340px,calc(100vw-28px))] rounded-2xl border bg-[#071116]/95 p-3.5 text-left shadow-[0_18px_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
      style={{
        borderColor: (module.color || '#e2b857') + '88',
        boxShadow: '0 16px 58px rgba(0,0,0,.56), 0 0 24px ' + (module.color || '#e2b857') + '22',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="clarivo-mono text-[10px] tracking-[0.2em]" style={{ color: module.color }}>
            MODULE {module.num}
          </div>
          <div className="mt-0.5 text-sm font-extrabold tracking-wide text-white">
            {module.title}
          </div>
        </div>
        <span
          className="shrink-0 rounded-full border px-2 py-1 clarivo-mono text-[9px] tracking-wider"
          style={{
            color: status?.pendingCount > 0 ? '#fbbf24' : '#6ee7b7',
            borderColor: status?.pendingCount > 0 ? 'rgba(251,191,36,.35)' : 'rgba(110,231,183,.3)',
            background: status?.pendingCount > 0 ? 'rgba(245,158,11,.08)' : 'rgba(16,185,129,.08)',
          }}
        >
          {status?.statusLabel || 'LIVE'}
        </span>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
        {module.summary || module.desc}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2">
          <div className="clarivo-mono text-[9px] uppercase tracking-widest text-slate-500">Items</div>
          <div className="mt-0.5 text-lg font-bold tabular-nums text-white">{status?.itemCount ?? 0}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2">
          <div className="clarivo-mono text-[9px] uppercase tracking-widest text-slate-500">Pending</div>
          <div className="mt-0.5 text-lg font-bold tabular-nums" style={{ color: status?.pendingCount > 0 ? '#fbbf24' : '#6ee7b7' }}>
            {status?.pendingCount ?? 0}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/10 pt-2 clarivo-mono text-[9px] text-slate-500">
        <span className="truncate">OWNER · {status?.owner || module.owner}</span>
        <span className="shrink-0">UPDATED · {status?.lastUpdated || '—'}</span>
      </div>
    </div>
  );
});

export default HoverTooltip;
