'use client';

import { useCallback, useEffect, useState } from 'react';
import { DEMO_TRACKS } from '@/data/demoContent';

export function useWindowsMedia() {
  const [trackIndex, setTrackIndex] = useState(0);
  const [status, setStatus] = useState<'Playing' | 'Paused' | 'Stopped'>('Paused');
  const [position, setPosition] = useState(12);

  const currentTrack = DEMO_TRACKS[trackIndex] ?? DEMO_TRACKS[0];

  useEffect(() => {
    if (status !== 'Playing') return;

    const timer = window.setInterval(() => {
      setPosition((prev) => {
        if (prev + 0.5 >= currentTrack.duration) {
          setTrackIndex((idx) => (idx + 1) % DEMO_TRACKS.length);
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);

    return () => window.clearInterval(timer);
  }, [status, currentTrack.duration]);

  const togglePlay = useCallback(() => {
    setStatus((prev) => (prev === 'Playing' ? 'Paused' : 'Playing'));
  }, []);

  const setPlaying = useCallback((playing: boolean) => {
    setStatus(playing ? 'Playing' : 'Paused');
  }, []);

  const nextTrack = useCallback(() => {
    setTrackIndex((idx) => (idx + 1) % DEMO_TRACKS.length);
    setPosition(0);
  }, []);

  const prevTrack = useCallback(() => {
    setTrackIndex((idx) => {
      if (position > 4) {
        return idx;
      }
      return (idx - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    });
    setPosition(0);
  }, [position]);

  const selectTrack = useCallback((index: number) => {
    const safeIdx = ((index % DEMO_TRACKS.length) + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    setTrackIndex(safeIdx);
    setPosition(0);
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.min(currentTrack.duration, seconds));
      setPosition(clamped);
    },
    [currentTrack.duration]
  );

  return {
    title: currentTrack.title,
    artist: currentTrack.artist,
    sourceApp: currentTrack.sourceApp,
    albumArt: currentTrack.albumArt,
    auroraFrom: currentTrack.auroraFrom,
    auroraTo: currentTrack.auroraTo,
    hasActiveSession: true,
    status,
    position,
    duration: currentTrack.duration,
    trackIndex,
    tracksCount: DEMO_TRACKS.length,
    togglePlay,
    setPlaying,
    nextTrack,
    prevTrack,
    selectTrack,
    seekTo,
  };
}
