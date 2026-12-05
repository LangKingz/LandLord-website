'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Languages,
  LayoutGrid,
  Moon,
  Music2,
  PanelTop,
  Pin,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';
import type { SectionTabId } from '@/types/landlord';
import { DragonBotAvatar } from './DragonBotAvatar';
import { MiniSettingsTab } from './MiniSettingsTab';
import { QuickSettingsTab } from './QuickSettingsTab';
import { SatellitePill } from './SatellitePills';
import { SplitMediaTab } from './SplitMediaTab';
import { UtilitiesTab } from './UtilitiesTab';

const DOCK_TABS: Array<{
  id: SectionTabId;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'quick', label: 'Quick', Icon: LayoutGrid },
  { id: 'media', label: 'Media', Icon: Music2 },
  { id: 'utilities', label: 'Tools', Icon: Languages },
  { id: 'settings', label: 'Style', Icon: SlidersHorizontal },
];

// 5-bar mini waveform equalizer for right side of Standby Capsule
const STANDBY_WAVEFORM_BARS = [
  { heights: ['28%', '86%', '42%', '74%', '28%'], idle: '32%', duration: 0.78, delay: 0 },
  { heights: ['40%', '62%', '98%', '46%', '40%'], idle: '55%', duration: 0.9, delay: 0.08 },
  { heights: ['24%', '96%', '36%', '88%', '24%'], idle: '72%', duration: 0.72, delay: 0.14 },
  { heights: ['36%', '74%', '92%', '44%', '36%'], idle: '48%', duration: 0.84, delay: 0.05 },
  { heights: ['26%', '82%', '48%', '68%', '26%'], idle: '30%', duration: 0.76, delay: 0.18 },
];

const CAPSULE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

