import React, { useState } from 'react';
import {
  Flame,
  Wrench,
  Droplets,
  Calendar,
  MapPin,
  Upload,
  CheckCircle2,
  Send,
  X,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';
import { SEED_SERVICES } from '../data/seedData';
import { txService, txStatus } from '../data/translations';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';

const SERVICE_OPTIONS = [
  'Main Gate / Window Grill Fabrication',
  'Tractor Trolley / Truck / E-Rickshaw Body',
  'Balcony / Staircase SS Railing',
  'Rolling Shutter Installation / Repair',
  'Tin / Profile Shed Structure',
  'Overhead Water Tank Stand & Fitting',
  'Full House / Commercial Pipe Fitting',
  'Submersible Motor & Pump Installation',
  'Urgent Leakage Repair & Sanitary Fitting',
  'General Welding Repair Visit',
];

const TIME_SLOTS = [
  '8:00 AM – 10:00 AM',
  '10:00 AM – 12:00 PM',
  '12:00 PM – 3:00 PM',
  '3:00 PM – 6:00 PM',
  '6:00 PM – 8:00 PM',
];

export default function ServiceBookingSection() {
  const { currentUser, submitQuoteRequest, setDashboardOpen, setDashboardTab, language, t } = useApp();

  const [requestKind, setRequestKind] = useState('Custom Fabrication');
  const [serviceType, setServiceType] = useState(SERVICE_OPTIONS[0]);
  const [dimensions, setDimensions] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [address, setAddress] = useState(currentUser?.address || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      alert('Please select an image under 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoDataUrl(String(reader.result || ''));
      setPhotoName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = submitQuoteRequest({
      customerName: currentUser?.name || 'Customer',
      customerEmail: currentUser?.email || '',
      customerPhone: customerPhone || currentUser?.phone || '',
      requestKind,
      serviceType,
      dimensions,
      preferredDate,
      preferredTime,
      address,
      photoDataUrl,
      photoName,
    });
    if (created) {
      setSubmittedId(created.id);
      setDimensions('');
      setPhotoDataUrl('');
      setPhotoName('');
    }
  };

  const pickServiceCard = (svc) => {
    setRequestKind(svc.category === 'Plumbing' ? 'Plumber Visit' : 'Custom Fabrication');
    const matched = SERVICE_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(svc.category.toLowerCase())
    );
    setServiceType(matched || svc.title);
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="bg-brushed-steel relative border-y border-slate-800 py-16 sm:py-20">
      <div className="bg-industrial-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Services Overview Grid */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/35 bg-orange-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-orange-300">
            {t('svcBadge')}
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
            {t('svcTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            {t('svcSubtitle')}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SEED_SERVICES.map((rawSvc) => {
            const svc = txService(rawSvc, language);
            return (
              <div
                key={svc.id}
                className="group flex flex-col rounded-2xl border border-slate-700/70 bg-slate-900/80 p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-orange-500/60"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      svc.category === 'Plumbing'
                        ? 'bg-sky-500/15 text-sky-400'
                        : 'bg-orange-500/15 text-orange-400'
                    }`}
                  >
                    {svc.category === 'Plumbing' ? (
                      <Droplets className="h-6 w-6" />
                    ) : svc.category === 'Welding' ? (
                      <Flame className="h-6 w-6" />
                    ) : (
                      <Wrench className="h-6 w-6" />
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                    <Clock className="h-3 w-3 text-amber-400" />
                    {svc.turnaround}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-white">{svc.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{svc.desc}</p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                      {t('startingFrom')}
                    </span>
                    <span className="font-mono text-lg font-extrabold text-orange-400">
                      {formatINR(svc.startingPrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => pickServiceCard(rawSvc)}
                    className="rounded-xl border border-orange-500/40 bg-orange-500/15 px-3.5 py-2 text-xs font-bold text-orange-300 transition hover:bg-orange-500 hover:text-white"
                  >
                    {t('bookQuoteBtn')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Service Booking & Custom Quote Form */}
        <div
          id="quote"
          className="mt-16 grid scroll-mt-24 gap-8 overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/90 p-6 shadow-2xl sm:p-10 lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {t('quoteBadge')}
              </span>
              <h3 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {t('quoteTitle')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {t('quoteSubtitle')}
              </p>

              <div className="mt-6 space-y-3 text-sm text-slate-300">
                {[
                  t('quotePoint1'),
                  t('quotePoint2'),
                  t('quotePoint3'),
                  t('quotePoint4'),
                ].map((line) => (
                  <div key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            {submittedId && (
              <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                <p className="font-bold text-emerald-300">
                  Request {submittedId} Submitted!
                </p>
                <p className="mt-1 text-xs text-emerald-100/90">
                  You can track Admin quote approval and download the invoice inside{' '}
                  <strong>My Orders &amp; Invoices</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDashboardTab('quotes');
                    setDashboardOpen(true);
                  }}
                  className="mt-2.5 text-xs font-bold text-white underline hover:text-emerald-200"
                >
                  Open My Quotes Tracker →
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            {/* Request Kind Radio Pills */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-700 bg-slate-950/70 p-1.5">
              {['Custom Fabrication', 'Plumber Visit', 'Welder Visit'].map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setRequestKind(kind)}
                  className={`rounded-xl px-2 py-2.5 text-xs font-bold transition sm:text-sm ${
                    requestKind === kind
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {txStatus(kind, language)}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-service" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {t('serviceType')} *
                </label>
                <select
                  id="quote-service"
                  required
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quote-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {t('contactPhone')} *
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="quote-dimensions" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                {t('customDimensions')} *
              </label>
              <textarea
                id="quote-dimensions"
                rows={3}
                required
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder={t('customDimensionsPlaceholder')}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-orange-400" />
                  {t('preferredDate')} *
                </label>
                <input
                  id="quote-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                />
              </div>
              <div>
                <label htmlFor="quote-time" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                  {t('preferredTime')} *
                </label>
                <select
                  id="quote-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="quote-address" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                {t('siteAddress')} *
              </label>
              <input
                id="quote-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t('siteAddressPlaceholder')}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-500"
              />
            </div>

            {/* Optional Reference Photo Upload */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-300">
                {t('refPhotoLabel')}
              </span>
              {photoDataUrl ? (
                <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/75 p-2.5">
                  <img
                    src={photoDataUrl}
                    alt="Reference preview"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{photoName}</p>
                    <p className="text-xs text-emerald-400">{t('photoAttached')}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl('');
                      setPhotoName('');
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                    aria-label="Remove attached photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-950/50 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-orange-400 hover:text-orange-300">
                  <Upload className="h-4 w-4" />
                  <span>{t('uploadPhotoHint')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="visually-hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              className="btn-spark flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-base font-bold text-white"
            >
              <Send className="h-5 w-5" />
              {t('submitQuoteBtn')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
