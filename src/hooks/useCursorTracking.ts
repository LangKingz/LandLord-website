'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CursorTrackingPayload } from '@/types/landlord';

export type IdleSimulationTarget = 'active' | 'relaxed' | 'drowsy' | 'sleep';

export function useCursorTracking() {
  const [cursor, setCursor] = useState<CursorTrackingPayload | null>(null);
  const [idleSeconds, setIdleSeconds] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursor({
        windowX: 0,
        windowY: 0,
        cursorX: e.clientX,
        cursorY: e.clientY,
      });
      setIdleSeconds(0);
    };

    const resetIdle = () => {
      setIdleSeconds(0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', resetIdle, { passive: true });
    window.addEventListener('keydown', resetIdle, { passive: true });
    window.addEventListener('wheel', resetIdle, { passive: true });
    window.addEventListener('touchstart', resetIdle, { passive: true });

    const interval = window.setInterval(() => {
      setIdleSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
      window.removeEventListener('wheel', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
      window.clearInterval(interval);
    };
  }, []);

  const simulateIdlePhase = useCallback((target: IdleSimulationTarget) => {
    if (target === 'active') setIdleSeconds(0);
    else if (target === 'relaxed') setIdleSeconds(12);
    else if (target === 'drowsy') setIdleSeconds(34);
    else setIdleSeconds(65);
  }, []);

  return {
    cursor,
    idleSeconds,
    simulateIdlePhase,
  };
}
