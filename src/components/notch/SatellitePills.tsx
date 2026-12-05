'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Wifi, WifiOff } from 'lucide-react';
import type {
  SatelliteId,
  TelemetryData,
  WifiConnectedToast,
} from '@/types/landlord';

interface SatellitePillProps {
  id: SatelliteId;
  background: string;
  accentColor: string;
  isFloating: boolean;
  ambientAura: boolean;
  telemetry: TelemetryData;
  wifiConnectedToast: WifiConnectedToast | null;
  prayerText: string;
  onClickWifi?: () => void;
  onClickPrayer?: () => void;
}

const SATELLITE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

const MINI_EAR_SIZE = 8;
const MINI_EAR_K = Number((MINI_EAR_SIZE * 0.55228).toFixed(2));
const MINI_EAR_C1 = Number((MINI_EAR_SIZE - MINI_EAR_K).toFixed(2));
const MINI_LEFT_EAR_FILL = `M 0 0 L ${MINI_EAR_SIZE} 0 L ${MINI_EAR_SIZE} ${MINI_EAR_SIZE} C ${MINI_EAR_SIZE} ${MINI_EAR_C1} ${MINI_EAR_K} 0 0 0 Z`;
const MINI_LEFT_EAR_STROKE = `M 0 0.5 C ${MINI_EAR_K} 0.5 ${MINI_EAR_SIZE + 0.4} ${MINI_EAR_C1 + 0.4} ${MINI_EAR_SIZE + 0.4} ${MINI_EAR_SIZE + 0.2}`;
const MINI_RIGHT_EAR_FILL = `M 0 0 L ${MINI_EAR_SIZE} 0 C ${MINI_EAR_C1} 0 0 ${MINI_EAR_C1} 0 ${MINI_EAR_SIZE} Z`;
const MINI_RIGHT_EAR_STROKE = `M ${MINI_EAR_SIZE} 0.5 C ${MINI_EAR_C1} 0.5 -0.4 ${MINI_EAR_C1 + 0.4} -0.4 ${MINI_EAR_SIZE + 0.2}`;

