'use client';

import { useMemo } from 'react';
import { DEMO_TRACKS } from '@/data/demoContent';
import type { SyncedLyricLine } from '@/types/landlord';

export function useSyncedLyrics(
  title: string,
  artist: string,
  position: number
) {
  const track = useMemo(
    () =>
      DEMO_TRACKS.find((t) => t.title === title && t.artist === artist) ??
      DEMO_TRACKS[0],
    [title, artist]
  );

  const syncedLines: SyncedLyricLine[] = track.syncedLines;
  const plainLines: string[] = useMemo(
    () => syncedLines.map((l) => l.text),
    [syncedLines]
  );

  const activeIndex = useMemo(() => {
    if (syncedLines.length === 0) return -1;
    const lastTime = syncedLines[syncedLines.length - 1].time;
    const loopDuration = lastTime + 10;
    const effectivePosition =
      position > loopDuration ? position % loopDuration : position;

    let idx = 0;
    for (let i = 0; i < syncedLines.length; i++) {
      if (effectivePosition >= syncedLines[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [syncedLines, position]);

  const activeLyricText =
    activeIndex >= 0 && activeIndex < syncedLines.length
      ? syncedLines[activeIndex].text
      : '';

  return {
    mode: 'synced' as const,
    syncedLines,
    plainLines,
    activeIndex,
    activeLyricText,
    isLoading: false,
  };
}
