import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  Copy,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { DashboardShell } from '../../components/layout/DashboardShell';
import { useApp } from '../../context/AppContext';
import { AvailabilitySettings } from '../../types/app';
import { formatDisplayDate } from '../../utils/validation';

const TIME_OPTIONS = [
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
];

const TIMEZONES = [
  'America/Los_Angeles',
  'America/New_York',
  'Europe/London',
  'Asia/Kolkata',
  'Asia/Singapore',
];

export const AvailabilityPage: React.FC = () => {
  const navigate = useNavigate();
  const { availability, updateAvailability } = useApp();

  const [draft, setDraft] = useState<AvailabilitySettings>(() =>
    JSON.parse(JSON.stringify(availability))
  );
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Add Unavailable Days Modal (Figma b_5 bottom-left)
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideDate, setOverrideDate] = useState('2026-12-26');
  const [overrideReason, setOverrideReason] = useState('');

  // Discard Changes Modal (Figma b_2 bottom dashed box)
  const [pendingNavPath, setPendingNavPath] = useState<string | null>(null);

  const mutateDraft = (updater: (prev: AvailabilitySettings) => AvailabilitySettings) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
    setSavedNotice(false);
    setValidationError(null);
  };

  const toggleDay = (dayIndex: number) => {
    mutateDraft((prev) => ({
      ...prev,
      weeklyHours: prev.weeklyHours.map((d, idx) =>
        idx === dayIndex
          ? {
              ...d,
              enabled: !d.enabled,
              intervals:
                d.intervals.length === 0
                  ? [{ id: `${d.shortDay}-1`, start: '09:00 AM', end: '05:00 PM' }]
                  : d.intervals,
            }
          : d
      ),
    }));
  };

  const updateInterval = (
    dayIndex: number,
    intervalId: string,
    field: 'start' | 'end',
    value: string
  ) => {
    mutateDraft((prev) => ({
      ...prev,
      weeklyHours: prev.weeklyHours.map((d, idx) =>
        idx === dayIndex
          ? {
              ...d,
              intervals: d.intervals.map((iv) =>
                iv.id === intervalId ? { ...iv, [field]: value } : iv
              ),
            }
          : d
      ),
    }));
  };

  const addInterval = (dayIndex: number) => {
    mutateDraft((prev) => ({
      ...prev,
      weeklyHours: prev.weeklyHours.map((d, idx) =>
        idx === dayIndex
          ? {
              ...d,
              enabled: true,
              intervals: [
                ...d.intervals,
                { id: `${d.shortDay}-${Date.now()}`, start: '01:00 PM', end: '05:00 PM' },
              ],
            }
          : d
      ),
    }));
  };

  const removeInterval = (dayIndex: number, intervalId: string) => {
    mutateDraft((prev) => ({
      ...prev,
      weeklyHours: prev.weeklyHours.map((d, idx) =>
        idx === dayIndex
          ? {
              ...d,
              intervals: d.intervals.filter((iv) => iv.id !== intervalId),
              enabled: d.intervals.length > 1 ? d.enabled : false,
            }
          : d
      ),
    }));
  };

  const copyMondayToWeekdays = (sourceIndex: number) => {
    const source = draft.weeklyHours[sourceIndex];
    mutateDraft((prev) => ({
      ...prev,
      weeklyHours: prev.weeklyHours.map((d, idx) =>
        idx < 5
          ? {
              ...d,
              enabled: source.enabled,
              intervals: source.intervals.map((iv, i) => ({
                ...iv,
                id: `${d.shortDay}-${Date.now()}-${i}`,
              })),
            }
          : d
      ),
    }));
  };

  const handleSave = () => {
    for (const day of draft.weeklyHours) {
      if (!day.enabled) continue;
      for (const iv of day.intervals) {
        if (TIME_OPTIONS.indexOf(iv.end) <= TIME_OPTIONS.indexOf(iv.start)) {
          setValidationError(`${day.day}: End time must be later than start time.`);
          return;
        }
      }
    }
    updateAvailability(draft);
    setIsDirty(false);
    setSavedNotice(true);
  };

  const handleAddOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideDate) return;
    mutateDraft((prev) => ({
      ...prev,
      overrides: [
        ...prev.overrides.filter((o) => o.date !== overrideDate),
        {
          id: `ov-${Date.now()}`,
          date: overrideDate,
          unavailable: true,
          reason: overrideReason.trim() || 'Unavailable',
        },
      ],
    }));
    setOverrideReason('');
    setOverrideModalOpen(false);
  };

  const removeOverride = (id: string) => {
    mutateDraft((prev) => ({
      ...prev,
      overrides: prev.overrides.filter((o) => o.id !== id),
    }));
  };

  const guardNavigation = (targetPath: string): boolean => {
    if (isDirty) {
      setPendingNavPath(targetPath);
      return false;
    }
    return true;
  };

  return (
    <DashboardShell
      title="Availability"
      subtitle="Configure weekly working hours, timezone, and blocked dates"
      onAttemptNavigate={guardNavigation}
      headerAction={
        <button
          type="button"
          onClick={handleSave}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            isDirty
              ? 'bg-[#141518] text-white hover:bg-neutral-800'
              : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
          }`}
        >
          Save Changes
        </button>
      }
    >
      <div className="space-y-5">
        {savedNotice && (
          <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Availability saved. Public booking slots are now updated.
            </span>
            <button
              type="button"
              onClick={() => setSavedNotice(false)}
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {validationError && (
          <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Weekly Hours */}
          <section className="lg:col-span-8 bg-white border border-neutral-200 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-neutral-200">
              <div>
                <h2 className="font-display text-base font-bold text-[#141518]">Weekly Hours</h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Set recurring hours when visitors can book 1:1 sessions
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyMondayToWeekdays(0)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-[#141518] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Monday to Mon–Fri</span>
              </button>
            </div>

            <div className="divide-y divide-neutral-100">
              {draft.weeklyHours.map((day, dayIdx) => (
                <div
                  key={day.day}
                  className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  {/* Day Toggle */}
                  <div className="flex items-center gap-3 w-36 pt-1.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={day.enabled}
                      aria-label={`Toggle ${day.day}`}
                      onClick={() => toggleDay(dayIdx)}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                        day.enabled ? 'bg-[#141518]' : 'bg-neutral-200'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-[3px] ${
                          day.enabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                    <span
                      className={`text-sm font-medium ${
                        day.enabled ? 'text-[#141518]' : 'text-neutral-400'
                      }`}
                    >
                      {day.day}
                    </span>
                  </div>

                  {/* Intervals */}
                  <div className="flex-1 space-y-2">
                    {!day.enabled ? (
                      <p className="text-sm text-neutral-400 pt-1">Unavailable</p>
                    ) : (
                      day.intervals.map((iv) => (
                        <div key={iv.id} className="flex flex-wrap items-center gap-2">
                          <select
                            value={iv.start}
                            onChange={(e) =>
                              updateInterval(dayIdx, iv.id, 'start', e.target.value)
                            }
                            aria-label={`${day.day} start time`}
                            className="h-9 px-2.5 text-xs font-mono tabular-nums rounded-lg border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                          >
                            {TIME_OPTIONS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                          <span className="text-xs text-neutral-400">to</span>
                          <select
                            value={iv.end}
                            onChange={(e) => updateInterval(dayIdx, iv.id, 'end', e.target.value)}
                            aria-label={`${day.day} end time`}
                            className="h-9 px-2.5 text-xs font-mono tabular-nums rounded-lg border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                          >
                            {TIME_OPTIONS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => removeInterval(dayIdx, iv.id)}
                            aria-label={`Remove ${day.day} interval`}
                            className="p-1.5 text-neutral-400 hover:text-red-600 rounded-lg hover:bg-neutral-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => addInterval(dayIdx)}
                            aria-label={`Add interval to ${day.day}`}
                            className="p-1.5 text-neutral-400 hover:text-[#141518] rounded-lg hover:bg-neutral-50 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right: Timezone, Notice, Blocked Dates */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-sm font-bold text-[#141518]">
                Timezone &amp; Preferences
              </h2>

              <div>
                <label htmlFor="tz-select" className="block text-xs font-medium text-neutral-600 mb-1.5">
                  Timezone
                </label>
                <select
                  id="tz-select"
                  value={draft.timezone}
                  onChange={(e) =>
                    mutateDraft((prev) => ({ ...prev, timezone: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="buffer-select" className="block text-xs font-medium text-neutral-600 mb-1.5">
                    Buffer time
                  </label>
                  <select
                    id="buffer-select"
                    value={draft.bufferMinutes}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        bufferMinutes: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-10 px-2.5 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                  >
                    <option value={0}>No buffer</option>
                    <option value={10}>10 min</option>
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="notice-select" className="block text-xs font-medium text-neutral-600 mb-1.5">
                    Min. notice
                  </label>
                  <select
                    id="notice-select"
                    value={draft.minNoticeHours}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        minNoticeHours: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full h-10 px-2.5 text-xs rounded-xl border border-neutral-200 bg-white focus:outline-none focus:border-[#141518] cursor-pointer"
                  >
                    <option value={1}>1 hour</option>
                    <option value={4}>4 hours</option>
                    <option value={24}>24 hours</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Date Overrides / Blocked Dates */}
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-[#141518]">
                  Unavailable Dates
                </h2>
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add dates</span>
                </button>
              </div>

              {draft.overrides.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  No blocked dates set. Weekly recurring hours apply to all dates.
                </p>
              ) : (
                <div className="space-y-2">
                  {draft.overrides.map((ov) => (
                    <div
                      key={ov.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200 text-xs"
                    >
                      <div>
                        <p className="font-mono font-medium text-[#141518] tabular-nums">
                          {formatDisplayDate(ov.date)}
                        </p>
                        {ov.reason && <p className="text-neutral-500 mt-0.5">{ov.reason}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeOverride(ov.id)}
                        aria-label={`Remove override ${ov.date}`}
                        className="text-neutral-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {isDirty && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-amber-900">
                  You have unsaved availability edits
                </span>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 shrink-0 cursor-pointer"
                >
                  Save
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Add Unavailable Days Modal (Figma b_5 bottom-left) */}
      {overrideModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="override-modal-title"
        >
          <div className="w-full max-w-[400px] bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarOff className="w-4 h-4 text-[#141518]" />
                <h2 id="override-modal-title" className="font-display text-base font-bold text-[#141518]">
                  Add unavailable date
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOverrideModalOpen(false)}
                className="text-neutral-400 hover:text-[#141518] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddOverride} className="space-y-4">
              <div>
                <label htmlFor="block-date" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Select date
                </label>
                <input
                  id="block-date"
                  type="date"
                  required
                  value={overrideDate}
                  onChange={(e) => setOverrideDate(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:border-[#141518]"
                />
              </div>

              <div>
                <label htmlFor="block-reason" className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Note (optional)
                </label>
                <input
                  id="block-reason"
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g. Travel day or conference"
                  className="w-full h-10 px-3 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:border-[#141518]"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Bookings on blocked dates won&apos;t appear as available to visitors.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                >
                  Block Date
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discard Unsaved Changes Modal (Figma b_2 bottom dashed box) */}
      {pendingNavPath && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="discard-modal-title"
        >
          <div className="w-full max-w-[380px] bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6">
            <h2 id="discard-modal-title" className="font-display text-base font-bold text-[#141518]">
              Discard unsaved changes?
            </h2>
            <p className="text-sm text-neutral-500 mt-1.5">
              Your availability edits have not been saved yet. Leaving this page will discard them.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingNavPath(null)}
                className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingNavPath;
                  setIsDirty(false);
                  setPendingNavPath(null);
                  navigate(target);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