export const SatellitePill: React.FC<SatellitePillProps> = ({
  id,
  background,
  accentColor,
  isFloating,
  ambientAura,
  telemetry,
  wifiConnectedToast,
  prayerText,
  onClickWifi,
  onClickPrayer,
}) => {
  const isWifiHighlighted = Boolean(wifiConnectedToast);
  const topRadius = isFloating ? 16 : 0;
  const bottomRadius = isFloating ? 16 : 14;
  const marginTop = isFloating ? 12 : 0;

  const hairline = isFloating
    ? 'rgba(255, 255, 255, 0.10)'
    : 'rgba(255, 255, 255, 0.08)';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (id === 'wifi') onClickWifi?.();
    else if (id === 'prayer') onClickPrayer?.();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.86, y: isFloating ? 4 : -6 }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        marginTop,
        borderTopLeftRadius: topRadius,
        borderTopRightRadius: topRadius,
        borderBottomLeftRadius: bottomRadius,
        borderBottomRightRadius: bottomRadius,
      }}
      exit={{ opacity: 0, scale: 0.84, y: isFloating ? 4 : -6 }}
      transition={SATELLITE_SPRING}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e as unknown as React.MouseEvent);
        }
      }}
      title={
        id === 'wifi'
          ? telemetry.wifiConnected
            ? `${telemetry.networkName} · ${telemetry.pingMs}ms (Klik untuk buka Quick Settings)`
            : 'Wi-Fi Offline (Klik untuk menyalakan)'
          : `Jadwal Sholat: ${prayerText}`
      }
      className="pointer-events-auto relative h-[32px] px-3 flex items-center gap-1.5 whitespace-nowrap select-none cursor-pointer overflow-visible group"
      style={{
        backgroundColor: background,
        boxShadow: isFloating
          ? '0 10px 26px -6px rgba(0, 0, 0, 0.72)'
          : '0 8px 20px -8px rgba(0, 0, 0, 0.65)',
      }}
    >
      {/* Subtle radial aura behind satellite when Ambient Aura is active */}
      {ambientAura && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-2 -bottom-2 top-1 -z-10 rounded-full opacity-55 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse 75% 65% at 50% 50%, ${accentColor}33 0%, transparent 75%)`,
            filter: 'blur(10px)',
          }}
        />
      )}

      {/* Adaptive Edge Border: Floating full pill vs Attached top-flush with mini concave shoulder curves */}
      {isFloating ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ border: `1px solid ${hairline}` }}
        />
      ) : (
        <>
          {/* Mini Left Concave SVG Ear */}
          <svg
            aria-hidden="true"
            width={MINI_EAR_SIZE}
            height={MINI_EAR_SIZE}
            viewBox={`0 0 ${MINI_EAR_SIZE} ${MINI_EAR_SIZE}`}
            className="pointer-events-none absolute top-0 overflow-visible"
            style={{ left: -MINI_EAR_SIZE }}
          >
            <path d={MINI_LEFT_EAR_FILL} fill={background} />
            <path
              d={MINI_LEFT_EAR_STROKE}
              fill="none"
              stroke={hairline}
              strokeWidth={1}
            />
          </svg>

          {/* Mini Right Concave SVG Ear */}
          <svg
            aria-hidden="true"
            width={MINI_EAR_SIZE}
            height={MINI_EAR_SIZE}
            viewBox={`0 0 ${MINI_EAR_SIZE} ${MINI_EAR_SIZE}`}
            className="pointer-events-none absolute top-0 overflow-visible"
            style={{ right: -MINI_EAR_SIZE }}
          >
            <path d={MINI_RIGHT_EAR_FILL} fill={background} />
            <path
              d={MINI_RIGHT_EAR_STROKE}
              fill="none"
              stroke={hairline}
              strokeWidth={1}
            />
          </svg>

          {/* Attached open-top subtle rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0"
            style={{
              top: MINI_EAR_SIZE,
              borderLeft: `1px solid ${hairline}`,
              borderRight: `1px solid ${hairline}`,
              borderBottom: `1px solid ${hairline}`,
              borderBottomLeftRadius: 'inherit',
              borderBottomRightRadius: 'inherit',
            }}
          />
        </>
      )}

      {/* Satellite Content */}
      {id === 'wifi' && (
        <div className="relative z-10 flex items-center gap-1.5">
          {telemetry.wifiConnected ? (
            <Wifi
              strokeWidth={1.9}
              className={`w-3 h-3 shrink-0 transition-colors ${
                isWifiHighlighted ? 'text-emerald-400' : ''
              }`}
              style={!isWifiHighlighted ? { color: accentColor } : undefined}
            />
          ) : (
            <WifiOff strokeWidth={1.9} className="w-3 h-3 shrink-0 text-rose-400" />
          )}
          <span
            className={`text-[10.5px] font-medium tabular-nums max-w-[78px] truncate transition-colors ${
              isWifiHighlighted
                ? 'text-emerald-400'
                : telemetry.wifiConnected
                  ? 'text-zinc-200 group-hover:text-white'
                  : 'text-rose-300'
            }`}
          >
            {wifiConnectedToast
              ? wifiConnectedToast.ssid
              : telemetry.wifiConnected
                ? `${telemetry.pingMs}ms`
                : 'Offline'}
          </span>
        </div>
      )}

      {id === 'prayer' && (
        <div className="relative z-10 flex items-center gap-1.5">
          <Compass
            strokeWidth={1.85}
            className="w-3 h-3 shrink-0"
            style={{ color: accentColor }}
          />
          <span className="text-[10.5px] font-medium tabular-nums max-w-[92px] sm:max-w-[130px] truncate text-zinc-200 group-hover:text-white transition-colors">
            {prayerText}
          </span>
        </div>
      )}
    </motion.div>
  );
};
