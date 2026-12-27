import React from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  Truck,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, assetUrl } from '../utils/format';

export default function AboutContactSection() {
  const { settings, t } = useApp();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Namaste ${settings.workshopName}! I have an enquiry regarding welding/fabrication/plumbing service.`
  );

  return (
    <>
      {/* About Us */}
      <section id="about" className="bg-slate-900 py-16 text-slate-100 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 shadow-2xl">
              <img
                src={assetUrl('/images/about-workshop.png')}
                alt="Suraj Welding, Fabrication & Plumbing Workshop"
                onError={(e) => {
                  e.currentTarget.src = assetUrl('/images/hero-welding.png');
                }}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-2 rounded-2xl border border-orange-500/40 bg-slate-950/95 p-4 shadow-xl backdrop-blur-sm sm:right-6">
              <p className="font-mono text-xs uppercase tracking-wider text-orange-400">
                {t('qualityPromise')}
              </p>
              <p className="font-display text-lg font-extrabold text-white">
                Jindal MS &amp; ISI CPVC
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              {t('aboutBadge')}
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
              {t('aboutTitle')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {t('aboutDesc1')} <strong>{settings.address}</strong>,{' '}
              <strong>{settings.workshopName}</strong> — {t('aboutDesc2')}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: t('featSteelTitle'), desc: t('featSteelDesc') },
                { icon: Award, title: t('featWeldTitle'), desc: t('featWeldDesc') },
                { icon: Truck, title: t('featCovTitle'), desc: t('featCovDesc') },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4"
                  >
                    <Icon className="h-6 w-6 text-orange-400" />
                    <p className="mt-2.5 text-sm font-bold text-white">{feat.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-slate-950 py-16 text-slate-100 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex rounded-full bg-orange-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-300">
                {t('contactBadge')}
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-white">
                {t('contactTitle')}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {t('contactSubtitle')}
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {t('workshopAddress')}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">{settings.address}</p>
                    <p className="mt-1 text-xs text-slate-400">{t('serving')}: {settings.serviceArea}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {t('phoneWhatsapp')}
                    </p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="mt-0.5 block font-mono text-lg font-extrabold text-white hover:text-orange-400"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {t('workingHours')}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {settings.workingHours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="btn-spark inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white"
                >
                  <Phone className="h-4 w-4" />
                  {t('callNow')}
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('whatsappChat')}
                </a>
              </div>
            </div>

            {/* Embedded Map for Bhatni Bazar, Uttar Pradesh - 274705 */}
            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl lg:col-span-7">
              <iframe
                title="Suraj Welding Workshop Location — Bhatni Bazar, Uttar Pradesh 274705"
                src="https://maps.google.com/maps?q=Bhatni%20Bazar%20Deoria%20Uttar%20Pradesh%20274705&t=&z=13&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[360px] w-full border-0 grayscale-[20%] contrast-[1.05]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
