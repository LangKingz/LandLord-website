'use client';

import { useEffect, useState } from 'react';
import type { SystemStatsData } from '@/types/landlord';

const INITIAL_CPU_HISTORY = [
  16, 18, 17, 21, 24, 22, 19, 20, 23, 27, 25, 22, 21, 24, 26, 23, 19, 18, 22,
  25, 24, 20, 19, 21, 23, 22, 20, 18, 21, 22,
];

const INITIAL_RAM_HISTORY = [
  46, 46, 47, 47, 48, 48, 47, 47, 48, 49, 49, 48, 48, 49, 49, 48, 48, 47, 48,
  48, 49, 49, 48, 48, 49, 49, 48, 48, 49, 49,
];

const INITIAL_STATS: SystemStatsData = {
  cpuUsage: 22,
  ramUsage: 49,
  ramUsedGb: 7.8,
  ramTotalGb: 16.0,
  cpuTemp: 52,
  netDownMbps: 14.2,
  netUpMbps: 3.1,
};

export function useSystemStats() {
  const [stats, setStats] = useState<SystemStatsData>(INITIAL_STATS);
  const [cpuHistory, setCpuHistory] = useState<number[]>(INITIAL_CPU_HISTORY);
  const [ramHistory, setRamHistory] = useState<number[]>(INITIAL_RAM_HISTORY);

  useEffect(() => {
    let tick = 0;

    const timer = window.setInterval(() => {
      tick += 1;

      setCpuHistory((prevCpu) => {
        const last = prevCpu[prevCpu.length - 1] ?? 22;
        const wave = Math.sin(tick * 0.45) * 4.5;
        const jitter = (Math.random() - 0.48) * 6;
        const nextCpu = Math.round(Math.max(6, Math.min(82, last * 0.65 + (22 + wave + jitter) * 0.35)));
        const nextSeries = [...prevCpu.slice(1), nextCpu];

        setRamHistory((prevRam) => {
          const lastRam = prevRam[prevRam.length - 1] ?? 49;
          const ramJitter = (Math.random() - 0.5) * 1.8;
          const nextRam = Math.round(
            Math.max(38, Math.min(72, lastRam + ramJitter))
          );

          const usedGb = Number(((nextRam / 100) * 16).toFixed(1));
          const temp = Math.round(45 + nextCpu * 0.32);
          const down = Number(
            Math.max(0.4, 12 + Math.sin(tick * 0.3) * 6 + Math.random() * 4).toFixed(1)
          );
          const up = Number(
            Math.max(0.2, 2.5 + Math.cos(tick * 0.4) * 1.4 + Math.random() * 1.2).toFixed(1)
          );

          setStats({
            cpuUsage: nextCpu,
            ramUsage: nextRam,
            ramUsedGb: usedGb,
            ramTotalGb: 16.0,
            cpuTemp: temp,
            netDownMbps: down,
            netUpMbps: up,
          });

          return [...prevRam.slice(1), nextRam];
        });

        return nextSeries;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return {
    stats,
    cpuHistory,
    ramHistory,
    windowSeconds: 30,
  };
}
