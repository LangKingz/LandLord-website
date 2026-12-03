'use client';

import React, { useId } from 'react';
import type { SystemStatsData } from '@/types/landlord';

interface SystemSectionProps {
  accentColor: string;
  isLightSurface: boolean;
  glowMode: boolean;
  stats: SystemStatsData;
  cpuHistory: number[];
  ramHistory: number[];
  windowSeconds: number;
}

function buildSparklinePaths(
  values: number[],
  width: number,
  height: number
): { linePath: string; areaPath: string } {
  if (values.length < 2) {
    return { linePath: '', areaPath: '' };
  }

  const maxIdx = values.length - 1;
  const pts = values.map((v, idx) => {
    const x = (idx / maxIdx) * width;
    const clamped = Math.max(2, Math.min(98, v));
    const y = height - (clamped / 100) * (height - 4) - 2;
    return { x, y };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return { linePath, areaPath };
}

export const SystemSection: React.FC<SystemSectionProps> = ({
  accentColor,
  isLightSurface,
  glowMode,
  stats,
  cpuHistory,
  ramHistory,
  windowSeconds,
}) => {
  const uid = useId().replace(/:/g, '');
  const textPrimary = isLightSurface ? 'text-slate-900' : 'text-white';
  const textSecondary = isLightSurface ? 'text-slate-500' : 'text-zinc-400';
  const cardBg = isLightSurface
    ? 'bg-slate-900/[0.04] border-slate-900/[0.08]'
    : 'bg-white/[0.03] border-white/[0.07]';

  const cpuPaths = buildSparklinePaths(cpuHistory, 128, 34);
  const ramPaths = buildSparklinePaths(ramHistory, 128, 34);

  return (
    <div className="w-full flex flex-col gap-2 select-none">
      {/* CPU + RAM Dual Sparkline Grid */}
      <div className="grid grid-cols-2 gap-2">
        {/* CPU Card */}
        <div className={`rounded-xl border p-2.5 flex flex-col gap-1.5 ${cardBg}`}>
          <div className="flex items-baseline justify-between">
            <span className={`text-[9.5px] font-medium uppercase tracking-wider ${textSecondary}`}>
              CPU
            </span>
            <span className={`text-[13px] font-semibold tabular-nums ${textPrimary}`}>
              {stats.cpuUsage}%
            </span>
          </div>

          <svg viewBox="0 0 128 34" className="w-full h-8 overflow-visible">
            <defs>
              <linearGradient id={`cpu-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accentColor} stopOpacity="0.32" />
                <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
              </linearGradient>
            </defs>
            {cpuPaths.areaPath && (
              <path d={cpuPaths.areaPath} fill={`url(#cpu-fill-${uid})`} />
            )}
            {cpuPaths.linePath && (
              <path
                d={cpuPaths.linePath}
                fill="none"
                stroke={accentColor}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: glowMode
                    ? `drop-shadow(0 0 4px ${accentColor})`
                    : undefined,
                }}
              />
            )}
          </svg>

          <div className={`flex items-center justify-between text-[9px] tabular-nums ${textSecondary}`}>
            <span>Suhu</span>
            <span>{stats.cpuTemp}°C</span>
          </div>
        </div>

        {/* RAM Card */}
        <div className={`rounded-xl border p-2.5 flex flex-col gap-1.5 ${cardBg}`}>
          <div className="flex items-baseline justify-between">
            <span className={`text-[9.5px] font-medium uppercase tracking-wider ${textSecondary}`}>
              RAM
            </span>
            <span className={`text-[13px] font-semibold tabular-nums ${textPrimary}`}>
              {stats.ramUsage}%
            </span>
          </div>

          <svg viewBox="0 0 128 34" className="w-full h-8 overflow-visible">
            <defs>
              <linearGradient id={`ram-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#94A3B8" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ramPaths.areaPath && (
              <path d={ramPaths.areaPath} fill={`url(#ram-fill-${uid})`} />
            )}
            {ramPaths.linePath && (
              <path
                d={ramPaths.linePath}
                fill="none"
                stroke={isLightSurface ? '#475569' : '#CBD5E1'}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          <div className={`flex items-center justify-between text-[9px] tabular-nums ${textSecondary}`}>
            <span>Terpakai</span>
            <span>
              {stats.ramUsedGb} / {stats.ramTotalGb} GB
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Footer Network & Window Info */}
      <div
        className={`flex items-center justify-between px-1 text-[9.5px] tabular-nums ${textSecondary}`}
      >
        <span>
          ↓ {stats.netDownMbps} MB/s · ↑ {stats.netUpMbps} MB/s
        </span>
        <span>Window {windowSeconds}d</span>
      </div>
    </div>
  );
};
