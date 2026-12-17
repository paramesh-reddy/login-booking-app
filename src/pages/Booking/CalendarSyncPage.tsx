import React, { useState } from 'react';
import { Calendar, CheckCircle2, RefreshCw, Unlink, X } from 'lucide-react';
import { DashboardShell } from '../../components/layout/DashboardShell';
import { useApp } from '../../context/AppContext';
import { CalendarIntegration } from '../../types/app';

export const CalendarSyncPage: React.FC = () => {
  const { calendars, toggleCalendarConnect, updateCalendarPref, profile } = useApp();
  const [disconnectTarget, setDisconnectTarget] = useState<CalendarIntegration | null>(null);
  const [connectTarget, setConnectTarget] = useState<CalendarIntegration | null>(null);
  const [connectEmail, setConnectEmail] = useState(profile.email || 'maya@forma.so');
  const [notice, setNotice] = useState<string | null>(null);

  const handleConfirmConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectTarget) return;
    toggleCalendarConnect(connectTarget.id, connectEmail.trim() || profile.email);
    setNotice(`${connectTarget.name} connected successfully.`);
    setConnectTarget(null);
  };

  const handleConfirmDisconnect = () => {
    if (!disconnectTarget) return;
    toggleCalendarConnect(disconnectTarget.id);
    setNotice(`${disconnectTarget.name} disconnected.`);
    setDisconnectTarget(null);
  };

  return (
    <DashboardShell
      title="Calendar Sync"
      subtitle="Prevent double-bookings by syncing your personal and work calendars"
    >
      <div className="max-w-3xl space-y-5">
        {notice && (
          <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="space-y-4">
          {calendars.map((cal) => (
            <section
              key={cal.id}
              className="bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-[#141518]" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#141518]">{cal.name}</h2>
                    {cal.connected ? (
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Connected as <span className="font-medium text-[#141518]">{cal.email}</span>
                        {cal.lastSynced && ` · Synced ${cal.lastSynced}`}
                      </p>
                    ) : (
                      <p className="text-xs text-neutral-500 mt-0.5">Not connected</p>
                    )}
                  </div>
                </div>

                {cal.connected ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setNotice(`${cal.name} synced just now.`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141518] bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sync now</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisconnectTarget(cal)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 bg-white border border-neutral-200 rounded-lg hover:bg-red-50 hover:border-red-200 cursor-pointer"
                    >
                      <Unlink className="w-3.5 h-3.5" />
                      <span>Disconnect</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setConnectEmail(profile.email || 'maya@forma.so');
                      setConnectTarget(cal);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Connect
                  </button>
                )}
              </div>

              {cal.connected && (
                <div className="mt-5 pt-4 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs cursor-pointer">
                    <span className="font-medium text-neutral-700">
                      Check for busy conflicts
                    </span>
                    <input
                      type="checkbox"
                      checked={cal.syncConflicts}
                      onChange={(e) =>
                        updateCalendarPref(cal.id, 'syncConflicts', e.target.checked)
                      }
                      className="w-4 h-4 accent-[#141518] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs cursor-pointer">
                    <span className="font-medium text-neutral-700">
                      Add new bookings automatically
                    </span>
                    <input
                      type="checkbox"
                      checked={cal.addNewEvents}
                      onChange={(e) =>
                        updateCalendarPref(cal.id, 'addNewEvents', e.target.checked)
                      }
                      className="w-4 h-4 accent-[#141518] rounded cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {/* Connect Calendar Modal */}
      {connectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-cal-title"
        >
          <div className="w-full max-w-[380px] bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6">
            <h2 id="connect-cal-title" className="font-display text-base font-bold text-[#141518]">
              Connect {connectTarget.name}
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Enter the calendar account email you want to sync with Forma.
            </p>
            <form onSubmit={handleConfirmConnect} className="mt-4 space-y-4">
              <input
                type="email"
                required
                value={connectEmail}
                onChange={(e) => setConnectEmail(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:border-[#141518]"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConnectTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#141518] rounded-xl hover:bg-neutral-800 cursor-pointer"
                >
                  Authorize &amp; Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Disconnect Calendar Confirmation Modal (Figma b_6 dashed box) */}
      {disconnectTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disconnect-cal-title"
        >
          <div className="w-full max-w-[380px] bg-white rounded-2xl border border-neutral-200 shadow-2xl p-6">
            <h2 id="disconnect-cal-title" className="font-display text-base font-bold text-[#141518]">
              Disconnect {disconnectTarget.name}?
            </h2>
            <p className="text-sm text-neutral-500 mt-1.5">
              Forma will stop checking <span className="font-medium text-[#141518]">{disconnectTarget.email}</span> for scheduling conflicts.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisconnectTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDisconnect}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
