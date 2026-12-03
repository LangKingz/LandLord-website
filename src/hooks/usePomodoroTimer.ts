'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PomodoroMode } from '@/types/landlord';

const MODE_SECONDS: Record<Exclude<PomodoroMode, 'custom'>, number> = {
  focus: 25 * 60,
  deep: 50 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
};

export function usePomodoroTimer() {
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [customMinutes, setCustomMinutes] = useState(15);
  const [totalSeconds, setTotalSeconds] = useState(MODE_SECONDS.focus);
  const [secondsLeft, setSecondsLeft] = useState(MODE_SECONDS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  const selectPreset = useCallback(
    (nextMode: PomodoroMode, customMins?: number) => {
      setIsRunning(false);
      setIsCompleted(false);
      setMode(nextMode);

      if (nextMode === 'custom') {
        const mins = Math.max(1, Math.min(120, customMins ?? customMinutes));
        setCustomMinutes(mins);
        const secs = mins * 60;
        setTotalSeconds(secs);
        setSecondsLeft(secs);
      } else {
        const secs = MODE_SECONDS[nextMode];
        setTotalSeconds(secs);
        setSecondsLeft(secs);
      }
    },
    [customMinutes]
  );

  const startTimer = useCallback(() => {
    setIsCompleted(false);
    setSecondsLeft((prev) => (prev <= 0 ? totalSeconds : prev));
    setIsRunning(true);
  }, [totalSeconds]);

  const toggleRunning = useCallback(() => {
    setIsCompleted(false);
    setIsRunning((prev) => {
      if (!prev && secondsLeft <= 0) {
        setSecondsLeft(totalSeconds);
      }
      return !prev;
    });
  }, [secondsLeft, totalSeconds]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setIsCompleted(false);
    setSecondsLeft(totalSeconds);
  }, [totalSeconds]);

  return {
    mode,
    customMinutes,
    totalSeconds,
    secondsLeft,
    isRunning,
    isCompleted,
    selectPreset,
    startTimer,
    toggleRunning,
    resetTimer,
  };
}
