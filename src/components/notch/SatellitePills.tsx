'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Battery,
  BatteryCharging,
  Bell,
  Timer,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  SatelliteId,
  TelemetryData,
  WifiConnectedToast,
} from '@/types/landlord';

interface SatellitePillProps {
  id: SatelliteId;
  registerRef: (id: SatelliteId, el: HTMLElement | null) => void;
  background: string;
  borderColor: string;
  accentColor: string;
  isGlass: boolean;
  isLightSurface: boolean;
  isFloating: boolean;
  glowMode: boolean;
  isMuted: boolean;
  telemetry: TelemetryData;
  chargingFlash: boolean;
  wifiConnectedToast: WifiConnectedToast | null;
  reminderText: string;
  isPomodoroRunning: boolean;
  onTogglePlay: () => void;
  onClickReminder: () => void;
}

const MINI_EQ_BARS = [
  { heights: ['30%', '92%', '44%', '82%', '30%'], duration: 0.72, delay: 0 },
  { heights: ['42%', '70%', '100%', '48%', '42%'], duration: 0.86, delay: 0.1 },
  { heights: ['28%', '84%', '36%', '95%', '28%'], duration: 0.68, delay: 0.16 },
];

export const SatellitePill: React.FC<SatellitePillProps> = ({
  id,
  registerRef,
  background,
  borderColor,
  accentColor,
  isGlass,
  isLightSurface,
  isFloating,
  glowMode,
  isMuted,
  telemetry,
  chargingFlash,
  wifiConnectedToast,
  reminderText,
  isPomodoroRunning,
  onTogglePlay,
  onClickReminder,
}) => {
  const textPrimary = isLightSurface ? 'text-slate-900' : 'text-white';
  const textSecondary = isLightSurface ? 'text-slate-600' : 'text-zinc-300';

  const isClickable = id === 'audio' || id === 'reminder';
  const isChargingVisual = telemetry.isCharging || chargingFlash;
  const isWifiHighlighted = Boolean(wifiConnectedToast);

  const activeBorder =
    id === 'battery' && chargingFlash
      ? 'rgba(52, 211, 153, 0.55)'
      : id === 'wifi' && isWifiHighlighted
        ? 'rgba(52, 211, 153, 0.55)'
        : glowMode
          ? `${accentColor}55`
          : borderColor;

  const shadow = glowMode
    ? `0 6px 16px rgba(0,0,0,0.52), 0 0 8px -2px ${
        (id === 'battery' && chargingFlash) || (id === 'wifi' && isWifiHighlighted)
          ? '#34D39988'
          : `${accentColor}66`
      }`
    : '0 6px 16px rgba(0,0,0,0.5)';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (id === 'audio') onTogglePlay();
    else if (id === 'reminder') onClickReminder();
  };

  return (
    <motion.div
      ref={(el) => registerRef(id, el)}
      layout
      initial={{ opacity: 0, scale: 0.82, y: isFloating ? 0 : -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.82, y: isFloating ? 0 : -4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      onClick={isClickable ? handleClick : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      title={
        id === 'audio'
          ? 'Klik untuk Play/Pause media'
          : id === 'battery'
            ? `Baterai ${telemetry.batteryPercent}%${telemetry.isCharging ? ' (Mengisi)' : ''}`
            : id === 'wifi'
              ? `${telemetry.networkName} · ${telemetry.pingMs}ms`
              : reminderText
      }
      style={{
        backgroundColor: background,
        border: `1px solid ${activeBorder}`,
        boxShadow: shadow,
      }}
      className={`pointer-events-auto h-[28px] px-2.5 rounded-full flex items-center gap-1.5 whitespace-nowrap select-none ${
        isGlass ? 'backdrop-blur-md' : ''
      } ${isClickable ? 'cursor-pointer hover:brightness-110 transition-[filter]' : ''}`}
    >
      {id === 'audio' && (
        <div className="flex items-end gap-[2px] h-2.5" aria-label="Audio aktif">
          {MINI_EQ_BARS.map((bar, idx) => (
            <motion.span
              key={idx}
              className="w-[2px] rounded-full"
              style={{
                backgroundColor: isMuted ? '#EF4444' : accentColor,
                boxShadow:
                  glowMode && !isMuted ? `0 0 6px ${accentColor}` : 'none',
              }}
              animate={!isMuted ? { height: bar.heights } : { height: '24%' }}
              transition={
                !isMuted
                  ? {
                      duration: bar.duration,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: bar.delay,
                    }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>
      )}

      {id === 'battery' && (
        <>
          {isChargingVisual ? (
            <BatteryCharging
              strokeWidth={1.9}
              className={`w-3.5 h-3.5 shrink-0 ${
                chargingFlash ? 'text-emerald-400 animate-pulse' : 'text-emerald-400'
              }`}
            />
          ) : (
            <Battery
              strokeWidth={1.75}
              className="w-3.5 h-3.5 shrink-0"
              style={{
                color:
                  telemetry.batteryPercent <= 20 ? '#F43F5E' : accentColor,
              }}
            />
          )}
          <span
            className={`text-[10.5px] font-medium tabular-nums ${
              chargingFlash ? 'text-emerald-400' : textPrimary
            }`}
          >
            {telemetry.batteryPercent}%
          </span>
        </>
      )}

      {id === 'wifi' && (
        <>
          {telemetry.wifiConnected ? (
            <Wifi
              strokeWidth={1.8}
              className={`w-3 h-3 shrink-0 ${
                isWifiHighlighted ? 'text-emerald-400' : ''
              }`}
              style={
                !isWifiHighlighted ? { color: accentColor } : undefined
              }
            />
          ) : (
            <WifiOff strokeWidth={1.8} className="w-3 h-3 shrink-0 text-rose-400" />
          )}
          <span
            className={`text-[10px] font-medium tabular-nums max-w-[74px] truncate ${
              isWifiHighlighted ? 'text-emerald-400' : textSecondary
            }`}
          >
            {wifiConnectedToast
              ? wifiConnectedToast.ssid
              : telemetry.wifiConnected
                ? `${telemetry.pingMs}ms`
                : 'Offline'}
          </span>
        </>
      )}

      {id === 'reminder' && (
        <>
          {isPomodoroRunning ? (
            <Timer
              strokeWidth={1.85}
              className="w-3 h-3 shrink-0"
              style={{ color: accentColor }}
            />
          ) : (
            <Bell
              strokeWidth={1.75}
              className="w-3 h-3 shrink-0"
              style={{ color: accentColor }}
            />
          )}
          <span
            className={`text-[10px] font-medium tabular-nums max-w-[76px] sm:max-w-[126px] truncate ${textPrimary}`}
          >
            {reminderText}
          </span>
        </>
      )}
    </motion.div>
  );
};