function formatDigitalClock(date: Date | null): string {
  if (!date) return '22:10';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function LandlordNotchSimulator() {
  const {
    cursor,
    theme: {
      settings,
      computed,
      setLayoutMode,
      setStandbyMode,
      setAccentColor,
      setEyeColor,
      setAmbientAura,
      resetTheme,
    },
    now,
    prayerSchedule,
    media,
    telemetryState: { telemetry, wifiConnectedToast },
    lyrics,
    activeTab,
    setActiveTab,
    isHovered,
    setIsHovered,
    isPinned,
    setIsPinned,
    quickToggles,
    toggleWifiQuick,
    toggleBluetoothQuick,
    toggleFocusQuick,
    screenshotFlash,
    triggerScreenshotQuick,
    easterEgg,
    easterEggClicks,
    registerMascotClick,
    windowsNotifToast,
    statusToast,
  } = useNotchSimulator();

  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const hoverLeaveTimerRef = useRef<number | null>(null);
  const isColorPickerOpenRef = useRef(false);
  const isPinnedRef = useRef(isPinned);

  useEffect(() => {
    isPinnedRef.current = isPinned;
  }, [isPinned]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      if (hoverLeaveTimerRef.current !== null) {
        window.clearTimeout(hoverLeaveTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleWindowFocus = () => {
      if (!isColorPickerOpenRef.current) return;
      window.setTimeout(() => {
        isColorPickerOpenRef.current = false;
      }, 250);
    };
    window.addEventListener('focus', handleWindowFocus);
    return () => window.removeEventListener('focus', handleWindowFocus);
  }, []);

  const handlePointerEnterIsland = useCallback(() => {
    if (hoverLeaveTimerRef.current) {
      window.clearTimeout(hoverLeaveTimerRef.current);
      hoverLeaveTimerRef.current = null;
    }
    setIsHovered(true);
  }, [setIsHovered]);

  const handlePointerLeaveIsland = useCallback(() => {
    if (hoverLeaveTimerRef.current) {
      window.clearTimeout(hoverLeaveTimerRef.current);
    }
    hoverLeaveTimerRef.current = window.setTimeout(() => {
      if (isColorPickerOpenRef.current) return;
      setIsHovered(false);
    }, 180);
  }, [setIsHovered]);

  const handleCapsuleClick = useCallback(() => {
    if (!isPinned) {
      setIsHovered(true);
      setIsPinned(true);
    }
  }, [isPinned, setIsHovered, setIsPinned]);

  const handleColorPickerActiveChange = useCallback((active: boolean) => {
    isColorPickerOpenRef.current = active;
  }, []);

  const isExpanded = isHovered || isPinned;
  const isFloating = computed.isFloating;
  const isPlaying = media.status === 'Playing';
  const clockLabel = formatDigitalClock(now);

  // Toast overlay inside standby capsule (Windows notif / Wi-Fi / Adzan)
  const activeCapsuleToast = windowsNotifToast
    ? {
        title: windowsNotifToast.title || windowsNotifToast.appName,
        subText: windowsNotifToast.body
          ? `${windowsNotifToast.appName} • ${windowsNotifToast.body}`
          : windowsNotifToast.appName,
        kind: 'notif' as const,
      }
    : prayerSchedule.activeAdzan
      ? {
          title: `Waktu ${prayerSchedule.activeAdzan.name} · ${prayerSchedule.activeAdzan.time}`,
          subText: prayerSchedule.city,
          kind: 'adzan' as const,
        }
      : null;

  const isToastVisible = !isExpanded && Boolean(activeCapsuleToast);
  const showSatellites = !isExpanded && !isToastVisible;

  const prayerPillText = prayerSchedule.nextPrayer
    ? `${prayerSchedule.nextPrayer.name} · ${prayerSchedule.nextPrayer.countdownLabel}`
    : 'Jadwal Sholat';

  // Dimensions: symmetrical expansion from top center
  const desktopExpandedWidth =
    activeTab === 'media'
      ? 516
      : activeTab === 'utilities'
        ? 488
        : 478;

  const desktopExpandedHeight =
    activeTab === 'media'
      ? 282
      : activeTab === 'utilities'
        ? 286
        : activeTab === 'settings'
          ? 294
          : 274;

  const targetWidth = isExpanded
    ? isMobileViewport
      ? 352
      : desktopExpandedWidth
    : isToastVisible
      ? 296
      : 228;

  const targetHeight: number | 'auto' = isExpanded
    ? isMobileViewport
      ? 'auto'
      : desktopExpandedHeight
    : isToastVisible
      ? 46
      : 36;

  // Dual shape mode geometry: Attached Notch (top: 0, concave shoulders, rounded-b-[20px]) vs Floating Dynamic Island (top: 12px, rounded-full)
  const targetMarginTop = isFloating ? 12 : 0;
  const topRadius = isFloating ? (isExpanded ? 26 : 18) : 0;
  const bottomRadius = isFloating ? (isExpanded ? 26 : 18) : 20;

  // Concave SVG shoulder curves for Attached Notch Mode
  const earSize = isExpanded ? 16 : 14;
  const earBezierK = Number((earSize * 0.55228).toFixed(2));
  const earBezierC1 = Number((earSize - earBezierK).toFixed(2));
  const leftEarFillPath = `M 0 0 L ${earSize} 0 L ${earSize} ${earSize} C ${earSize} ${earBezierC1} ${earBezierK} 0 0 0 Z`;
  const leftEarStrokePath = `M 0 0.5 C ${earBezierK} 0.5 ${earSize + 0.5} ${earBezierC1 + 0.4} ${earSize + 0.5} ${earSize + 0.2}`;
  const rightEarFillPath = `M 0 0 L ${earSize} 0 C ${earBezierC1} 0 0 ${earBezierC1} 0 ${earSize} Z`;
  const rightEarStrokePath = `M ${earSize} 0.5 C ${earBezierC1} 0.5 -0.5 ${earBezierC1 + 0.4} -0.5 ${earSize + 0.2}`;

  // Clean horizontal gap so main notch ears + attached satellite ears never collide
  const satelliteGapPx = isFloating ? 8 : earSize + 18;

  // Green circular battery telemetry ring calculations (Mode A)
  const ringRadius = 7.2;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const batteryRatio = Math.max(0.05, Math.min(1, telemetry.batteryPercent / 100));
  const ringDashOffset = ringCircumference * (1 - batteryRatio);
  const batteryStrokeColor =
    telemetry.batteryPercent <= 20 ? '#F43F5E' : '#22C55E';

  return (
    <div className="fixed top-0 inset-x-0 z-50 flex flex-col items-center justify-start overflow-visible pointer-events-none">
      <div
        className="relative flex flex-col items-center overflow-visible"
        onMouseEnter={handlePointerEnterIsland}
        onMouseLeave={handlePointerLeaveIsland}
      >
        <div className="relative flex items-start justify-center overflow-visible">
          {/* LEFT ADAPTIVE SATELLITE: Wi-Fi Ping */}
          <div
            className="hidden sm:flex absolute right-full top-0 items-start justify-end overflow-visible pointer-events-none"
            style={{ marginRight: satelliteGapPx }}
          >
            <AnimatePresence>
              {showSatellites && settings.satellites.wifi && (
                <SatellitePill
                  key="sat-wifi"
                  id="wifi"
                  background={computed.background}
                  accentColor={computed.accent}
                  isFloating={isFloating}
                  ambientAura={computed.ambientAura}
                  telemetry={telemetry}
                  wifiConnectedToast={wifiConnectedToast}
                  prayerText={prayerPillText}
                  onClickWifi={() => {
                    setActiveTab('quick');
                    setIsPinned(true);
                    setIsHovered(true);
                  }}
                />
              )}
            </AnimatePresence>
          </div>

          {/* MAIN CAPSULE: Attached Notch / Floating Dynamic Island */}
          <motion.div
            role="region"
            aria-label="Landlord Interactive Notch Simulator"
            onClick={handleCapsuleClick}
            style={{
              transformOrigin: 'top center',
              maxWidth: 'calc(100vw - 24px)',
            }}
            initial={false}
            animate={{
              width: targetWidth,
              height: targetHeight,
              marginTop: targetMarginTop,
              borderTopLeftRadius: topRadius,
              borderTopRightRadius: topRadius,
              borderBottomLeftRadius: bottomRadius,
              borderBottomRightRadius: bottomRadius,
            }}
            transition={CAPSULE_SPRING}
            className={`pointer-events-auto relative overflow-visible ${
              !isExpanded ? 'cursor-pointer' : ''
            }`}
          >
            {/* SOFT RADIAL AMBIENT AURA (Soft radial mist behind capsule — never a rigid neon border line) */}
            <AnimatePresence>
              {computed.ambientAura && (
                <motion.div
                  key="ambient-radial-aura"
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: [0.68, 0.98, 0.68],
                    scale: [0.98, 1.03, 0.98],
                  }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{
                    opacity: {
                      duration: 4.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                    scale: {
                      duration: 4.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }}
                  className="pointer-events-none absolute -z-10"
                  style={{
                    left: isExpanded ? -28 : -22,
                    right: isExpanded ? -28 : -22,
                    top: isFloating ? -14 : 2,
                    bottom: isExpanded ? -26 : -18,
                    borderRadius: isFloating ? 44 : '0 0 40px 40px',
                    background: `radial-gradient(ellipse 74% 66% at 50% 42%, ${computed.accent}52 0%, ${computed.auraSecondary}2A 46%, transparent 76%)`,
                    filter: isExpanded ? 'blur(26px)' : 'blur(18px)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* PURE MATTE BLACK (#050507) HARDWARE SURFACE */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                backgroundColor: computed.background,
                border: isFloating
                  ? `1px solid ${computed.borderColor}`
                  : 'none',
                boxShadow: computed.notchStyle.boxShadow,
                borderTopLeftRadius: 'inherit',
                borderTopRightRadius: 'inherit',
                borderBottomLeftRadius: 'inherit',
                borderBottomRightRadius: 'inherit',
              }}
            />

            {/* CONCAVE SVG SHOULDER CURVES + SUBTLE OPEN-TOP RIM (Attached Notch Mode only) */}
            <AnimatePresence>
              {!isFloating && (
                <motion.div
                  key="attached-concave-ears"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-visible"
                  style={{
                    borderBottomLeftRadius: 'inherit',
                    borderBottomRightRadius: 'inherit',
                  }}
                >
                  {/* Left Concave SVG Shoulder */}
                  <svg
                    width={earSize}
                    height={earSize}
                    viewBox={`0 0 ${earSize} ${earSize}`}
                    className="absolute top-0 overflow-visible"
                    style={{ left: -earSize }}
                  >
                    <path d={leftEarFillPath} fill={computed.background} />
                    <path
                      d={leftEarStrokePath}
                      fill="none"
                      stroke={computed.borderColor}
                      strokeWidth={1}
                    />
                  </svg>

                  {/* Right Concave SVG Shoulder */}
                  <svg
                    width={earSize}
                    height={earSize}
                    viewBox={`0 0 ${earSize} ${earSize}`}
                    className="absolute top-0 overflow-visible"
                    style={{ right: -earSize }}
                  >
                    <path d={rightEarFillPath} fill={computed.background} />
                    <path
                      d={rightEarStrokePath}
                      fill="none"
                      stroke={computed.borderColor}
                      strokeWidth={1}
                    />
                  </svg>

                  {/* Open-top hairline rim below concave ears */}
                  <div
                    className="absolute inset-x-0 bottom-0"
                    style={{
                      top: earSize,
                      borderLeft: `1px solid ${computed.borderColor}`,
                      borderRight: `1px solid ${computed.borderColor}`,
                      borderBottom: `1px solid ${computed.borderColor}`,
                      borderBottomLeftRadius: 'inherit',
                      borderBottomRightRadius: 'inherit',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* INNER CONTENT LAYER */}
            <div
              className={`relative z-20 w-full h-full flex ${
                isExpanded
                  ? 'flex-col overflow-hidden'
                  : 'items-center justify-between px-3.5 overflow-visible'
              }`}
              style={{
                borderTopLeftRadius: 'inherit',
                borderTopRightRadius: 'inherit',
                borderBottomLeftRadius: 'inherit',
                borderBottomRightRadius: 'inherit',
              }}
            >
              {/* TOAST OVERLAY IN STANDBY (Windows Notif / Adzan) */}
              {isToastVisible && activeCapsuleToast && (
                <div className="flex items-center gap-2.5 w-full min-w-0">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${computed.accent}22` }}
                  >
                    <Bell
                      strokeWidth={1.9}
                      className="w-3.5 h-3.5"
                      style={{ color: computed.accent }}
                    />
                  </span>
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="text-[11px] font-semibold text-white truncate">
                      {activeCapsuleToast.title}
                    </p>
                    {activeCapsuleToast.subText && (
                      <p className="text-[9.5px] text-zinc-400 truncate">
                        {activeCapsuleToast.subText}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* STANDBY CAPSULE (Mode A: Telemetry Ring | Mode B: Chibi Companion) */}
              {!isExpanded && !isToastVisible && (
                <div className="w-full h-full grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  {/* LEFT SLOT: Mode A (Green Battery Telemetry Ring) OR Mode B (Chibi Dragon Companion) */}
                  <div className="flex items-center justify-start">
                    <AnimatePresence mode="wait" initial={false}>
                      {settings.standbyMode === 'telemetry' ? (
                        <motion.div
                          key="standby-telemetry-ring"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center gap-1.5"
                          title={`Baterai ${telemetry.batteryPercent}%${telemetry.isCharging ? ' (Mengisi)' : ''}`}
                        >
                          <div className="relative w-[20px] h-[20px] flex items-center justify-center shrink-0">
                            <svg
                              viewBox="0 0 20 20"
                              className="w-full h-full -rotate-90"
                              aria-label={`Indikator baterai ${telemetry.batteryPercent}%`}
                            >
                              <circle
                                cx="10"
                                cy="10"
                                r={ringRadius}
                                fill="none"
                                stroke="rgba(255,255,255,0.12)"
                                strokeWidth="2.1"
                              />
                              <circle
                                cx="10"
                                cy="10"
                                r={ringRadius}
                                fill="none"
                                stroke={batteryStrokeColor}
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeDasharray={ringCircumference}
                                strokeDashoffset={ringDashOffset}
                                style={{
                                  filter: `drop-shadow(0 0 4px ${batteryStrokeColor}88)`,
                                  transition: 'stroke-dashoffset 0.45s ease',
                                }}
                              />
                            </svg>
                            <span
                              className="absolute w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: batteryStrokeColor,
                                boxShadow: `0 0 6px ${batteryStrokeColor}`,
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-medium tabular-nums text-zinc-300">
                            {telemetry.batteryPercent}%
                          </span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="standby-chibi-companion"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.18 }}
                          className="flex items-center"
                        >
                          <DragonBotAvatar
                            cursor={cursor}
                            isPlaying={isPlaying}
                            eyeColor={computed.eyeColor}
                            accentColor={computed.accent}
                            size="compact"
                            easterEgg={easterEgg}
                            clickProgress={easterEggClicks}
                            onMascotClick={registerMascotClick}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* CENTER SLOT: Clean Pure White Real-Time Digital Clock (HH:mm) */}
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-[13px] font-semibold tabular-nums tracking-tight text-white leading-none">
                      {clockLabel}
                    </span>
                    {quickToggles.focusMode && (
                      <Moon
                        strokeWidth={2}
                        className="w-2.5 h-2.5 shrink-0"
                        style={{ color: computed.accent }}
                      />
                    )}
                  </div>

                  {/* RIGHT SLOT: 5-Bar Mini Waveform Equalizer */}
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        media.togglePlay();
                      }}
                      title={
                        isPlaying
                          ? 'Musik diputar — klik untuk jeda'
                          : 'Klik untuk putar musik'
                      }
                      aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
                      className="flex items-end gap-[2.5px] h-3.5 px-1 py-0.5 rounded-md hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                      {STANDBY_WAVEFORM_BARS.map((bar, idx) => (
                        <motion.span
                          key={idx}
                          className="w-[2px] rounded-full"
                          style={{
                            backgroundColor: isPlaying
                              ? computed.accent
                              : 'rgba(255,255,255,0.42)',
                            boxShadow:
                              isPlaying && computed.ambientAura
                                ? `0 0 6px ${computed.accent}88`
                                : 'none',
                          }}
                          animate={
                            isPlaying
                              ? { height: bar.heights }
                              : { height: bar.idle }
                          }
                          transition={
                            isPlaying
                              ? {
                                  duration: bar.duration,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: bar.delay,
                                }
                              : { duration: 0.25 }
                          }
                        />
                      ))}
                    </button>
                  </div>
                </div>
              )}

              {/* EXPANDED CAPSULE CONTENT + FLOATING GLASS DOCK */}
              {isExpanded && (
                <>
                  {/* Compact Top Header inside Expanded Capsule */}
                  <header
                    className="flex items-center justify-between px-4 pt-2.5 pb-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <DragonBotAvatar
                        cursor={cursor}
                        isPlaying={isPlaying}
                        eyeColor={computed.eyeColor}
                        accentColor={computed.accent}
                        size="header"
                        easterEgg={easterEgg}
                        clickProgress={easterEggClicks}
                        onMascotClick={registerMascotClick}
                      />
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[11.5px] font-semibold tabular-nums text-white">
                          {clockLabel}
                        </span>
                        <span className="text-[9.5px] text-zinc-500">·</span>
                        <span className="text-[10px] text-zinc-400 truncate">
                          {quickToggles.focusMode
                            ? 'Focus Aktif'
                            : isFloating
                              ? 'Dynamic Island'
                              : 'Attached Notch'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Quick Shape Switch inside header */}
                      <button
                        type="button"
                        onClick={() =>
                          setLayoutMode(isFloating ? 'attached' : 'floating')
                        }
                        title={
                          isFloating
                            ? 'Ganti ke Attached Notch Mode'
                            : 'Ganti ke Floating Dynamic Island Mode'
                        }
                        aria-label="Ganti gaya notch"
                        className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                      >
                        <PanelTop strokeWidth={1.8} className="w-3.5 h-3.5" />
                      </button>

                      {/* Quick Aura Toggle inside header */}
                      <button
                        type="button"
                        onClick={() => setAmbientAura(!settings.ambientAura)}
                        title={
                          settings.ambientAura
                            ? 'Matikan Ambient Aura'
                            : 'Nyalakan Ambient Aura'
                        }
                        aria-label="Toggle Ambient Aura"
                        className="p-1.5 rounded-full hover:bg-white/[0.08] transition-colors cursor-pointer"
                        style={{
                          color: settings.ambientAura
                            ? computed.accent
                            : '#71717A',
                        }}
                      >
                        <Sparkles strokeWidth={1.8} className="w-3.5 h-3.5" />
                      </button>

                      {/* Pin Toggle */}
                      <button
                        type="button"
                        onClick={() => setIsPinned((p) => !p)}
                        title={isPinned ? 'Lepas Pin' : 'Pin terbuka'}
                        aria-label={isPinned ? 'Lepas Pin' : 'Pin terbuka'}
                        className="p-1.5 rounded-full hover:bg-white/[0.08] transition-colors cursor-pointer"
                        style={{
                          color: isPinned ? computed.accent : '#71717A',
                        }}
                      >
                        <Pin strokeWidth={1.8} className="w-3.5 h-3.5" />
                      </button>

                      {isPinned && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsPinned(false);
                            setIsHovered(false);
                          }}
                          title="Tutup simulator"
                          aria-label="Tutup simulator"
                          className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                        >
                          <X strokeWidth={1.9} className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </header>

                  {/* Main Tab Content Area */}
                  <main className="flex-1 min-h-0 px-3.5 py-1 flex items-stretch overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      {activeTab === 'quick' && (
                        <motion.div
                          key="tab-quick"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="w-full h-full"
                        >
                          <QuickSettingsTab
                            accentColor={computed.accent}
                            quickToggles={quickToggles}
                            networkName={telemetry.networkName}
                            screenshotFlash={screenshotFlash}
                            onToggleWifi={toggleWifiQuick}
                            onToggleBluetooth={toggleBluetoothQuick}
                            onToggleFocus={toggleFocusQuick}
                            onTriggerScreenshot={triggerScreenshotQuick}
                            title={media.title}
                            artist={media.artist}
                            albumArt={media.albumArt}
                            isPlaying={isPlaying}
                            position={media.position}
                            duration={media.duration}
                            onTogglePlay={media.togglePlay}
                            onPrev={media.prevTrack}
                            onNext={media.nextTrack}
                            onOpenSplitLyrics={() => setActiveTab('media')}
                          />
                        </motion.div>
                      )}

                      {activeTab === 'media' && (
                        <motion.div
                          key="tab-media"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="w-full h-full"
                        >
                          <SplitMediaTab
                            accentColor={computed.accent}
                            title={media.title}
                            artist={media.artist}
                            sourceApp={media.sourceApp}
                            albumArt={media.albumArt}
                            auroraFrom={media.auroraFrom}
                            auroraTo={media.auroraTo}
                            isPlaying={isPlaying}
                            position={media.position}
                            duration={media.duration}
                            trackIndex={media.trackIndex}
                            tracksCount={media.tracksCount}
                            syncedLines={lyrics.syncedLines}
                            activeLyricIndex={lyrics.activeIndex}
                            onTogglePlay={media.togglePlay}
                            onPrev={media.prevTrack}
                            onNext={media.nextTrack}
                            onSelectTrack={media.selectTrack}
                            onSeek={media.seekTo}
                          />
                        </motion.div>
                      )}

                      {activeTab === 'utilities' && (
                        <motion.div
                          key="tab-utilities"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="w-full h-full"
                        >
                          <UtilitiesTab accentColor={computed.accent} />
                        </motion.div>
                      )}

                      {activeTab === 'settings' && (
                        <motion.div
                          key="tab-settings"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="w-full h-full"
                        >
                          <MiniSettingsTab
                            settings={settings}
                            onSelectLayoutMode={setLayoutMode}
                            onSelectStandbyMode={setStandbyMode}
                            onChangeEyeColor={setEyeColor}
                            onChangeAccentColor={setAccentColor}
                            onToggleAmbientAura={setAmbientAura}
                            onResetTheme={resetTheme}
                            onColorPickerActiveChange={
                              handleColorPickerActiveChange
                            }
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </main>

                  {/* FLOATING GLASS DOCK (Bottom Interactive Tab Bar) */}
                  <div
                    className="shrink-0 px-3 pt-1.5 pb-2.5 flex justify-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <nav
                      aria-label="Floating Glass Dock"
                      className="inline-flex items-center gap-0.5 p-1 rounded-full bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
                    >
                      {DOCK_TABS.map(({ id, label, Icon }) => {
                        const active = activeTab === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setActiveTab(id)}
                            aria-current={active ? 'page' : undefined}
                            className={`relative px-3 py-1 rounded-full inline-flex items-center gap-1.5 text-[10.5px] font-medium transition-colors cursor-pointer ${
                              active
                                ? 'text-white'
                                : 'text-zinc-400 hover:text-zinc-100'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="landlord-floating-glass-dock"
                                transition={{
                                  type: 'spring',
                                  stiffness: 440,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-full bg-white/[0.13] border border-white/[0.14]"
                                style={{
                                  boxShadow: `0 0 14px -4px ${computed.accent}77`,
                                }}
                              />
                            )}
                            <Icon
                              strokeWidth={1.9}
                              className="relative z-10 w-3 h-3"
                            />
                            <span className="relative z-10">{label}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* RIGHT ADAPTIVE SATELLITE: Prayer Countdown */}
          <div
            className="hidden sm:flex absolute left-full top-0 items-start justify-start overflow-visible pointer-events-none"
            style={{ marginLeft: satelliteGapPx }}
          >
            <AnimatePresence>
              {showSatellites &&
                settings.satellites.prayer &&
                settings.prayerEnabled && (
                  <SatellitePill
                    key="sat-prayer"
                    id="prayer"
                    background={computed.background}
                    accentColor={computed.accent}
                    isFloating={isFloating}
                    ambientAura={computed.ambientAura}
                    telemetry={telemetry}
                    wifiConnectedToast={wifiConnectedToast}
                    prayerText={prayerPillText}
                    onClickPrayer={() => {
                      prayerSchedule.triggerAdzanPreview();
                    }}
                  />
                )}
            </AnimatePresence>
          </div>
        </div>

        {/* Subtle Interactive Feedback Toast beneath the Notch */}
        <AnimatePresence>
          {statusToast && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="mt-2.5 px-3 py-1 rounded-full border border-white/10 bg-[#050507]/95 backdrop-blur-md text-[10.5px] font-medium text-zinc-200 shadow-xl pointer-events-none inline-flex items-center gap-1.5"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: computed.accent }}
              />
              {statusToast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default LandlordNotchSimulator;
