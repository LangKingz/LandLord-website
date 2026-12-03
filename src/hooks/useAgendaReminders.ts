'use client';

import { useCallback, useMemo, useState } from 'react';
import { INITIAL_AGENDA_ITEMS } from '@/data/demoContent';
import type { AgendaItem, NextAgendaInfo } from '@/types/landlord';

function parseHHMM(time: string): number {
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 24 * 60;
  return h * 60 + m;
}

function formatCountdown(diffMinutes: number): string {
  const safe = Math.max(1, diffMinutes);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h > 0 && m > 0) return `${h}j ${m}m`;
  if (h > 0) return `${h}j`;
  return `${m}m`;
}

export function useAgendaReminders(now: Date | null) {
  const [items, setItems] = useState<AgendaItem[]>(INITIAL_AGENDA_ITEMS);

  const addAgenda = useCallback((title: string, time = '17:00') => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      {
        id: `ag-${Date.now()}`,
        title: trimmed,
        time: time || '17:00',
        completed: false,
      },
    ]);
  }, []);

  const toggleAgenda = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }, []);

  const deleteAgenda = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const nextAgenda: NextAgendaInfo | null = useMemo(() => {
    const pending = items
      .filter((item) => !item.completed)
      .sort((a, b) => parseHHMM(a.time) - parseHHMM(b.time));

    if (pending.length === 0) return null;

    const nowMinutes = now ? now.getHours() * 60 + now.getMinutes() : 14 * 60;
    const upcoming = pending.find((item) => parseHHMM(item.time) >= nowMinutes);
    const chosen = upcoming ?? pending[0];
    const diff = parseHHMM(chosen.time) - nowMinutes;

    return {
      title: chosen.title,
      countdownLabel: diff >= 0 ? formatCountdown(diff) : chosen.time,
    };
  }, [items, now]);

  return {
    items,
    nextAgenda,
    addAgenda,
    toggleAgenda,
    deleteAgenda,
  };
}
