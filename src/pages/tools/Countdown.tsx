import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Edit3, Pause, Play, Plus, Trash2, Check } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { formatISODate } from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';

interface SavedCountdown {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  targetTime: string; // HH:MM
  paused: boolean;
  pausedRemainingMs?: number;
  notified?: boolean;
}

const STORAGE_KEY = 'calander_q_countdowns_v1';

function getDefaultCountdowns(): SavedCountdown[] {
  const now = new Date();
  const nextYear = now.getFullYear() + 1;
  const plus30 = new Date(now.getTime() + 30 * 86400000);
  return [
    {
      id: 'default-newyear',
      title: `New Year ${nextYear}`,
      targetDate: `${nextYear}-01-01`,
      targetTime: '00:00',
      paused: false,
    },
    {
      id: 'default-30d',
      title: '30-Day Milestone',
      targetDate: formatISODate(plus30),
      targetTime: '09:00',
      paused: false,
    },
  ];
}

function getTargetTimestamp(dateStr: string, timeStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0).getTime();
}

function splitDurationMs(ms: number) {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, finished: ms <= 0 };
}

export const CountdownPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['countdown'];

  const [countdowns, setCountdowns] = useState<SavedCountdown[]>(() => {
    if (typeof window === 'undefined') return getDefaultCountdowns();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return getDefaultCountdowns();
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return formatISODate(d);
  });
  const [targetTime, setTargetTime] = useState('09:00');
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);

  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(countdowns));
    } catch {
      // ignore
    }
  }, [countdowns]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Optional browser notification trigger when a countdown hits zero
  useEffect(() => {
    if (!notificationsEnabled || typeof Notification === 'undefined' || Notification.permission !== 'granted') {
      return;
    }
    const newlyFinished = countdowns.filter(
      (c) => !c.paused && !c.notified && getTargetTimestamp(c.targetDate, c.targetTime) <= nowMs
    );
    if (newlyFinished.length > 0) {
      for (const item of newlyFinished) {
        try {
          new Notification('Countdown Complete - Calander.Q', {
            body: `${item.title} has reached zero.`,
          });
        } catch {
          // ignore
        }
      }
      setCountdowns((prev) =>
        prev.map((c) =>
          newlyFinished.some((nf) => nf.id === c.id) ? { ...c, notified: true } : c
        )
      );
    }
  }, [nowMs, countdowns, notificationsEnabled]);

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    if (notificationsEnabled) {
      setNotificationsEnabled(false);
      return;
    }
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    } else if (Notification.permission !== 'denied') {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') setNotificationsEnabled(true);
    }
  };

  const handleAddCountdown = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setFormError('Enter an event name.');
      return;
    }
    if (!targetDate) {
      setFormError('Choose a target date.');
      return;
    }
    setFormError(null);
    const nextItem: SavedCountdown = {
      id: `cd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      targetDate,
      targetTime: targetTime || '00:00',
      paused: false,
      notified: false,
    };
    setCountdowns((prev) => [nextItem, ...prev]);
    setTitle('');
  };

  const togglePause = (item: SavedCountdown) => {
    setCountdowns((prev) =>
      prev.map((c) => {
        if (c.id !== item.id) return c;
        if (!c.paused) {
          const rem = Math.max(0, getTargetTimestamp(c.targetDate, c.targetTime) - Date.now());
          return { ...c, paused: true, pausedRemainingMs: rem };
        }
        // Resume by shifting target forward by remaining ms
        const resumeAt = new Date(Date.now() + (c.pausedRemainingMs ?? 0));
        const hh = String(resumeAt.getHours()).padStart(2, '0');
        const mm = String(resumeAt.getMinutes()).padStart(2, '0');
        return {
          ...c,
          paused: false,
          targetDate: formatISODate(resumeAt),
          targetTime: `${hh}:${mm}`,
          pausedRemainingMs: undefined,
        };
      })
    );
  };

  const startEdit = (item: SavedCountdown) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDate(item.targetDate);
    setEditTime(item.targetTime);
  };

  const saveEdit = () => {
    if (!editingId || !editTitle.trim() || !editDate) return;
    setCountdowns((prev) =>
      prev.map((c) =>
        c.id === editingId
          ? {
              ...c,
              title: editTitle.trim(),
              targetDate: editDate,
              targetTime: editTime || '00:00',
              paused: false,
              pausedRemainingMs: undefined,
              notified: false,
            }
          : c
      )
    );
    setEditingId(null);
  };

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  return (
    <ToolLayout tool={tool} {...navProps}>
      <div className="space-y-7">
        {/* Create Countdown Form */}
        <form onSubmit={handleAddCountdown} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-5">
              <label htmlFor="cd-title" className={labelClass}>
                Event name
              </label>
              <input
                id="cd-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Product launch, wedding, exam..."
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="cd-date" className={labelClass}>
                Target date
              </label>
              <input
                id="cd-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cd-time" className={labelClass}>
                Time
              </label>
              <input
                id="cd-time"
                type="time"
                value={targetTime}
                onChange={(e) => setTargetTime(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className={`w-full h-[42px] px-4 rounded-lg text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  darkMode
                    ? 'bg-white text-neutral-950 hover:bg-neutral-200'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {formError && <p className="text-[13px] text-red-500">{formError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className={`text-[12.5px] ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Local time zone: <strong className="font-medium">{localTz}</strong> · Saved automatically in your browser
            </span>

            {typeof Notification !== 'undefined' && (
              <button
                type="button"
                onClick={handleEnableNotifications}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12.5px] font-medium cursor-pointer transition-colors ${
                  notificationsEnabled
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : darkMode
                    ? 'border-white/[0.12] text-neutral-300 hover:bg-white/[0.06]'
                    : 'border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {notificationsEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                <span>{notificationsEnabled ? 'Alerts enabled' : 'Enable browser alerts'}</span>
              </button>
            )}
          </div>
        </form>

        {/* Active Countdowns List */}
        <div className="space-y-4">
          {countdowns.length === 0 ? (
            <div
              className={`rounded-xl border p-8 text-center text-[14px] ${
                darkMode
                  ? 'bg-[#141418] border-white/[0.08] text-neutral-400'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-600'
              }`}
            >
              No active countdowns yet. Add an event above to start a live timer.
            </div>
          ) : (
            countdowns.map((item) => {
              const targetMs = getTargetTimestamp(item.targetDate, item.targetTime);
              const remainingMs = item.paused ? item.pausedRemainingMs ?? 0 : targetMs - nowMs;
              const parts = splitDurationMs(remainingMs);
              const isEditing = editingId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-5 ${
                    darkMode
                      ? 'bg-[#141418] border-white/[0.1]'
                      : 'bg-neutral-50/70 border-neutral-200'
                  }`}
                >
                  {isEditing ? (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                      <div className="sm:col-span-5">
                        <label className={labelClass}>Event name</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className={labelClass}>Date</label>
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Time</label>
                        <input
                          type="time"
                          value={editTime}
                          onChange={(e) => setEditTime(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2 flex gap-2">
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="flex-1 h-[42px] rounded-lg bg-[#B91C1C] text-white text-[13px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3
                              className={`text-[17px] font-semibold tracking-[-0.015em] ${
                                darkMode ? 'text-white' : 'text-neutral-950'
                              }`}
                            >
                              {item.title}
                            </h3>
                            {item.paused && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                Paused
                              </span>
                            )}
                            {parts.finished && !item.paused && (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                Reached
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[12.5px] mt-0.5 tabular-nums ${
                              darkMode ? 'text-neutral-400' : 'text-neutral-500'
                            }`}
                          >
                            Target: {item.targetDate} at {item.targetTime} ({localTz})
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => togglePause(item)}
                            title={item.paused ? 'Resume' : 'Pause'}
                            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                              darkMode
                                ? 'border-white/[0.1] text-neutral-300 hover:bg-white/[0.08]'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                            }`}
                          >
                            {item.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title="Edit"
                            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                              darkMode
                                ? 'border-white/[0.1] text-neutral-300 hover:bg-white/[0.08]'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCountdowns((prev) => prev.filter((c) => c.id !== item.id))
                            }
                            title="Delete"
                            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                              darkMode
                                ? 'border-white/[0.1] text-neutral-400 hover:text-red-400 hover:border-red-500/30'
                                : 'border-neutral-200 bg-white text-neutral-500 hover:text-red-600 hover:border-red-200'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
                        {[
                          { label: 'Days', value: String(parts.days) },
                          { label: 'Hours', value: String(parts.hours).padStart(2, '0') },
                          { label: 'Minutes', value: String(parts.minutes).padStart(2, '0') },
                          { label: 'Seconds', value: String(parts.seconds).padStart(2, '0') },
                        ].map((unit) => (
                          <div
                            key={unit.label}
                            className={`rounded-lg border py-3 px-2 text-center ${
                              darkMode
                                ? 'bg-[#0F0F13] border-white/[0.08]'
                                : 'bg-white border-neutral-200'
                            }`}
                          >
                            <div
                              className={`text-[24px] sm:text-[32px] font-semibold tracking-[-0.03em] tabular-nums leading-none ${
                                darkMode ? 'text-white' : 'text-neutral-950'
                              }`}
                            >
                              {unit.value}
                            </div>
                            <div
                              className={`mt-1.5 text-[11px] uppercase tracking-[0.06em] font-medium ${
                                darkMode ? 'text-neutral-500' : 'text-neutral-500'
                              }`}
                            >
                              {unit.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
