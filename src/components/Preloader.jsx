import React, { useEffect, useState } from 'react';
import { Flame, Wrench } from 'lucide-react';

const SPARK_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 60 + (i % 4) * 32;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    size: 3 + (i % 3) * 2,
    delay: `${(i % 6) * 0.06}s`,
  };
});

export default function Preloader({ onComplete, workshopName = 'Suraj Works' }) {
  const [phase, setPhase] = useState('weld');

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('open'), 750);
    const t2 = window.setTimeout(() => onComplete?.(), 1300);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <div
      onClick={() => onComplete?.()}
      className={`fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden transition-opacity duration-300 ${
        phase === 'open' ? 'pointer-events-none opacity-0' : ''
      }`}
      aria-label="Loading application (click to skip)"
      role="status"
    >
      {/* Left steel shutter door */}
      <div className="animate-shutter-left absolute inset-y-0 left-0 w-1/2 border-r-2 border-orange-500/70 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 shadow-[inset_-12px_0_32px_rgba(0,0,0,0.65)]">
        <div className="h-full w-full bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_2px,transparent_2px,transparent_28px)]" />
      </div>

      {/* Right steel shutter door */}
      <div className="animate-shutter-right absolute inset-y-0 right-0 w-1/2 border-l-2 border-orange-500/70 bg-gradient-to-bl from-slate-950 via-slate-900 to-slate-800 shadow-[inset_12px_0_32px_rgba(0,0,0,0.65)]">
        <div className="h-full w-full bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_2px,transparent_2px,transparent_28px)]" />
      </div>

      {/* Molten vertical welding seam */}
      <div className="animate-spark-seam pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 origin-center bg-gradient-to-b from-transparent via-amber-300 to-transparent shadow-[0_0_24px_8px_rgba(249,115,22,0.85)]" />

      {/* Center crest & spark burst */}
      <div
        className={`relative z-10 flex flex-col items-center gap-4 text-center transition-all duration-500 ${
          phase === 'open' ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-orange-400/50 bg-slate-900/90 shadow-[0_0_55px_rgba(249,115,22,0.55)]">
          <div className="flex items-center -space-x-1 text-orange-400">
            <Flame className="h-10 w-10 fill-orange-500/30" />
            <Wrench className="h-7 w-7 text-amber-300" />
          </div>
          {SPARK_PARTICLES.map((sp) => (
            <span
              key={sp.id}
              style={{
                '--tx': sp.tx,
                '--ty': sp.ty,
                width: sp.size,
                height: sp.size,
                animationDelay: sp.delay,
              }}
              className="animate-spark-burst pointer-events-none absolute rounded-full bg-amber-300 shadow-[0_0_10px_#f97316]"
            />
          ))}
        </div>
        <div>
          <p className="font-display text-2xl font-extrabold tracking-wide text-white sm:text-3xl">
            {workshopName}
          </p>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.26em] text-orange-400">
            Welding • Fabrication • Plumbing
          </p>
        </div>
      </div>
    </div>
  );
}
