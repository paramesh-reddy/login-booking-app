import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Search,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { DashboardShell } from '../../components/layout/DashboardShell';
import { useApp } from '../../context/AppContext';
import { BookingRecord, BookingStatus } from '../../types/app';
import { formatCurrency, formatDisplayDate } from '../../utils/validation';

type FilterTab = 'All' | 'Upcoming' | 'Pending' | 'Completed' | 'Cancelled';

const RESCHEDULE_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:30 PM',
  '03:00 PM',
  '04:30 PM',
];

const UPCOMING_DATES = [
  '2026-12-18',
  '2026-12-19',
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
];

export const BookingsDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    profile,
    services,
    toggleServiceEnabled,
    bookings,
    availability,
    calendars,
    acceptBooking,
    rescheduleBooking,
    cancelBooking,
    hasCompletedSetup,
    setHasCompletedSetup,
  } = useApp();

  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(hasCompletedSetup);

  // Feedback toast/banner
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'danger';
    message: string;
  } | null>(null);

  // Reschedule Slide-over Drawer
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [newDate, setNewDate] = useState('2026-12-22');
  const [newTime, setNewTime] = useState('10:00 AM');
  const [rescheduleNote, setRescheduleNote] = useState('');

  // Cancel Modal
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [notifyAttendee, setNotifyAttendee] = useState(true);

  const anyCalendarConnected = calendars.some((c) => c.connected);
  const anyDayEnabled = availability.weeklyHours.some((d) => d.enabled);

  const stats = useMemo(() => {
    const upcoming = bookings.filter((b) => b.status === 'Confirmed').length;
    const pending = bookings.filter((b) => b.status === 'Pending').length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const earnings = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((sum, b) => sum + b.price, 0);
    return { upcoming, pending, completed, earnings };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab === 'Upcoming' && b.status !== 'Confirmed') return false;
      if (activeTab === 'Pending' && b.status !== 'Pending') return false;
      if (activeTab === 'Completed' && b.status !== 'Completed') return false;
      if (activeTab === 'Cancelled' && b.status !== 'Cancelled') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.clientName.toLowerCase().includes(q) ||
          b.serviceTitle.toLowerCase().includes(q) ||
          b.clientEmail.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, activeTab, searchQuery]);

  const bookingUrl = `https://forma.so/book/${profile.username}`;

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl);
    } catch {
      // fallback silently
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleAccept = (booking: BookingRecord) => {
    acceptBooking(booking.id);
    setFeedback({
      type: 'success',
      message: `Confirmed session with ${booking.clientName}. Calendar invite sent.`,
    });
  };

  const openReschedule = (booking: BookingRecord) => {
    setRescheduleTarget(booking);
    setNewDate(booking.date);
    setNewTime(booking.time);
    setRescheduleNote('');
  };

  const submitReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    rescheduleBooking(rescheduleTarget.id, newDate, newTime, rescheduleNote.trim());
    setFeedback({
      type: 'success',
      message: `Rescheduled ${rescheduleTarget.clientName} to ${formatDisplayDate(newDate)} at ${newTime}.`,
    });
    setRescheduleTarget(null);
  };

  const openCancel = (booking: BookingRecord) => {
    setCancelTarget(booking);
    setCancelReason('');
    setCancelError(null);
    setNotifyAttendee(true);
  };

  const submitCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      setCancelError('Please provide a short reason for cancelling.');
      return;
    }
    cancelBooking(cancelTarget.id, cancelReason.trim());
    setFeedback({
      type: 'danger',
      message: `Booking ${cancelTarget.id} with ${cancelTarget.clientName} was cancelled.`,
    });
    setCancelTarget(null);
  };

  const renderStatusText = (status: BookingStatus) => {
    if (status === 'Confirmed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Confirmed</span>
        </span>
      );
    }
    if (status === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
          <Clock className="w-3.5 h-3.5" />
          <span>Pending</span>
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">
          <Check className="w-3.5 h-3.5" />
          <span>Completed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
        <XCircle className="w-3.5 h-3.5" />
        <span>Cancelled</span>
      </span>
    );
  };

  return (
    <DashboardShell
      title="Bookings"
      subtitle="Manage upcoming 1:1 sessions, pending requests, and reschedules"
      headerAction={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard/availability')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#141518] bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Set Availability</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/book/${profile.username}`)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>New Booking</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Figma Bookings Onboarding Banner (Dark Hero Card) */}
        {!bannerDismissed && (
          <section className="bg-[#141518] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-neutral-400">Bookings Setup</p>
              <h2 className="font-display text-lg sm:text-xl font-bold mt-1">
                Accept 1:1 bookings directly from your creator page
              </h2>
              <p className="text-sm text-neutral-300 mt-1.5">
                Confirm your weekly hours and connect Google or Outlook Calendar so clients only see
                available slots.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/dashboard/availability')}
                className="px-4 py-2.5 text-xs font-semibold text-[#141518] bg-white rounded-xl hover:bg-neutral-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                Configure Hours
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerDismissed(true);
                  setHasCompletedSetup(true);
                }}
                className="px-3 py-2.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </section>
        )}

        {/* Action Feedback Banner (matches Figma confirmed / cancelled banners) */}
        {feedback && (
          <div
            className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-3 text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span className="font-medium">{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="text-neutral-500 hover:text-[#141518] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 4 KPI Strip (Tabular Numerals) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-xs font-medium text-neutral-500">Upcoming Sessions</p>
            <p className="font-display text-2xl font-bold text-[#141518] mt-1 tabular-nums">
              {stats.upcoming}
            </p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-xs font-medium text-neutral-500">Pending Requests</p>
            <p className="font-display text-2xl font-bold text-[#141518] mt-1 tabular-nums">
              {stats.pending}
            </p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-xs font-medium text-neutral-500">Completed</p>
            <p className="font-display text-2xl font-bold text-[#141518] mt-1 tabular-nums">
              {stats.completed}
            </p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-xs font-medium text-neutral-500">Confirmed Revenue</p>
            <p className="font-display text-2xl font-bold text-[#141518] mt-1 tabular-nums">
              {formatCurrency(stats.earnings)}
            </p>
          </div>
        </section>

        {/* Two-column workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Filter Bar + Bookings List */}
          <div className="lg:col-span-8 space-y-4">
            {/* Segmented Filter Bar + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-neutral-100 border border-neutral-200/80 rounded-xl overflow-x-auto">
                {(['All', 'Upcoming', 'Pending', 'Completed', 'Cancelled'] as FilterTab[]).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tab
                          ? 'bg-white text-[#141518] shadow-xs font-semibold'
                          : 'text-neutral-600 hover:text-[#141518]'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <div className="relative sm:w-56">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search client or session..."
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518]"
                />
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-2xl p-10 text-center">
                <Calendar className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
                <h3 className="font-display text-base font-semibold text-[#141518]">
                  No bookings match this view
                </h3>
                <p className="text-sm text-neutral-500 mt-1">
                  Share your booking link or reset filters to see scheduled sessions.
                </p>
                <div className="mt-5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-[#141518] bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                  >
                    Show all bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/book/${profile.username}`)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 cursor-pointer"
                  >
                    Create test booking
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="bg-white border border-neutral-200 rounded-2xl p-5 transition-colors hover:border-neutral-300"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs text-neutral-400 tabular-nums">
                            {booking.id}
                          </span>
                          <span aria-hidden="true" className="text-neutral-300">
                            ·
                          </span>
                          {renderStatusText(booking.status)}
                          <span aria-hidden="true" className="text-neutral-300">
                            ·
                          </span>
                          <span className="text-xs font-mono text-neutral-600 tabular-nums">
                            {formatCurrency(booking.price)}
                          </span>
                        </div>

                        <h3 className="font-display text-base font-bold text-[#141518]">
                          {booking.serviceTitle}
                        </h3>

                        <p className="text-sm text-neutral-700">
                          <span className="font-medium">{booking.clientName}</span>
                          <span className="text-neutral-400 mx-1.5">·</span>
                          <span className="text-neutral-500">{booking.clientEmail}</span>
                        </p>

                        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600 tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                            <span>{formatDisplayDate(booking.date)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-neutral-400" />
                            <span>
                              {booking.time} ({booking.durationMinutes} min)
                            </span>
                          </span>
                        </div>

                        {booking.notes && booking.status !== 'Cancelled' && (
                          <p className="pt-1.5 text-xs text-neutral-500 leading-relaxed">
                            Note: {booking.notes}
                          </p>
                        )}
                        {booking.cancelReason && booking.status === 'Cancelled' && (
                          <p className="pt-1.5 text-xs text-red-600">
                            Cancellation reason: {booking.cancelReason}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                        {booking.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => handleAccept(booking)}
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Accept Request
                          </button>
                        )}
                        {booking.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() =>
                              setFeedback({
                                type: 'success',
                                message: `Meeting link ready: ${booking.meetingLink}`,
                              })
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Join Call</span>
                          </button>
                        )}
                        {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openReschedule(booking)}
                              className="px-3 py-1.5 text-xs font-medium text-[#141518] bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => openCancel(booking)}
                              className="px-3 py-1.5 text-xs font-medium text-red-600 bg-white border border-neutral-200 rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Session Offerings List (matching Figma Bookings bottom-left offerings section) */}
            <section className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#141518]">
                    Session Offerings
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Toggle which 1:1 sessions appear on your public booking page
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/book/${profile.username}`)}
                  className="text-xs font-medium text-[#5B3DF5] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Preview →
                </button>
              </div>

              <div className="divide-y divide-neutral-100">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          svc.enabled ? 'text-[#141518]' : 'text-neutral-400'
                        }`}
                      >
                        {svc.title}
                      </p>
                      <p className="text-xs font-mono text-neutral-500 tabular-nums mt-0.5">
                        {svc.durationMinutes} min · {formatCurrency(svc.price)} · {svc.format}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={svc.enabled}
                      aria-label={`Toggle ${svc.title}`}
                      onClick={() => toggleServiceEnabled(svc.id)}
                      className={`w-9 h-5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                        svc.enabled ? 'bg-[#141518]' : 'bg-neutral-200'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                          svc.enabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Dark Booking Link Card & Status Warnings (matching Figma b_2 / b_3) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-[#141518] text-white rounded-2xl p-5">
              <p className="text-xs font-medium text-neutral-400">Your Public Booking Link</p>
              <p className="font-mono text-xs text-neutral-200 mt-1.5 break-all bg-white/10 rounded-lg px-3 py-2">
                forma.so/book/{profile.username}
              </p>

              {(!anyDayEnabled || !anyCalendarConnected) && (
                <div className="mt-3 p-3 rounded-xl bg-red-500/15 border border-red-400/30 text-xs text-red-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                  <span>
                    {!anyDayEnabled
                      ? 'All weekly hours are paused. Enable at least one day in Availability.'
                      : 'No external calendar connected. Sync Google or Outlook to prevent double-bookings.'}
                  </span>
                </div>
              )}

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBookingLink}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#141518] bg-white rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/book/${profile.username}`)}
                  className="px-3 py-2 text-xs font-semibold text-white bg-white/15 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                >
                  Preview
                </button>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#141518]">
                  Availability Summary
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/availability')}
                  className="text-xs font-medium text-[#5B3DF5] hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <p className="text-xs text-neutral-500">
                Timezone: <span className="font-medium text-[#141518]">{availability.timezone}</span>
              </p>
              <div className="space-y-1.5 pt-1 border-t border-neutral-100">
                {availability.weeklyHours.map((day) => (
                  <div
                    key={day.day}
                    className="flex items-center justify-between text-xs tabular-nums"
                  >
                    <span className="text-neutral-600">{day.shortDay}</span>
                    {day.enabled && day.intervals.length > 0 ? (
                      <span className="font-mono text-[#141518]">
                        {day.intervals[0].start} – {day.intervals[0].end}
                      </span>
                    ) : (
                      <span className="text-neutral-400">Unavailable</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Reschedule Slide-Over Drawer (matching Figma b_3 4th frame) */}
      {rescheduleTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-title"
        >
          <div className="w-full max-w-md bg-white h-full border-l border-neutral-200 shadow-2xl flex flex-col">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h2 id="reschedule-title" className="font-display text-base font-bold text-[#141518]">
                  Reschedule Session
                </h2>
                <p className="text-xs text-neutral-500">
                  {rescheduleTarget.clientName} · {rescheduleTarget.serviceTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                aria-label="Close drawer"
                className="text-neutral-400 hover:text-[#141518] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitReschedule} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">Select new date</p>
                <div className="grid grid-cols-2 gap-2">
                  {UPCOMING_DATES.map((dateStr) => (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setNewDate(dateStr)}
                      className={`px-3 py-2.5 text-xs font-medium rounded-xl border text-left tabular-nums transition-colors cursor-pointer ${
                        newDate === dateStr
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {formatDisplayDate(dateStr)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">Select new time slot</p>
                <div className="grid grid-cols-3 gap-2">
                  {RESCHEDULE_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setNewTime(slot)}
                      className={`py-2.5 px-2 text-xs font-mono font-medium rounded-xl border tabular-nums transition-colors cursor-pointer ${
                        newTime === slot
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="reschedule-note" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Message for attendee (optional)
                </label>
                <textarea
                  id="reschedule-note"
                  rows={3}
                  value={rescheduleNote}
                  onChange={(e) => setRescheduleNote(e.target.value)}
                  placeholder="Let them know why the time shifted..."
                  className="w-full p-3 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:border-[#141518] resize-none"
                />
              </div>

              <div className="pt-4 border-t border-neutral-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                >
                  Confirm Reschedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal (matching Figma b_4 1st frame) */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          <div className="w-full max-w-[420px] bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="cancel-modal-title" className="font-display text-base font-bold text-[#141518]">
                  Cancel this booking?
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  {cancelTarget.clientName} · {formatDisplayDate(cancelTarget.date)} at{' '}
                  {cancelTarget.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                aria-label="Close modal"
                className="text-neutral-400 hover:text-[#141518] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitCancel} className="mt-4 space-y-4">
              <div>
                <label htmlFor="cancel-reason" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Reason for cancellation
                </label>
                <textarea
                  id="cancel-reason"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => {
                    setCancelReason(e.target.value);
                    setCancelError(null);
                  }}
                  placeholder="Share a brief explanation with the attendee..."
                  className={`w-full p-3 text-sm rounded-xl border focus:outline-none resize-none ${
                    cancelError
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-neutral-200 focus:border-[#141518]'
                  }`}
                />
                {cancelError && <p className="mt-1 text-xs text-red-600">{cancelError}</p>}
              </div>

              <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyAttendee}
                  onChange={(e) => setNotifyAttendee(e.target.checked)}
                  className="w-4 h-4 accent-[#141518] rounded cursor-pointer"
                />
                <span>Send cancellation email to {cancelTarget.clientEmail}</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                >
                  Keep Booking
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 cursor-pointer"
                >
                  Cancel Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
