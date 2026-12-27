import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  ShoppingBag,
  Wrench,
  FileSpreadsheet,
  ShieldCheck,
  MapPin,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { assetUrl } from '../utils/format';

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const duration = 1200;
          const startTime = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.round(target * eased));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

const EMBERS = [
  { left: '12%', bottom: '18%', dur: '4.6s', delay: '0s', size: '5px' },
  { left: '28%', bottom: '32%', dur: '5.4s', delay: '0.7s', size: '4px' },
  { left: '54%', bottom: '12%', dur: '4.2s', delay: '1.1s', size: '6px' },
  { left: '72%', bottom: '26%', dur: '5.8s', delay: '0.4s', size: '5px' },
  { left: '84%', bottom: '40%', dur: '4.9s', delay: '1.5s', size: '4px' },
  { left: '91%', bottom: '16%', dur: '5.1s', delay: '0.9s', size: '6px' },
];

export default function Hero() {
  const { settings, t } = useApp();

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-800 bg-slate-950"
    >
      {/* Background image */}
      <img
        src={assetUrl('/images/hero-welding.png')}
        alt="Master welder crafting heavy steel structure with glowing orange sparks"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      {/* Directional contrast overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/88 to-slate-950/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50" />

      {/* Floating ambient welding sparks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {EMBERS.map((e, idx) => (
          <span
            key={idx}
            style={{
              left: e.left,
              bottom: e.bottom,
              width: e.size,
              height: e.size,
              '--dur': e.dur,
              '--delay': e.delay,
            }}
            className="animate-float-spark absolute rounded-full bg-amber-300 shadow-[0_0_14px_4px_rgba(249,115,22,0.8)]"
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="max-w-3xl">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-orange-500/40 bg-slate-900/75 px-3.5 py-1.5 text-xs font-semibold text-orange-300 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Sawreji, Bhatni Bazar, UP - 274705</span>
            <span className="h-1 w-1 rounded-full bg-orange-400" />
            <span className="text-slate-200">GST Invoiced Workshop</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('heroHeadlinePre')}{' '}
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
              {t('heroHeadlineAccent')}
            </span>{' '}
            {t('heroHeadlinePost')}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {t('heroSubtitle')}
          </p>

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#products"
              className="btn-spark inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold text-white sm:text-base"
            >
              <ShoppingBag className="h-5 w-5" />
              {t('ctaShop')}
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#quote"
              className="btn-steel inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-display text-sm font-bold text-white sm:text-base"
            >
              <Wrench className="h-4 w-4 text-orange-400" />
              {t('ctaBook')}
            </a>
            <a
              href="#quote"
              className="btn-steel inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-display text-sm font-bold text-white sm:text-base"
            >
              <FileSpreadsheet className="h-4 w-4 text-amber-400" />
              {t('ctaQuote')}
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3.5 font-mono text-sm font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950"
            >
              <Phone className="h-4 w-4" />
              {t('callNow')}: {settings.rawPhone}
            </a>
          </div>

          {/* Trust chips */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-orange-400" />
              {t('trustWarranty')}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-amber-400" />
              {t('trustMeasure')}
            </span>
          </div>
        </div>

        {/* Animated KPI Stats Bar */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            { label: t('statProjects'), value: 1250, suffix: '+' },
            { label: t('statYears'), value: 12, suffix: '+' },
            { label: t('statFamilies'), value: 980, suffix: '+' },
            { label: t('statResponse'), value: 2, suffix: ' Hrs' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-700/70 bg-slate-900/75 p-4 backdrop-blur-md transition hover:border-orange-500/50 sm:p-5"
            >
              <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400 sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
