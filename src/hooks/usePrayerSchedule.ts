'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  NextPrayerInfo,
  PrayerTimeName,
  PrayerTimingItem,
} from '@/types/landlord';

const CITY_PRAYER_PRESETS: Record<string, PrayerTimingItem[]> = {
  pontianak: [
    { name: 'Subuh', time: '04:22' },
    { name: 'Dzuhur', time: '11:46' },
    { name: 'Ashar', time: '15:08' },
    { name: 'Maghrib', time: '17:51' },
    { name: 'Isya', time: '19:04' },
  ],
  jakarta: [
    { name: 'Subuh', time: '04:08' },
    { name: 'Dzuhur', time: '11:44' },
    { name: 'Ashar', time: '15:07' },
    { name: 'Maghrib', time: '17:56' },
    { name: 'Isya', time: '19:10' },
  ],
  bandung: [
    { name: 'Subuh', time: '04:05' },
    { name: 'Dzuhur', time: '11:41' },
    { name: 'Ashar', time: '15:05' },
    { name: 'Maghrib', time: '17:54' },
    { name: 'Isya', time: '19:08' },
  ],
  surabaya: [
    { name: 'Subuh', time: '03:46' },
    { name: 'Dzuhur', time: '11:21' },
    { name: 'Ashar', time: '14:44' },
    { name: 'Maghrib', time: '17:34' },
    { name: 'Isya', time: '18:48' },
  ],
  yogyakarta: [
    { name: 'Subuh', time: '03:54' },
    { name: 'Dzuhur', time: '11:30' },
    { name: 'Ashar', time: '14:54' },
    { name: 'Maghrib', time: '17:44' },
    { name: 'Isya', time: '18:59' },
  ],
  makassar: [
    { name: 'Subuh', time: '04:29' },
    { name: 'Dzuhur', time: '11:58' },
    { name: 'Ashar', time: '15:21' },
    { name: 'Maghrib', time: '18:06' },
    { name: 'Isya', time: '19:19' },
  ],
  medan: [
    { name: 'Subuh', time: '04:56' },
    { name: 'Dzuhur', time: '12:19' },
    { name: 'Ashar', time: '15:42' },
    { name: 'Maghrib', time: '18:20' },
    { name: 'Isya', time: '19:33' },
  ],
};

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatCountdownMinutes(diffMinutes: number): string {
  const safe = Math.max(1, diffMinutes);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h > 0 && m > 0) return `${h}j ${m}m`;
  if (h > 0) return `${h}j`;
  return `${m}m`;
}

function resolveCityTimings(city: string): PrayerTimingItem[] {
  const key = city.trim().toLowerCase();
  if (CITY_PRAYER_PRESETS[key]) {
    return CITY_PRAYER_PRESETS[key];
  }
  return CITY_PRAYER_PRESETS.pontianak;
}

function computeNextPrayer(
  enabled: boolean,
  timings: PrayerTimingItem[],
  nowMinutes: number
): NextPrayerInfo | null {
  if (!enabled || timings.length === 0) return null;

  for (const item of timings) {
    const targetMinutes = toMinutes(item.time);
    if (targetMinutes > nowMinutes) {
      return {
        name: item.name,
        time: item.time,
        countdownLabel: formatCountdownMinutes(targetMinutes - nowMinutes),
      };
    }
  }

  const first = timings[0];
  const diff = 24 * 60 - nowMinutes + toMinutes(first.time);
  return {
    name: first.name,
    time: first.time,
    countdownLabel: formatCountdownMinutes(diff),
  };
}

export function usePrayerSchedule(
  enabled: boolean,
  city: string,
  now: Date | null
) {
  const [previewAdzan, setPreviewAdzan] = useState<{
    name: PrayerTimeName;
    time: string;
  } | null>(null);
  const adzanTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (adzanTimerRef.current) {
        window.clearTimeout(adzanTimerRef.current);
      }
    };
  }, []);

  const cleanCity = city.trim() || 'Pontianak';
  const timings = resolveCityTimings(cleanCity);
  const nowMinutes = now ? now.getHours() * 60 + now.getMinutes() : 15 * 60;
  const currentHHMM = now
    ? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    : null;

  const nextPrayer = useMemo(
    () => computeNextPrayer(enabled, timings, nowMinutes),
    [enabled, timings, nowMinutes]
  );

  const exactMatchAdzan = useMemo(() => {
    if (!enabled || !currentHHMM) return null;
    const hit = timings.find((t) => t.time === currentHHMM);
    return hit ? { name: hit.name, time: hit.time } : null;
  }, [enabled, currentHHMM, timings]);

  const triggerAdzanPreview = useCallback(() => {
    const target = nextPrayer
      ? { name: nextPrayer.name, time: nextPrayer.time }
      : { name: 'Ashar' as const, time: '15:08' };
    setPreviewAdzan(target);
    if (adzanTimerRef.current) {
      window.clearTimeout(adzanTimerRef.current);
    }
    adzanTimerRef.current = window.setTimeout(() => {
      setPreviewAdzan(null);
    }, 3500);
  }, [nextPrayer]);

  return {
    city: cleanCity,
    timings,
    nextPrayer,
    activeAdzan: enabled ? (previewAdzan ?? exactMatchAdzan) : null,
    isLoading: false,
    error: null as string | null,
    triggerAdzanPreview,
  };
}
