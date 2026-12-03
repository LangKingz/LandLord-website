'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  BatteryCharging,
  Bell,
  CalendarDays,
  Compass,
  Cpu,
  Download,
  EyeOff,
  Moon,
  Music,
  Pause,
  Pin,
  Play,
  SlidersHorizontal,
  Timer,
  Volume2,
  Wifi,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';
import type { SectionTabId } from '@/types/landlord';

const QUICK_TABS: Array<{
  id: SectionTabId;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'media', label: 'Media', Icon: Music },
  { id: 'calendar', label: 'Kalender', Icon: CalendarDays },
  { id: 'focus', label: 'Pomodoro', Icon: Timer },
  { id: 'system', label: 'System', Icon: Cpu },
];

export function HeroSection() {
  const {
    idleSeconds,
    simulateIdlePhase,
    theme: { settings, computed, setAutoHideOnBrowse },
    media,
    sysVolume,
    telemetryState,
    prayerSchedule,
    activeTab,
    isHovered,
    isPinned,
    setIsPinned,
    setIsHovered,
    isFocusMode,
    setIsFocusMode,
    isSettingsOpen,
    setIsSettingsOpen,
    openSimulatorTab,
    toggleSettingsSimulator,
    toggleStealthSimulator,
    toggleFocusSimulator,
    triggerWindowsNotifPreview,
  } = useNotchSimulator();

  const isExpanded = isHovered || isPinned || isSettingsOpen;
  const isPlaying = media.status === 'Playing';
  const effectiveMuted = sysVolume.isMuted || sysVolume.level === 0;

  let avatarStateLabel = 'Mengikuti Kursor';
  if (effectiveMuted) {
    avatarStateLabel = 'Mute (- -)';
  } else if (isPlaying) {
    avatarStateLabel = 'Musik Aktif (^ ^)';
  } else if (!isExpanded && idleSeconds >= 60) {
    avatarStateLabel = 'Tertidur (z)';
  } else if (!isExpanded && idleSeconds >= 30) {
    avatarStateLabel = 'Mengantuk';
  } else if (!isExpanded && idleSeconds >= 10) {
    avatarStateLabel = 'Santai';
  }

  const modeLabel = settings.autoHideOnBrowse
    ? 'Stealth Peek'
    : isFocusMode
      ? 'Slim Focus'
      : settings.layoutMode === 'floating'
        ? 'Floating'
        : 'Attached';

  const activeSatelliteCount = [
    settings.satellites.audio && isPlaying,
    settings.satellites.battery,
    settings.satellites.wifi,
    settings.satellites.reminder,
  ].filter(Boolean).length;

  return (
    <section
      id="simulator"
      className="relative w-full max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24 flex flex-col items-center text-center"
    >
      {/* Delicate pointer hint toward the top Live Notch */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.025] text-[11px] text-zinc-400 mb-8"
      >
        <ArrowUp
          className="w-3 h-3 animate-bounce"
          style={{ color: computed.accent }}
        />
        <span>
          Arahkan kursor ke notch & satellite pills di atas — atau uji lewat
          kontrol simulator
        </span>
      </motion.div>

      {/* Main Minimalist Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: 'easeOut' }}
        className="max-w-2xl text-[34px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08] text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400"
      >
        Ruang kecil yang tenang di tepi atas Windows.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
        className="mt-5 max-w-xl text-[14.5px] sm:text-[16px] leading-relaxed text-zinc-400 font-normal"
      >
        Landlord menyatukan kontrol media dengan glassmorphism album art,
        satellite pills modular, notifikasi Windows, pipet warna layar, jadwal
        sholat, Pomodoro, dan telemetri sistem dalam satu notch adaptif.
      </motion.p>

      {/* Primary & Secondary CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.18, ease: 'easeOut' }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <a
          href="#download"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-zinc-950 text-[13px] font-semibold hover:bg-zinc-200 transition-colors"
        >
          <Download strokeWidth={2} className="w-3.5 h-3.5" />
          Unduh untuk Windows
        </a>

        <button
          type="button"
          onClick={() => {
            const next = !isPinned;
            setIsPinned(next);
            setIsHovered(next);
            if (next) {
              setIsFocusMode(false);
              setAutoHideOnBrowse(false);
            }
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/[0.12] bg-white/[0.03] text-zinc-200 text-[13px] font-medium hover:bg-white/[0.07] hover:border-white/[0.2] transition-all cursor-pointer"
        >
          <Pin
            strokeWidth={1.75}
            className="w-3.5 h-3.5"
            style={{ color: isPinned ? computed.accent : undefined }}
          />
          {isPinned ? 'Lepas Pin Simulator' : 'Buka & Pin Simulator'}
        </button>
      </motion.div>

      {/* Interactive Simulator Control Deck */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: 'easeOut' }}
        className="mt-12 w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-zinc-950/70 backdrop-blur-md p-4 sm:p-5 text-left shadow-[0_24px_80px_-24px_rgba(0,0,0,0.8)]"
      >
        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: computed.accent,
                boxShadow: settings.glowMode
                  ? `0 0 10px ${computed.accent}`
                  : undefined,
              }}
            />
            <span className="text-[11.5px] font-medium text-zinc-200">
              Live Interactive Simulator
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-zinc-400">
            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              Maskot: <strong className="font-medium text-zinc-200">{avatarStateLabel}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              Satelit:{' '}
              <strong className="font-medium text-zinc-200">
                {Math.min(settings.maxSatellites, activeSatelliteCount)}/{settings.maxSatellites}
              </strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              Mode: <strong className="font-medium text-zinc-200">{modeLabel}</strong>
            </span>
          </div>
        </div>

        {/* Row 1: Direct Mode & Live Event Triggers */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <button
            type="button"
            onClick={media.togglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
              isPlaying
                ? 'border-white/20 bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
            style={
              isPlaying
                ? { borderColor: `${computed.accent}88` }
                : undefined
            }
          >
            {isPlaying ? (
              <Pause className="w-3 h-3" style={{ color: computed.accent }} />
            ) : (
              <Play className="w-3 h-3" style={{ color: computed.accent }} />
            )}
            {isPlaying ? 'Jeda Musik' : 'Putar Musik + Lirik'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPinned(false);
              setIsHovered(false);
              setIsSettingsOpen(false);
              sysVolume.previewVolumeHud();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11.5px] font-medium text-zinc-300 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <Volume2 className="w-3 h-3 text-zinc-400" />
            Volume HUD
          </button>

          <button
            type="button"
            onClick={triggerWindowsNotifPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11.5px] font-medium text-zinc-300 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <Bell className="w-3 h-3 text-zinc-400" />
            Notif Windows
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPinned(false);
              setIsHovered(false);
              setIsSettingsOpen(false);
              telemetryState.triggerWifiReconnect('Studio_5G');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11.5px] font-medium text-zinc-300 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <Wifi className="w-3 h-3 text-emerald-400" />
            Wi-Fi Toast
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPinned(false);
              setIsHovered(false);
              setIsSettingsOpen(false);
              setIsFocusMode(false);
              telemetryState.toggleCharging();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
              telemetryState.telemetry.isCharging
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
          >
            <BatteryCharging className="w-3 h-3 text-emerald-400" />
            {telemetryState.telemetry.isCharging ? 'Lepas Charger' : 'Simulasi Charge'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPinned(false);
              setIsHovered(false);
              setIsSettingsOpen(false);
              setIsFocusMode(false);
              prayerSchedule.triggerAdzanPreview();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11.5px] font-medium text-zinc-300 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <Compass className="w-3 h-3 text-zinc-400" />
            Toast Adzan
          </button>

          <button
            type="button"
            onClick={toggleFocusSimulator}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
              isFocusMode
                ? 'border-white/20 bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
            style={
              isFocusMode
                ? { borderColor: `${computed.accent}88` }
                : undefined
            }
          >
            <Moon
              className="w-3 h-3"
              style={{ color: isFocusMode ? computed.accent : undefined }}
            />
            Focus Mode
          </button>

          <button
            type="button"
            onClick={toggleStealthSimulator}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
              settings.autoHideOnBrowse
                ? 'border-white/20 bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
            style={
              settings.autoHideOnBrowse
                ? { borderColor: `${computed.accent}88` }
                : undefined
            }
          >
            <EyeOff
              className="w-3 h-3"
              style={{
                color: settings.autoHideOnBrowse ? computed.accent : undefined,
              }}
            />
            Stealth Peek
          </button>

          <button
            type="button"
            onClick={toggleSettingsSimulator}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
              isSettingsOpen
                ? 'border-white/20 bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
            style={
              isSettingsOpen
                ? { borderColor: `${computed.accent}88` }
                : undefined
            }
          >
            <SlidersHorizontal
              className="w-3 h-3"
              style={{ color: isSettingsOpen ? computed.accent : undefined }}
            />
            Pengaturan
          </button>
        </div>

        {/* Row 2: Tab Jumpers + Avatar Mood Triggers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] text-zinc-500 mr-1">Buka Tab:</span>
            {QUICK_TABS.map(({ id, label, Icon }) => {
              const isCurrent = isExpanded && activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => openSimulatorTab(id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-white/[0.1] text-white font-medium'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10.5px] text-zinc-500 mr-1">
              Uji Idle:
            </span>
            {(
              [
                { id: 'active', label: 'Aktif' },
                { id: 'relaxed', label: 'Santai' },
                { id: 'drowsy', label: 'Ngantuk' },
                { id: 'sleep', label: 'Tidur' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setIsPinned(false);
                  setIsHovered(false);
                  setIsSettingsOpen(false);
                  setIsFocusMode(false);
                  media.setPlaying(false);
                  simulateIdlePhase(opt.id);
                }}
                className="px-2 py-1 rounded-md text-[10.5px] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
