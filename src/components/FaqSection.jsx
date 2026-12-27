import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SEED_FAQS } from '../data/seedData';
import { HI_FAQS } from '../data/translations';
import { useApp } from '../context/AppContext';

export default function FaqSection() {
  const { language, t } = useApp();
  const [openIdx, setOpenIdx] = useState(0);
  const faqs = language === 'hi' ? HI_FAQS : SEED_FAQS;

  return (
    <section className="bg-slate-50 py-16 text-slate-900 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-700">
            {t('faqBadge')}
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {t('faqTitle')}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {t('faqSubtitle')}
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-orange-300"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-slate-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
