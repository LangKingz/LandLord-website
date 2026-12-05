'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';
import { motion } from 'framer-motion';
import {
  Bluetooth,
  BluetoothOff,
  Camera,
  Check,
  Mic2,
  Moon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { QuickTogglesState } from '@/types/landlord';

interface QuickSettingsTabProps {
  accentColor: string;
  quickToggles: QuickTogglesState;
  networkName: string;
  screenshotFlash: boolean;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleFocus: () => void;
  onTriggerScreenshot: () => void;
  // Compact Media Card props
  title: string;
  artist: string;
  albumArt: string;
  isPlaying: boolean;
  position: number;
  duration: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenSplitLyrics: () => void;
}

function getContrastOnAccent(hex: string): string {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length !== 6) return '#050507';
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.56 ? '#050507' : '#FFFFFF';
}

const COMPACT_EQ = [
  { heights: ['30%', '92%', '45%', '80%', '30%'], duration: 0.72 },
  { heights: ['40%', '65%', '100%', '50%', '40%'], duration: 0.85 },
  { heights: ['25%', '88%', '38%', '95%', '25%'], duration: 0.68 },
  { heights: ['35%', '76%', '92%', '44%', '35%'], duration: 0.78 },
  { heights: ['28%', '90%', '52%', '74%', '28%'], duration: 0.74 },
];

export const QuickSettingsTab: React.FC<QuickSettingsTabProps> = ({
  accentColor,
  quickToggles,
  networkName,
  screenshotFlash,
  onToggleWifi,
  onToggleBluetooth,
  onToggleFocus,
  onTriggerScreenshot,
  title,
  artist,
  albumArt,
  isPlaying,
  position,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onOpenSplitLyrics,
}) => {
  const activeInk = getContrastOnAccent(accentColor);
  const progressPct =
    duration > 0 ? Math.min(100, Math.round((position / duration) * 100)) : 0;

  const tiles = [
    {
      id: 'wifi',
      label: 'Wi-Fi',
      sublabel: quickToggles.wifi ? networkName : 'Off',
      active: quickToggles.wifi,
      Icon: quickToggles.wifi ? Wifi : WifiOff,
      onClick: onToggleWifi,
    },
    {
      id: 'bluetooth',
      label: 'Bluetooth',
      sublabel: quickToggles.bluetooth ? 'AirPods Pro' : 'Off',
      active: quickToggles.bluetooth,
      Icon: quickToggles.bluetooth ? Bluetooth : BluetoothOff,
      onClick: onToggleBluetooth,
    },
    {
      id: 'focus',
      label: 'Focus Mode',
      sublabel: quickToggles.focusMode ? 'Aktif' : 'Nonaktif',
      active: quickToggles.focusMode,
      Icon: Moon,
      onClick: onToggleFocus,
    },
    {
      id: 'screenshot',
      label: 'Screenshot',
      sublabel: screenshotFlash ? 'Tersalin!' : 'Tangkap',
      active: screenshotFlash,
      Icon: screenshotFlash ? Check : Camera,
      onClick: onTriggerScreenshot,
    },
  ];

  return (
    <div
      className="w-full h-full grid grid-cols-1 sm:grid-cols-[1.18fr_1fr] gap-2.5 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Left: Android-style 2x2 Quick Toggle Tiles (strictly no volume/brightness sliders) */}
      <div className="grid grid-cols-2 gap-2">
        {tiles.map(({ id, label, sublabel, active, Icon, onClick }) => (
          <motion.button
            key={id}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            aria-pressed={active}
            className={`relative rounded-[16px] px-3 py-2.5 text-left flex flex-col justify-between gap-1.5 border transition-colors duration-200 cursor-pointer overflow-hidden ${
              active
                ? 'border-transparent'
                : 'bg-white/[0.045] border-white/[0.08] hover:bg-white/[0.08]'
            }`}
            style={
              active
                ? {
                    backgroundColor: accentColor,
                    color: activeInk,
                    boxShadow: `0 6px 18px -6px ${accentColor}77`,
                  }
                : undefined
            }
          >
            <div className="flex items-center justify-between w-full">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  active ? 'bg-black/15' : 'bg-white/[0.07]'
                }`}
              >
                <Icon
                  strokeWidth={2}
                  className="w-3.5 h-3.5"
                  style={{ color: active ? activeInk : '#E4E4E7' }}
                />
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                  active ? 'opacity-80' : 'opacity-25 bg-zinc-400'
                }`}
                style={active ? { backgroundColor: activeInk } : undefined}
              />
            </div>

            <div className="leading-tight min-w-0">
              <p
                className={`text-[11px] font-semibold truncate ${
                  active ? '' : 'text-zinc-100'
                }`}
                style={active ? { color: activeInk } : undefined}
              >
                {label}
              </p>
              <p
                className={`text-[9.5px] truncate mt-0.5 ${
                  active ? 'opacity-75' : 'text-zinc-400'
                }`}
                style={active ? { color: activeInk } : undefined}
              >
                {sublabel}
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Right: Compact Media Card */}
      <div className="relative rounded-[16px] border border-white/[0.09] bg-white/[0.03] p-3 flex flex-col justify-between overflow-hidden">
        {/* Soft blurred album tint */}
        <img
          src={albumArt}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/60 to-black/80"
        />

        {/* Top: Album art + track info + lyrics shortcut */}
        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
          <img
            src={albumArt}
            alt={title}
            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/15 shadow-md"
          />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[11.5px] font-semibold text-white truncate">
              {title}
            </p>
            <p className="text-[10px] text-zinc-300/75 truncate mt-0.5">
              {artist}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSplitLyrics();
            }}
            title="Buka Split Lyrics"
            aria-label="Buka Split Lyrics"
            className="p-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-zinc-200 transition-colors cursor-pointer shrink-0"
          >
            <Mic2 strokeWidth={1.9} className="w-3 h-3" style={{ color: accentColor }} />
          </button>
        </div>

        {/* Middle: Thin progress bar + 5-bar mini waveform */}
        <div className="relative z-10 flex items-center gap-2 my-1">
          <div className="h-[3px] flex-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>
          <div className="flex items-end gap-[2px] h-2.5 shrink-0">
            {COMPACT_EQ.map((bar, idx) => (
              <motion.span
                key={idx}
                className="w-[2px] rounded-full"
                style={{ backgroundColor: accentColor }}
                animate={isPlaying ? { height: bar.heights } : { height: '28%' }}
                transition={
                  isPlaying
                    ? {
                        duration: bar.duration,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: idx * 0.06,
                      }
                    : { duration: 0.2 }
                }
              />
            ))}
          </div>
        </div>

        {/* Bottom: Clean Prev / Play-Pause / Next controls */}
        <div className="relative z-10 flex items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="Lagu sebelumnya"
            className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <SkipBack strokeWidth={1.9} className="w-3.5 h-3.5" />
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
            className="w-8 h-8 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105"
            style={{
              backgroundColor: accentColor,
              color: activeInk,
            }}
          >
            {isPlaying ? (
              <Pause strokeWidth={2.2} className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play strokeWidth={2.2} className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </motion.button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Lagu berikutnya"
            className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <SkipForward strokeWidth={1.9} className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
