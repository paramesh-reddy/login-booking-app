import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  Monitor,
  Smartphone,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BookingRecord } from '../../types/app';
import { formatCurrency, formatDisplayDate, validateEmail } from '../../utils/validation';

const TIMEZONES = [
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Asia/Kolkata',
  'Asia/Singapore',
];

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
];

function getNext14Days(): Array<{ dateStr: string; dayName: string; dayNum: number; month: string }> {
  const result = [];
  const base = new Date(2026, 11, 17); // Dec 17, 2026
  for (let i = 0; i < 14; i++) {
    const dt = new Date(base);
    dt.setDate(base.getDate() + i);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    result.push({
      dateStr: `${yyyy}-${mm}-${dd}`,
      dayName: dt.toLocaleDateString('en-US', { weekday: 'long' }),
      dayNum: dt.getDate(),
      month: dt.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return result;
}

export const PublicBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    profile,
    services,
    availability,
    checkoutDraft,
    updateCheckoutDraft,
    resetCheckoutDraft,
    addBooking,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [viewportMode, setViewportMode] = useState<'web' | 'mobile'>('web');
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const activeServices = useMemo(() => {
    const enabled = services.filter((s) => s.enabled);
    return enabled.length > 0 ? enabled : services;
  }, [services]);

  const selectedService = useMemo(
    () => activeServices.find((s) => s.id === checkoutDraft.serviceId) || activeServices[0],
    [activeServices, checkoutDraft.serviceId]
  );

  const calendarDays = useMemo(() => getNext14Days(), []);

  const isDateAvailable = (dateStr: string, dayName: string): boolean => {
    const isBlocked = availability.overrides.some((o) => o.date === dateStr && o.unavailable);
    if (isBlocked) return false;
    const weekday = availability.weeklyHours.find((d) => d.day === dayName);
    return Boolean(weekday?.enabled);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setNameError(null);
    setEmailError(null);

    let hasErr = false;
    if (!checkoutDraft.clientName.trim()) {
      setNameError('Full name is required.');
      hasErr = true;
    }
    const eErr = validateEmail(checkoutDraft.clientEmail);
    if (eErr) {
      setEmailError(eErr);
      hasErr = true;
    }
    if (hasErr) return;

    const record = addBooking({
      clientName: checkoutDraft.clientName.trim(),
      clientEmail: checkoutDraft.clientEmail.trim(),
      serviceId: selectedService.id,
      serviceTitle: selectedService.title,
      date: checkoutDraft.date,
      time: checkoutDraft.time,
      timezone: checkoutDraft.timezone,
      durationMinutes: selectedService.durationMinutes,
      price: selectedService.price,
      status: 'Confirmed',
      notes: checkoutDraft.notes.trim(),
    });

    setConfirmedBooking(record);
    setStep(4);
  };

  const handleDownloadIcs = () => {
    if (!confirmedBooking) return;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:${confirmedBooking.serviceTitle} with ${profile.firstName} ${profile.lastName}`,
      `DESCRIPTION:${confirmedBooking.meetingLink}`,
      `DTSTART:${confirmedBooking.date.replace(/-/g, '')}T100000`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${confirmedBooking.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-neutral-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard/bookings')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#141518] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs font-mono text-neutral-500">
            forma.so/book/{profile.username}
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-neutral-100 border border-neutral-200 rounded-lg">
            <button
              type="button"
              onClick={() => setViewportMode('web')}
              aria-label="Web view"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewportMode === 'web'
                  ? 'bg-white text-[#141518] shadow-xs'
                  : 'text-neutral-500 hover:text-[#141518]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Web</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              aria-label="Mobile view"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewportMode === 'mobile'
                  ? 'bg-white text-[#141518] shadow-xs'
                  : 'text-neutral-500 hover:text-[#141518]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>
        </div>
      </header>

      <main
        className={`flex-1 w-full mx-auto px-4 sm:px-6 py-8 transition-all ${
          viewportMode === 'mobile' ? 'max-w-[420px]' : 'max-w-4xl'
        }`}
      >
        {/* Step Indicator */}
        {step < 4 && (
          <div className="mb-6 flex items-center justify-between text-xs text-neutral-500">
            <div className="flex items-center gap-2 font-medium">
              <span className={step === 1 ? 'text-[#141518] font-semibold' : ''}>1. Session</span>
              <span aria-hidden="true">/</span>
              <span className={step === 2 ? 'text-[#141518] font-semibold' : ''}>2. Date &amp; Time</span>
              <span aria-hidden="true">/</span>
              <span className={step === 3 ? 'text-[#141518] font-semibold' : ''}>3. Details</span>
            </div>
            <span className="font-mono tabular-nums">Step {step} of 3</span>
          </div>
        )}

        <div className="bg-white border border-neutral-200 rounded-2xl shadow-[0_12px_36px_rgba(20,21,24,0.05)] overflow-hidden">
          {step === 4 && confirmedBooking ? (
            /* STEP 4: Booking Confirmation */
            <div className="p-8 sm:p-10 text-center max-w-lg mx-auto">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="mt-4 font-mono text-xs text-neutral-400 tabular-nums">
                Booking ID: {confirmedBooking.id}
              </p>
              <h1 className="font-display text-2xl font-bold text-[#141518] mt-1">
                You are booked with {profile.firstName} {profile.lastName}
              </h1>
              <p className="text-sm text-neutral-500 mt-1.5">
                A calendar invitation has been prepared for{' '}
                <span className="font-medium text-[#141518]">{confirmedBooking.clientEmail}</span>.
              </p>

              <div className="mt-6 p-5 rounded-2xl bg-neutral-50 border border-neutral-200 text-left space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Session</span>
                  <span className="font-semibold text-[#141518]">{confirmedBooking.serviceTitle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Date</span>
                  <span className="font-medium text-[#141518] tabular-nums">
                    {formatDisplayDate(confirmedBooking.date)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Time</span>
                  <span className="font-mono text-[#141518] tabular-nums">
                    {confirmedBooking.time} ({confirmedBooking.timezone})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">Fee</span>
                  <span className="font-mono font-semibold text-[#141518] tabular-nums">
                    {formatCurrency(confirmedBooking.price)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#141518] bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Add to Calendar (.ics)</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/bookings')}
                  className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                >
                  View in Creator Dashboard
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetCheckoutDraft();
                  setConfirmedBooking(null);
                  setStep(1);
                }}
                className="mt-4 text-xs text-neutral-500 hover:text-[#141518] underline underline-offset-2 cursor-pointer"
              >
                Book another session
              </button>
            </div>
          ) : (
            <div
              className={`grid items-stretch ${
                viewportMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
              }`}
            >
              {/* Left Creator Summary Column */}
              <aside
                className={`${
                  viewportMode === 'mobile'
                    ? 'border-b'
                    : 'md:col-span-4 border-b md:border-b-0 md:border-r'
                } p-6 bg-neutral-50/80 border-neutral-200 flex flex-col justify-between`}
              >
                <div>
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.firstName} ${profile.lastName}`}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border border-neutral-200"
                  />
                  <p className="mt-3 text-xs font-medium text-neutral-500">{profile.role}</p>
                  <h1 className="font-display text-lg font-bold text-[#141518]">
                    {profile.firstName} {profile.lastName}
                  </h1>

                  <div className="mt-5 pt-5 border-t border-neutral-200 space-y-2.5 text-xs text-neutral-600">
                    <p className="font-semibold text-sm text-[#141518]">{selectedService.title}</p>
                    <p className="flex items-center gap-2 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{selectedService.durationMinutes} minutes</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Video className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{selectedService.format}</span>
                    </p>
                    {step >= 2 && checkoutDraft.date && (
                      <p className="flex items-center gap-2 tabular-nums text-[#141518] font-medium">
                        <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                        <span>
                          {formatDisplayDate(checkoutDraft.date)} · {checkoutDraft.time}
                        </span>
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{checkoutDraft.timezone}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-200 flex items-center justify-between">
                  <span className="text-xs text-neutral-500">Session fee</span>
                  <span className="font-display text-base font-bold text-[#141518] tabular-nums">
                    {formatCurrency(selectedService.price)}
                  </span>
                </div>
              </aside>

              {/* Right Interactive Step Content */}
              <div className={`${viewportMode === 'mobile' ? 'p-5' : 'md:col-span-8 p-6 sm:p-8'}`}>
                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#141518]">
                        Select a 1:1 session
                      </h2>
                      <p className="text-sm text-neutral-500 mt-0.5">
                        Choose the format that best matches what you want to cover
                      </p>
                    </div>

                    <div className="space-y-3">
                      {activeServices.map((svc) => {
                        const selected = svc.id === selectedService.id;
                        return (
                          <button
                            key={svc.id}
                            type="button"
                            onClick={() => updateCheckoutDraft({ serviceId: svc.id })}
                            className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#141518] bg-neutral-50'
                                : 'border-neutral-200 bg-white hover:border-neutral-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-display text-sm font-bold text-[#141518]">
                                  {svc.title}
                                </p>
                                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                                  {svc.description}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="font-mono text-sm font-semibold text-[#141518] tabular-nums">
                                  {formatCurrency(svc.price)}
                                </p>
                                <p className="text-xs text-neutral-400 tabular-nums">
                                  {svc.durationMinutes} min
                                </p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        Continue to Date &amp; Time
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#141518]">
                          Choose date &amp; time
                        </h2>
                        <p className="text-sm text-neutral-500 mt-0.5">
                          Showing open slots from {profile.firstName}&apos;s availability
                        </p>
                      </div>

                      <select
                        value={checkoutDraft.timezone}
                        onChange={(e) => updateCheckoutDraft({ timezone: e.target.value })}
                        aria-label="Select timezone"
                        className="h-9 px-3 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Date Grid */}
                    <div>
                      <p className="text-xs font-semibold text-neutral-700 mb-2">Available dates</p>
                      <div
                        className={`grid gap-2 ${
                          viewportMode === 'mobile' ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-7'
                        }`}
                      >
                        {calendarDays.map((d) => {
                          const available = isDateAvailable(d.dateStr, d.dayName);
                          const active = checkoutDraft.date === d.dateStr;
                          return (
                            <button
                              key={d.dateStr}
                              type="button"
                              disabled={!available}
                              onClick={() => updateCheckoutDraft({ date: d.dateStr })}
                              className={`py-2.5 px-1.5 rounded-xl border text-center transition-colors ${
                                !available
                                  ? 'bg-neutral-50 border-neutral-100 text-neutral-300 cursor-not-allowed'
                                  : active
                                  ? 'bg-[#141518] text-white border-[#141518] cursor-pointer'
                                  : 'bg-white border-neutral-200 text-[#141518] hover:border-neutral-400 cursor-pointer'
                              }`}
                            >
                              <span className="block text-[10px] opacity-75">
                                {d.dayName.slice(0, 3)}
                              </span>
                              <span className="block font-display text-sm font-bold tabular-nums mt-0.5">
                                {d.dayNum}
                              </span>
                              <span className="block text-[10px] opacity-75">{d.month}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time Slot Grid */}
                    <div>
                      <p className="text-xs font-semibold text-neutral-700 mb-2">Time slot</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const active = checkoutDraft.time === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => updateCheckoutDraft({ time: slot })}
                              className={`h-10 rounded-xl border text-xs font-mono font-medium tabular-nums flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#141518] text-white border-[#141518]'
                                  : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                              }`}
                            >
                              {active && <Check className="w-3.5 h-3.5" />}
                              <span>{slot}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-4 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-5 py-2.5 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                      >
                        Next: Your Details
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form onSubmit={handleConfirmBooking} noValidate className="space-y-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#141518]">
                        Enter your details
                      </h2>
                      <p className="text-sm text-neutral-500 mt-0.5">
                        We will send the calendar invite and meeting link to your email
                      </p>
                    </div>

                    <div>
                      <label htmlFor="guest-name" className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Full name
                      </label>
                      <input
                        id="guest-name"
                        type="text"
                        value={checkoutDraft.clientName}
                        onChange={(e) => {
                          updateCheckoutDraft({ clientName: e.target.value });
                          setNameError(null);
                        }}
                        placeholder="Alex Rivera"
                        className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white focus:outline-none ${
                          nameError
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-neutral-200 focus:border-[#141518]'
                        }`}
                      />
                      {nameError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{nameError}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="guest-email" className="block text-xs font-medium text-neutral-700 mb-1.5">
                        Email address
                      </label>
                      <input
                        id="guest-email"
                        type="email"
                        value={checkoutDraft.clientEmail}
                        onChange={(e) => {
                          updateCheckoutDraft({ clientEmail: e.target.value });
                          setEmailError(null);
                        }}
                        placeholder="alex@company.com"
                        className={`w-full h-11 px-3.5 text-sm rounded-xl border bg-white focus:outline-none ${
                          emailError
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-neutral-200 focus:border-[#141518]'
                        }`}
                      />
                      {emailError && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{emailError}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="guest-notes" className="block text-xs font-medium text-neutral-700 mb-1.5">
                        What would you like to focus on? (optional)
                      </label>
                      <textarea
                        id="guest-notes"
                        rows={3}
                        value={checkoutDraft.notes}
                        onChange={(e) => updateCheckoutDraft({ notes: e.target.value })}
                        placeholder="Share links or context ahead of the session..."
                        className="w-full p-3.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] resize-none"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-4 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
