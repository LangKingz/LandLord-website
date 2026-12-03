'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useSystemVolume() {
  const [level, setLevel] = useState(64);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeHud, setShowVolumeHud] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  const triggerHudTimeout = useCallback(() => {
    setShowVolumeHud(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setShowVolumeHud(false);
    }, 1700);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  const setWindowsVolume = useCallback((nextVal: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setLevel(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const adjustVolumeBy = useCallback(
    (delta: number) => {
      setLevel((prev) => {
        const next = Math.max(0, Math.min(100, Math.round(prev + delta)));
        if (next > 0) setIsMuted(false);
        return next;
      });
      triggerHudTimeout();
    },
    [triggerHudTimeout]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
    triggerHudTimeout();
  }, [triggerHudTimeout]);

  const previewVolumeHud = useCallback(() => {
    triggerHudTimeout();
  }, [triggerHudTimeout]);

  return {
    level,
    isMuted,
    showVolumeHud,
    setWindowsVolume,
    adjustVolumeBy,
    toggleMute,
    previewVolumeHud,
  };
}
