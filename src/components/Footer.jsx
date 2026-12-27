import React from 'react';
import { Flame, Phone, MessageCircle, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/format';

export default function Footer() {
  const { settings, t } = useApp();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Namaste ${settings.workshopName}! I need help with welding/fabrication/plumbing.`
  );

  return (
    <>
      <footer className="no-print border-t border-slate-800 bg-slate-950 pb-24 pt-12 text-slate-400 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold text-white">
                    {settings.workshopName}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-orange-400">
                    Welding • Metal Fabrication • Plumbing
                  </p>
                </div>
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                {t('footerDesc')}
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                {t('quickLinks')}
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  [t('navHome'), '#home'],
                  [t('navProducts'), '#products'],
                  [t('navServices'), '#services'],
                  [t('navQuote'), '#quote'],
                  [t('navGallery'), '#gallery'],
                  [t('navContact'), '#contact'],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a href={href} className="transition hover:text-orange-400">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                {t('contactWorkshop')}
              </h3>
              <div className="mt-3 space-y-2.5 text-sm">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <span>{settings.address}</span>
                </p>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 font-mono font-bold text-white hover:text-orange-400"
                >
                  <Phone className="h-4 w-4 text-emerald-400" />
                  {settings.phone}
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-semibold text-emerald-400 hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {settings.workshopName}. All rights reserved.
            </p>
            <p>Sawreji, Bhatni Bazar, Uttar Pradesh - 274705</p>
          </div>
        </div>
      </footer>

      {/* Mobile Floating Call + WhatsApp Action Bar */}
      <div className="no-print fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 sm:hidden">
        <a
          href={`tel:${settings.phone.replace(/\s+/g, '')}`}
          aria-label="Call workshop now"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white shadow-xl shadow-orange-500/40"
        >
          <Phone className="h-5 w-5" />
        </a>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/40"
        >
          <span className="animate-pulse-ring absolute inset-0 rounded-full bg-emerald-400" />
          <MessageCircle className="relative h-6 w-6" />
        </a>
      </div>
    </>
  );
}
