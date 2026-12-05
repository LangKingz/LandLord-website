'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { LyricLine } from '@/types/landlord';

interface SplitMediaTabProps {
  accentColor: string;
  title: string;
  artist: string;
  sourceApp: string;
  albumArt: string;
  auroraFrom: string;
  auroraTo: string;
  isPlaying: boolean;
  position: number;
  duration: number;
  trackIndex: number;
  tracksCount: number;
  syncedLines: LyricLine[];
  activeLyricIndex: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectTrack: (idx: number) => void;
  onSeek: (seconds: number) => void;
}

function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const SplitMediaTab: React.FC<SplitMediaTabProps> = ({
  accentColor,
  title,
  artist,
  sourceApp,
  albumArt,
  auroraFrom,
  auroraTo,
  isPlaying,
  position,
  duration,
  trackIndex,
  tracksCount,
  syncedLines,
  activeLyricIndex,
  onTogglePlay,
  onPrev,
  onNext,
  onSelectTrack,
  onSeek,
}) => {
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  const progressPct =
    duration > 0 ? Math.min(100, Math.round((position / duration) * 100)) : 0;

  // Auto-scroll active lyric line into center of the right column without jumping outer page
  useEffect(() => {
    const container = lyricsContainerRef.current;
    const activeEl = activeLineRef.current;
    if (!container || !activeEl) return;

    const targetTop =
      activeEl.offsetTop -
      container.clientHeight / 2 +
      activeEl.clientHeight / 2;

    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeLyricIndex, title]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  return (
    <div
      className="relative w-full h-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050507] p-3 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Soft Aurora Gradient Backdrop over Pure Matte Black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-55 transition-all duration-700"
        style={{
          background: `radial-gradient(65% 85% at 18% 20%, ${auroraFrom}2E 0%, transparent 65%), radial-gradient(65% 85% at 88% 82%, ${auroraTo}2A 0%, transparent 68%)`,
        }}
      />

      {/* Symmetrical 2-Column Layout: Left Player Controls | Right Synced Auto-Scrolling Lyrics */}
      <div className="relative z-10 w-full h-full grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
        {/* LEFT COLUMN: Music Player Controls */}
        <div className="flex flex-col justify-between min-w-0 sm:pr-2 sm:border-r sm:border-white/[0.07]">
          {/* Cover + Track Meta */}
          <div className="flex items-center gap-2.5 min-w-0">
            <motion.img
              key={albumArt}
              src={albumArt}
              alt={title}
              initial={{ opacity: 0.6, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/15 shadow-lg"
            />
            <div className="min-w-0 flex-1 leading-snug">
              <span
                className="inline-block text-[8.5px] font-medium uppercase tracking-wider px-1.5 py-[1px] rounded-full mb-1 border border-white/10 bg-white/[0.05]"
                style={{ color: accentColor }}
              >
                {sourceApp}
              </span>
              <p className="text-[12.5px] font-semibold text-white truncate">
                {title}
              </p>
              <p className="text-[10.5px] text-zinc-400 truncate">{artist}</p>
            </div>
          </div>

          {/* Seekable Progress Bar */}
          <div className="space-y-1">
            <div
              role="slider"
              aria-label="Progress lagu"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(position)}
              onClick={handleProgressClick}
              className="h-[4px] w-full rounded-full bg-white/15 overflow-hidden cursor-pointer"
            >
              <div
                className="h-full rounded-full transition-[width] duration-200"
                style={{
                  width: `${progressPct}%`,
                  background: `linear-gradient(90deg, ${auroraFrom}, ${accentColor})`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[9px] tabular-nums text-zinc-400">
              <span>{formatTimeSec(position)}</span>
              <span>{formatTimeSec(duration)}</span>
            </div>
          </div>

          {/* Transport Controls + Track Dots */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {Array.from({ length: tracksCount }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectTrack(idx)}
                  aria-label={`Pilih lagu ${idx + 1}`}
                  className="h-1.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: trackIndex === idx ? 14 : 6,
                    backgroundColor:
                      trackIndex === idx
                        ? accentColor
                        : 'rgba(255,255,255,0.2)',
                  }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Lagu sebelumnya"
                className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <SkipBack strokeWidth={1.9} className="w-3.5 h-3.5" />
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Jeda' : 'Putar'}
                className="w-8 h-8 rounded-full bg-white text-[#050507] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
              >
                {isPlaying ? (
                  <Pause strokeWidth={2.2} className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play
                    strokeWidth={2.2}
                    className="w-3.5 h-3.5 fill-current ml-0.5"
                  />
                )}
              </motion.button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Lagu berikutnya"
                className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <SkipForward strokeWidth={1.9} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Auto-Scrolling Synced Lyrics */}
        <div className="relative flex flex-col min-h-0 h-[136px] sm:h-full">
          <div
            ref={lyricsContainerRef}
            className="landlord-scroll relative flex-1 overflow-y-auto px-1 py-7 space-y-2.5"
            style={{
              maskImage:
                'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
            }}
          >
            {syncedLines.map((line, idx) => {
              const isActive = idx === activeLyricIndex;
              return (
                <button
                  key={`${line.time}-${idx}`}
                  ref={isActive ? activeLineRef : undefined}
                  type="button"
                  onClick={() => onSeek(line.time)}
                  className={`block w-full text-left transition-all duration-300 cursor-pointer leading-snug ${
                    isActive
                      ? 'text-[12px] font-semibold text-white scale-[1.01] origin-left'
                      : 'text-[10.5px] font-normal text-white/30 hover:text-white/60'
                  }`}
                  style={
                    isActive
                      ? {
                          textShadow: '0 0 14px rgba(255,255,255,0.45)',
                        }
                      : undefined
                  }
                >
                  {line.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
