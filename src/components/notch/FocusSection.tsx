'use client';

import React from 'react';
import { Moon, Pause, Play, RotateCcw } from 'lucide-react';
import type { PomodoroMode } from '@/types/landlord';

interface FocusSectionProps {
  accentColor: string;
  isLightSurface: boolean;
  glowMode: boolean;
  pomodoroMode: PomodoroMode;
  customMinutes: number;
  totalSeconds: number;
  secondsLeft: number;
  isRunning: boolean;
  isCompleted: boolean;
  onSelectPreset: (mode: PomodoroMode, customMinutes?: number) => void;
  onToggleRunning: () => void;
  onResetTimer: () => void;
  onStartAndFocusMode: () => void;
}

const PRESETS: Array<{ id: PomodoroMode; label: string }> = [
  { id: 'focus', label: '25m' },
  { id: 'deep', label: '50m' },
  { id: 'short-break', label: '5m' },
  { id: 'long-break', label: '15m' },
  { id: 'custom', label: 'Custom' },
];

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FocusSection: React.FC<FocusSectionProps> = ({
  accentColor,
  isLightSurface,
  glowMode,
  pomodoroMode,
  customMinutes,
  totalSeconds,
  secondsLeft,
  isRunning,
  isCompleted,
  onSelectPreset,
  onToggleRunning,
  onResetTimer,
  onStartAndFocusMode,
}) => {
  const textPrimary = isLightSurface ? 'text-slate-900' : 'text-white';
  const textSecondary = isLightSurface ? 'text-slate-500' : 'text-zinc-400';
  const pillInactive = isLightSurface
    ? 'bg-slate-900/[0.05] text-slate-600 hover:bg-slate-900/[0.09]'
    : 'bg-white/[0.05] text-zinc-400 hover:bg-white/[0.09] hover:text-zinc-200';
  const trackBg = isLightSurface
    ? 'rgba(15, 23, 42, 0.1)'
    : 'rgba(255, 255, 255, 0.1)';

  const progress =
    totalSeconds > 0
      ? Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds))
      : 0;

  const statusText = isCompleted
    ? 'Sesi selesai — saatnya jeda'
    : pomodoroMode === 'short-break' || pomodoroMode === 'long-break'
      ? 'Jeda Istirahat'
      : isRunning
        ? 'Fokus aktif'
        : 'Siap memulai fokus';

  return (
    <div className="w-full flex flex-col gap-2.5 select-none">
      {/* Preset Selector */}
      <div className="flex items-center justify-between gap-1">
        {PRESETS.map((preset) => {
          const active = pomodoroMode === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className={`flex-1 py-1 rounded-lg text-[10px] font-medium transition-all cursor-pointer ${
                active ? 'text-slate-950' : pillInactive
              }`}
              style={
                active
                  ? {
                      backgroundColor: accentColor,
                      boxShadow: glowMode
                        ? `0 0 10px ${accentColor}44`
                        : undefined,
                    }
                  : undefined
              }
            >
              {preset.id === 'custom' && active
                ? `${customMinutes}m`
                : preset.label}
            </button>
          );
        })}
      </div>

      {/* Main Countdown & Progress */}
      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <p
            className={`text-[28px] leading-none font-semibold tabular-nums tracking-tight ${textPrimary}`}
            style={
              isCompleted
                ? {
                    color: accentColor,
                    textShadow: glowMode
                      ? `0 0 12px ${accentColor}55`
                      : undefined,
                  }
                : undefined
            }
          >
            {formatCountdown(secondsLeft)}
          </p>
          <p className={`text-[10px] mt-1 ${textSecondary}`}>{statusText}</p>
        </div>

        {pomodoroMode === 'custom' && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onSelectPreset('custom', Math.max(1, customMinutes - 5))
              }
              className={`w-6 h-6 rounded-md text-[11px] font-medium cursor-pointer ${pillInactive}`}
            >
              -
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectPreset('custom', Math.min(120, customMinutes + 5))
              }
              className={`w-6 h-6 rounded-md text-[11px] font-medium cursor-pointer ${pillInactive}`}
            >
              +
            </button>
          </div>
        )}
      </div>

      {/* Linear Progress Hairline */}
      <div
        className="w-full h-1 rounded-full overflow-hidden"
        style={{ backgroundColor: trackBg }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress * 100}%`,
            backgroundColor: accentColor,
            boxShadow: glowMode ? `0 0 8px ${accentColor}` : undefined,
          }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10.5px] font-medium text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: accentColor,
              boxShadow: glowMode ? `0 0 12px ${accentColor}44` : undefined,
            }}
          >
            {isRunning ? (
              <>
                <Pause strokeWidth={2} className="w-3 h-3 fill-current" />
                Jeda
              </>
            ) : (
              <>
                <Play strokeWidth={2} className="w-3 h-3 fill-current" />
                Mulai
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetTimer}
            aria-label="Reset Timer"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${pillInactive}`}
          >
            <RotateCcw strokeWidth={1.75} className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onStartAndFocusMode}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${pillInactive}`}
        >
          <Moon strokeWidth={1.75} className="w-3 h-3" style={{ color: accentColor }} />
          Mulai & Focus Mode
        </button>
      </div>
    </div>
  );
};
