'use client';

import React, { useState } from 'react';
import { Check, Compass, Plus, Trash2 } from 'lucide-react';
import type {
  AgendaItem,
  NextPrayerInfo,
  PrayerTimingItem,
} from '@/types/landlord';

interface CalendarSectionProps {
  now: Date | null;
  items: AgendaItem[];
  accentColor: string;
  isLightSurface: boolean;
  prayerEnabled: boolean;
  prayerCity: string;
  prayerTimings: PrayerTimingItem[];
  nextPrayer: NextPrayerInfo | null;
  prayerLoading: boolean;
  prayerError: string | null;
  onAddAgenda: (title: string, time?: string) => void;
  onToggleAgenda: (id: string) => void;
  onDeleteAgenda: (id: string) => void;
}

export const CalendarSection: React.FC<CalendarSectionProps> = ({
  now,
  items,
  accentColor,
  isLightSurface,
  prayerEnabled,
  prayerCity,
  prayerTimings,
  nextPrayer,
  prayerLoading,
  prayerError,
  onAddAgenda,
  onToggleAgenda,
  onDeleteAgenda,
}) => {
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTime, setDraftTime] = useState('17:00');

  const textPrimary = isLightSurface ? 'text-slate-900' : 'text-white';
  const textSecondary = isLightSurface ? 'text-slate-500' : 'text-zinc-400';
  const rowCls = isLightSurface
    ? 'bg-slate-900/[0.04] hover:bg-slate-900/[0.07]'
    : 'bg-white/[0.03] hover:bg-white/[0.06]';
  const inputCls = isLightSurface
    ? 'bg-slate-900/[0.05] border-slate-900/10 text-slate-900 placeholder:text-slate-400'
    : 'bg-white/[0.04] border-white/[0.08] text-white placeholder:text-zinc-500';
  const dividerCls = isLightSurface
    ? 'border-slate-900/10'
    : 'border-white/[0.08]';

  const remainingCount = items.filter((item) => !item.completed).length;

  const formattedDate = now
    ? now.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    : 'Hari ini';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onAddAgenda(draftTitle, draftTime);
    setDraftTitle('');
  };

  return (
    <div className="w-full flex flex-col gap-2 select-none">
      {/* Header Date + Pending Count */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-[12px] font-medium capitalize ${textPrimary}`}>
            {formattedDate}
          </span>
        </div>
        <span
          className="text-[9.5px] font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: `${accentColor}1A`,
            color: accentColor,
          }}
        >
          {remainingCount} tersisa
        </span>
      </div>

      {/* Agenda Items List */}
      <div
        className={`${
          prayerEnabled ? 'h-[82px]' : 'h-[92px]'
        } overflow-y-auto landlord-scroll space-y-1 pr-0.5`}
      >
        {items.length === 0 ? (
          <p className={`text-[10.5px] text-center py-6 ${textSecondary}`}>
            Belum ada agenda hari ini
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className={`group flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg transition-colors ${rowCls}`}
            >
              <button
                type="button"
                onClick={() => onToggleAgenda(item.id)}
                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    borderColor: item.completed
                      ? accentColor
                      : isLightSurface
                        ? 'rgba(15,23,42,0.25)'
                        : 'rgba(255,255,255,0.22)',
                    backgroundColor: item.completed
                      ? accentColor
                      : 'transparent',
                  }}
                >
                  {item.completed && (
                    <Check strokeWidth={2.5} className="w-2.5 h-2.5 text-slate-950" />
                  )}
                </span>

                <span
                  className={`text-[11px] truncate ${
                    item.completed
                      ? `line-through opacity-50 ${textSecondary}`
                      : textPrimary
                  }`}
                >
                  {item.title}
                </span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`text-[9.5px] tabular-nums ${textSecondary}`}
                >
                  {item.time}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteAgenda(item.id)}
                  aria-label={`Hapus ${item.title}`}
                  className={`opacity-0 group-hover:opacity-100 p-0.5 transition-opacity cursor-pointer ${
                    isLightSurface
                      ? 'text-slate-400 hover:text-rose-500'
                      : 'text-zinc-500 hover:text-rose-400'
                  }`}
                >
                  <Trash2 strokeWidth={1.75} className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Inline Quick Add */}
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder="Tambah agenda..."
          className={`flex-1 min-w-0 h-7 px-2.5 rounded-lg border text-[10.5px] outline-none ${inputCls}`}
        />
        <input
          type="time"
          value={draftTime}
          onChange={(e) => setDraftTime(e.target.value)}
          aria-label="Waktu agenda"
          className={`w-[68px] h-7 px-1.5 rounded-lg border text-[10px] tabular-nums outline-none ${inputCls}`}
        />
        <button
          type="submit"
          aria-label="Tambah agenda"
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          <Plus strokeWidth={2.2} className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Optional Compact Prayer Schedule Strip */}
      {prayerEnabled && (
        <div className={`pt-1.5 border-t space-y-1 ${dividerCls}`}>
          <div className="flex items-center justify-between text-[9.5px]">
            <span className={`inline-flex items-center gap-1 ${textSecondary}`}>
              <Compass
                strokeWidth={1.75}
                className="w-2.5 h-2.5"
                style={{ color: accentColor }}
              />
              {prayerCity}
            </span>
            {prayerLoading ? (
              <span className={textSecondary}>Memuat...</span>
            ) : prayerError ? (
              <span className="text-rose-400 truncate max-w-[160px]">
                {prayerError}
              </span>
            ) : nextPrayer ? (
              <span className="font-medium tabular-nums" style={{ color: accentColor }}>
                {nextPrayer.name} · {nextPrayer.countdownLabel} lagi
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-5 gap-1">
            {prayerTimings.map((item) => {
              const isNext = nextPrayer?.name === item.name;
              return (
                <div
                  key={item.name}
                  className={`rounded-md py-0.5 px-1 text-center transition-colors ${
                    isNext
                      ? ''
                      : isLightSurface
                        ? 'bg-slate-900/[0.04]'
                        : 'bg-white/[0.03]'
                  }`}
                  style={
                    isNext
                      ? {
                          backgroundColor: `${accentColor}1E`,
                          border: `1px solid ${accentColor}44`,
                        }
                      : undefined
                  }
                >
                  <p
                    className={`text-[8px] leading-tight ${
                      isNext ? 'font-semibold' : textSecondary
                    }`}
                    style={isNext ? { color: accentColor } : undefined}
                  >
                    {item.name}
                  </p>
                  <p
                    className={`text-[9.5px] font-medium tabular-nums ${textPrimary}`}
                  >
                    {item.time}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
