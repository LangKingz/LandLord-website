'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  Bell,
  Download,
  Languages,
  LayoutGrid,
  Music2,
  PanelTop,
  Pause,
  Pin,
  Play,
  SlidersHorizontal,
  Sparkles,
  SquareRoundCorner,
} from 'lucide-react';
import { DragonBotAvatar } from '@/components/notch/DragonBotAvatar';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';
import type { SectionTabId } from '@/types/landlord';

const QUICK_TABS: Array<{
  id: SectionTabId;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'quick', label: 'Quick Settings', Icon: LayoutGrid },
  { id: 'media', label: 'Split Lyrics', Icon: Music2 },
  { id: 'utilities', label: 'Translate & QR', Icon: Languages },
  { id: 'settings', label: 'Mini Settings', Icon: SlidersHorizontal },
];

export function HeroSection() {
  const {
    cursor,
    theme: {
      settings,
      computed,
      setLayoutMode,
      setStandbyMode,
      setAmbientAura,
    },
    media,
    release,
    activeTab,
    isHovered,
    isPinned,
    setIsPinned,
    setIsHovered,
    easterEgg,
    easterEggClicks,
    registerMascotClick,
    openSimulatorTab,
    triggerWindowsNotifPreview,
  } = useNotchSimulator();

  const isExpanded = isHovered || isPinned;
  const isPlaying = media.status === 'Playing';
  const isFloating = settings.layoutMode === 'floating';

  return (
    <section
      id="simulator"
      className="relative w-full max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24 flex flex-col items-center text-center"
    >
      {/* Delicate pointer hint toward the top Live Notch */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/[0.08] bg-white/[0.025] text-[11px] text-zinc-400 mb-4"
      >
        <ArrowUp
          className="w-3 h-3 animate-bounce"
          style={{ color: computed.accent }}
        />
        <span>
          Hover atau klik notch & satelit adaptif di tepi atas layar
        </span>
      </motion.div>

      {/* Instant Dual-Shape Mode Switcher right beneath simulator */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.04, ease: 'easeOut' }}
        className="inline-flex items-center gap-1 p-1 rounded-full border border-white/[0.1] bg-[#050507]/90 backdrop-blur-xl shadow-lg mb-7"
        role="group"
        aria-label="Pilih gaya bentuk simulator"
      >
        <button
          type="button"
          onClick={() => setLayoutMode('attached')}
          className={`relative px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
            !isFloating ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {!isFloating && (
            <motion.span
              layoutId="hero-shape-mode-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-full bg-white/[0.11] border border-white/[0.14]"
              style={{
                boxShadow: `0 0 14px -4px ${computed.accent}66`,
              }}
            />
          )}
          <PanelTop className="relative z-10 w-3.5 h-3.5" />
          <span className="relative z-10">Attached Notch</span>
        </button>

        <button
          type="button"
          onClick={() => setLayoutMode('floating')}
          className={`relative px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
            isFloating ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {isFloating && (
            <motion.span
              layoutId="hero-shape-mode-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute inset-0 rounded-full bg-white/[0.11] border border-white/[0.14]"
              style={{
                boxShadow: `0 0 14px -4px ${computed.accent}66`,
              }}
            />
          )}
          <SquareRoundCorner className="relative z-10 w-3.5 h-3.5" />
          <span className="relative z-10">Floating Dynamic Island</span>
        </button>
      </motion.div>

      {/* Main Minimalist Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.06, ease: 'easeOut' }}
        className="max-w-2xl text-[34px] sm:text-[52px] font-semibold tracking-[-0.03em] leading-[1.08] text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-400"
      >
        Notch & Dynamic Island adaptif untuk desktop Windows.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
        className="mt-5 max-w-xl text-[14.5px] sm:text-[16px] leading-relaxed text-zinc-400 font-normal"
      >
        Landlord {release.version} hadir dengan mode Attached Notch & Floating
        Dynamic Island, satelit adaptif, maskot Chibi Dragon interaktif, Android
        Quick Settings, Split Lyrics aurora, Quick Translate, dan QR Drop lokal.
      </motion.p>

      {/* Primary & Secondary CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.18, ease: 'easeOut' }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <a
          href={release.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-zinc-950 text-[13px] font-semibold hover:bg-zinc-200 transition-colors shadow-[0_12px_32px_-12px_rgba(255,255,255,0.45)]"
        >
          <Download strokeWidth={2} className="w-3.5 h-3.5" />
          Download Landlord {release.version} for Windows
        </a>

        <button
          type="button"
          onClick={() => {
            const next = !isPinned;
            setIsPinned(next);
            setIsHovered(next);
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

      {/* Interactive Simulator Control Deck v1.1.0 */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.24, ease: 'easeOut' }}
        className="mt-11 w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#050507]/85 backdrop-blur-md p-4 sm:p-5 text-left shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)]"
      >
        {/* Deck Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: computed.accent,
                boxShadow: computed.ambientAura
                  ? `0 0 10px ${computed.accent}`
                  : undefined,
              }}
            />
            <span className="text-[11.5px] font-semibold text-zinc-100">
              Interactive Simulator Controls · {release.version}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              Bentuk:{' '}
              <strong className="font-medium text-zinc-200">
                {isFloating ? 'Dynamic Island' : 'Attached Notch'}
              </strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06]">
              Standby:{' '}
              <strong className="font-medium text-zinc-200">
                {settings.standbyMode === 'telemetry'
                  ? 'Telemetry Ring'
                  : 'Chibi Companion'}
              </strong>
            </span>
          </div>
        </div>

        {/* Controls Grid: Standby Mode + Ambient Aura + Music + Notif */}
        <div className="flex flex-wrap items-center gap-2 mb-3.5">
          {/* Standby Mode Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setStandbyMode('telemetry')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                settings.standbyMode === 'telemetry'
                  ? 'bg-white/[0.11] text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Mode A · Telemetry Ring
            </button>
            <button
              type="button"
              onClick={() => setStandbyMode('chibi')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                settings.standbyMode === 'chibi'
                  ? 'bg-white/[0.11] text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Mode B · Chibi Dragon
            </button>
          </div>

          {/* Ambient Aura Toggle */}
          <button
            type="button"
            onClick={() => setAmbientAura(!settings.ambientAura)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
              settings.ambientAura
                ? 'bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-400 hover:bg-white/[0.06]'
            }`}
            style={
              settings.ambientAura
                ? { borderColor: `${computed.accent}80` }
                : undefined
            }
          >
            <Sparkles
              className="w-3 h-3"
              style={{
                color: settings.ambientAura ? computed.accent : undefined,
              }}
            />
            Ambient Aura: {settings.ambientAura ? 'On' : 'Off'}
          </button>

          {/* Music Playback Toggle */}
          <button
            type="button"
            onClick={media.togglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
              isPlaying
                ? 'bg-white/[0.09] text-white'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:bg-white/[0.06]'
            }`}
            style={
              isPlaying
                ? { borderColor: `${computed.accent}80` }
                : undefined
            }
          >
            {isPlaying ? (
              <Pause className="w-3 h-3" style={{ color: computed.accent }} />
            ) : (
              <Play className="w-3 h-3" style={{ color: computed.accent }} />
            )}
            {isPlaying ? 'Jeda Musik' : 'Putar Musik + Headset'}
          </button>

          {/* Windows Toast Preview */}
          <button
            type="button"
            onClick={triggerWindowsNotifPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.025] text-[11px] font-medium text-zinc-300 hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <Bell className="w-3 h-3 text-zinc-400" />
            Notif Toast
          </button>
        </div>

        {/* Interactive Chibi Dragon Playground Strip (Click 4x Easter Egg) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 mb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-16 h-12 rounded-xl bg-[#050507] border border-white/[0.08] flex items-center justify-center shrink-0 overflow-visible">
              <DragonBotAvatar
                cursor={cursor}
                isPlaying={isPlaying}
                eyeColor={computed.eyeColor}
                accentColor={computed.accent}
                size="showcase"
                easterEgg={easterEgg}
                clickProgress={easterEggClicks}
                onMascotClick={registerMascotClick}
              />
            </div>

            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold text-zinc-100 flex items-center gap-2">
                <span>Maskot Chibi Dragon</span>
                {easterEgg !== 'none' && (
                  <span
                    className="text-[9.5px] px-1.5 py-0.5 rounded-full font-medium"
                    style={{
                      backgroundColor: `${computed.accent}22`,
                      color: computed.accent,
                    }}
                  >
                    {easterEgg === 'shades' ? 'Cool Shades!' : 'Api Aurora!'}
                  </span>
                )}
              </p>
              <p className="text-[10.5px] text-zinc-400 leading-snug mt-0.5">
                Gerakkan kursor untuk eye-tracking, putar musik untuk headset
                chibi, atau <strong className="text-zinc-200">klik maskot 4×</strong> untuk Easter Egg!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className="w-2 h-2 rounded-full transition-all duration-200"
                style={{
                  backgroundColor:
                    easterEgg !== 'none' || easterEggClicks >= step
                      ? computed.accent
                      : 'rgba(255,255,255,0.14)',
                  boxShadow:
                    easterEgg !== 'none' || easterEggClicks >= step
                      ? `0 0 8px ${computed.accent}`
                      : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom Row: Jump directly to any of the 4 Expanded Floating Glass Dock Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06]">
          <span className="text-[10.5px] text-zinc-500">
            Buka Tab Expanded:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_TABS.map(({ id, label, Icon }) => {
              const isCurrent = isExpanded && activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => openSimulatorTab(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-white/[0.11] text-white font-medium border-white/20'
                      : 'text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon
                    className="w-3 h-3"
                    strokeWidth={1.85}
                  />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
