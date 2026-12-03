'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Disc3,
  Mic2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LyricLine, LyricsMode } from '@/types/landlord';

function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface MediaSectionProps {
  accentColor: string;
  isLightSurface: boolean;
  glowMode: boolean;
  title: string;
  artist: string;
  sourceApp: string;
  hasActiveSession: boolean;
  status: 'Playing' | 'Paused' | 'Stopped';
  position: number;
  duration: number;
  albumArt: string;
  volume: number;
  isMuted: boolean;
  showLyrics: boolean;
  lyricsMode: LyricsMode;
  syncedLines: LyricLine[];
  plainLines: string[];
  activeLyricIndex: number;
  isLyricsLoading: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (targetSeconds: number) => void;
  onChangeVolume: (nextVolume: number) => void;
  onToggleMute: () => void;
  onToggleLyrics: () => void;
  onBeginPointerDrag: () => void;
}

export const MediaSection: React.FC<MediaSectionProps> = ({
  accentColor,
  isLightSurface,
  glowMode,
  title,
  artist,
  sourceApp,
  hasActiveSession,
  status,
  position,
  duration,
  albumArt,
  volume,
  isMuted,
  showLyrics,
  lyricsMode,
  syncedLines,
  plainLines,
  activeLyricIndex,
  isLyricsLoading,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onChangeVolume,
  onToggleMute,
  onToggleLyrics,
  onBeginPointerDrag,
}) => {
  const [failedAlbumArt, setFailedAlbumArt] = useState<string | null>(null);
  const imgError = failedAlbumArt === albumArt;

  const validAlbumArt =
    hasActiveSession && Boolean(albumArt) && !imgError ? albumArt : '';

  const isPlaying = status === 'Playing';
  const effectiveVolume = isMuted ? 0 : volume;
  const progressPct =
    duration > 0 ? Math.min(100, Math.round((position / duration) * 100)) : 0;

  // Over album-art glassmorphic dark layer, always keep crisp high-contrast white text
  const useDarkGlassText = Boolean(validAlbumArt) || !isLightSurface;
  const textPrimary = useDarkGlassText ? 'text-white' : 'text-slate-900';
  const textSecondary = validAlbumArt
    ? 'text-white/65'
    : isLightSurface
      ? 'text-slate-600'
      : 'text-zinc-500';
  const controlCls = useDarkGlassText
    ? 'text-white/75 hover:text-white'
    : 'text-slate-700 hover:text-slate-950';

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 45 ? Volume1 : Volume2;

  const centerIdx =
    syncedLines.length === 0
      ? -1
      : activeLyricIndex < 0
        ? 0
        : activeLyricIndex;
  const prevLine = centerIdx > 0 ? syncedLines[centerIdx - 1] : null;
  const activeLine = centerIdx >= 0 ? syncedLines[centerIdx] : null;
  const nextLine =
    centerIdx >= 0 && centerIdx + 1 < syncedLines.length
      ? syncedLines[centerIdx + 1]
      : null;

  const maskStyle: React.CSSProperties = {
    maskImage:
      'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
    WebkitMaskImage:
      'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!hasActiveSession || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / rect.width)
    );
    onSeek(ratio * duration);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl w-full min-w-0 ${
        validAlbumArt
          ? 'bg-black/55 backdrop-blur-md border-t border-white/15 p-3'
          : ''
      }`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Dynamic Album Art Glassmorphism Backdrop Layers */}
      {validAlbumArt && (
        <>
          <img
            src={validAlbumArt}
            alt=""
            aria-hidden="true"
            onError={() => setFailedAlbumArt(albumArt)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-35 transition-all duration-700"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/55 backdrop-blur-md border-t border-white/15"
          />
        </>
      )}

      <div className="relative z-10 flex flex-col justify-center gap-2.5 w-full min-w-0">
        {/* Album Art Thumbnail + Track Title + Artist + Quiet Lyrics Toggle */}
        <div className="flex items-center justify-between gap-2.5">
          {validAlbumArt ? (
            <img
              src={validAlbumArt}
              alt={title || 'Album Cover'}
              onError={() => setFailedAlbumArt(albumArt)}
              className="rounded-lg w-11 h-11 object-cover shrink-0 border border-white/10 shadow-md"
            />
          ) : hasActiveSession ? (
            <div className="rounded-lg w-11 h-11 shrink-0 bg-white/[0.06] border border-white/10 flex items-center justify-center">
              <Disc3
                strokeWidth={1.6}
                className={`w-5 h-5 ${textSecondary}`}
              />
            </div>
          ) : null}

          <div className="min-w-0 flex-1 leading-snug">
            <p
              className={`text-[13px] font-medium truncate ${
                hasActiveSession ? textPrimary : textSecondary
              }`}
              title={hasActiveSession ? title : 'No active Windows media'}
            >
              {hasActiveSession
                ? title || 'Windows Media'
                : 'Tidak ada media aktif'}
            </p>
            <p className={`text-[11px] truncate mt-0.5 ${textSecondary}`}>
              {hasActiveSession
                ? artist || sourceApp || 'Windows Media'
                : 'Putar Spotify, YouTube, atau player Windows'}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLyrics();
            }}
            aria-label={showLyrics ? 'Hide lyrics' : 'Show synced lyrics'}
            title={showLyrics ? 'Tutup lirik' : 'Tampilkan lirik'}
            className={`p-1 transition-colors cursor-pointer shrink-0 ${
              showLyrics
                ? ''
                : useDarkGlassText
                  ? 'text-white/40 hover:text-white/90'
                  : 'text-slate-500 hover:text-slate-900'
            }`}
            style={
              showLyrics
                ? {
                    color: accentColor,
                    filter: glowMode
                      ? `drop-shadow(0 0 5px ${accentColor})`
                      : undefined,
                  }
                : undefined
            }
          >
            <Mic2 strokeWidth={1.75} className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Synced Lyrics (when enabled — zero boxes, clean vertical fade) */}
        <AnimatePresence initial={false}>
          {showLyrics && (
            <motion.div
              key="lyrics-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 68 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden flex items-center justify-center"
            >
              {!hasActiveSession ? (
                <p className={`text-[11px] text-center ${textSecondary}`}>
                  Putar lagu untuk melihat lirik sinkron
                </p>
              ) : isLyricsLoading ? (
                <p className={`text-[11px] animate-pulse ${textSecondary}`}>
                  Mencari lirik...
                </p>
              ) : lyricsMode === 'synced' && syncedLines.length > 0 ? (
                <div
                  style={maskStyle}
                  className="w-full h-[64px] flex flex-col items-center justify-center overflow-hidden text-center"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={centerIdx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="w-full flex flex-col items-center justify-center gap-0.5"
                    >
                      <p className={`text-[10px] truncate max-w-full opacity-35 ${textPrimary}`}>
                        {prevLine ? prevLine.text : ' '}
                      </p>
                      <p
                        className={`text-[12px] font-medium truncate max-w-full ${textPrimary}`}
                        style={
                          glowMode
                            ? { textShadow: `0 0 12px ${accentColor}66` }
                            : undefined
                        }
                        title={activeLine?.text}
                      >
                        {activeLine?.text ?? '♪'}
                      </p>
                      <p className={`text-[10px] truncate max-w-full opacity-35 ${textPrimary}`}>
                        {nextLine ? nextLine.text : ' '}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : lyricsMode === 'plain' && plainLines.length > 0 ? (
                <div
                  style={maskStyle}
                  className="landlord-scroll w-full h-[64px] overflow-y-auto py-1 text-center space-y-1"
                >
                  {plainLines.map((line, i) => (
                    <p key={i} className={`text-[10.5px] leading-snug ${textSecondary}`}>
                      {line}
                    </p>
                  ))}
                </div>
              ) : (
                <p className={`text-[11px] text-center ${textSecondary}`}>
                  Lirik tidak tersedia untuk lagu ini
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Thin Clickable Progress Bar */}
        <div className="flex items-center gap-2">
          <span className={`text-[9.5px] tabular-nums shrink-0 ${textSecondary}`}>
            {formatTimeSec(position)}
          </span>

          <div
            role="slider"
            aria-label="Media progress"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(position)}
            onClick={handleProgressBarClick}
            className={`h-[3px] flex-1 rounded-full overflow-hidden ${
              hasActiveSession && duration > 0 ? 'cursor-pointer' : ''
            } ${useDarkGlassText ? 'bg-white/15' : 'bg-slate-900/12'}`}
          >
            <div
              className="h-full rounded-full transition-[width] duration-150"
              style={{
                width: `${progressPct}%`,
                backgroundColor: accentColor,
                boxShadow: glowMode ? `0 0 8px ${accentColor}88` : undefined,
              }}
            />
          </div>

          <span className={`text-[9.5px] tabular-nums shrink-0 ${textSecondary}`}>
            {duration > 0 ? formatTimeSec(duration) : '--:--'}
          </span>
        </div>

        {/* 3 Clean Transport Controls (No boxy backgrounds) + Quiet Volume Slider */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={!hasActiveSession}
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              aria-label="Previous track"
              className={`transition-colors ${
                hasActiveSession
                  ? `cursor-pointer ${controlCls}`
                  : 'opacity-25 cursor-not-allowed text-white/40'
              }`}
            >
              <SkipBack strokeWidth={1.75} className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={!hasActiveSession}
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className={`transition-transform active:scale-90 ${
                hasActiveSession
                  ? 'cursor-pointer hover:scale-110 text-white'
                  : 'opacity-30 cursor-not-allowed text-white/40'
              }`}
              style={hasActiveSession ? { color: textPrimary ? undefined : '#fff' } : undefined}
            >
              {isPlaying ? (
                <Pause
                  strokeWidth={1.75}
                  className={`w-5 h-5 fill-current ${textPrimary}`}
                />
              ) : (
                <Play
                  strokeWidth={1.75}
                  className={`w-5 h-5 fill-current ${textPrimary}`}
                />
              )}
            </button>

            <button
              type="button"
              disabled={!hasActiveSession}
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              aria-label="Next track"
              className={`transition-colors ${
                hasActiveSession
                  ? `cursor-pointer ${controlCls}`
                  : 'opacity-25 cursor-not-allowed text-white/40'
              }`}
            >
              <SkipForward strokeWidth={1.75} className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMute();
              }}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className={`transition-colors cursor-pointer ${controlCls}`}
            >
              <VolumeIcon strokeWidth={1.75} className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min={0}
              max={100}
              value={effectiveVolume}
              onPointerDown={onBeginPointerDrag}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              aria-label="Volume"
              className="landlord-slider w-[64px]"
              style={{
                background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${effectiveVolume}%, ${
                  useDarkGlassText
                    ? 'rgba(255,255,255,0.16)'
                    : 'rgba(15,23,42,0.14)'
                } ${effectiveVolume}%, ${
                  useDarkGlassText
                    ? 'rgba(255,255,255,0.16)'
                    : 'rgba(15,23,42,0.14)'
                } 100%)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
