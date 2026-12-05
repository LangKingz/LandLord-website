'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TelemetryData, WifiConnectedToast } from '@/types/landlord';

const INITIAL_TELEMETRY: TelemetryData = {
  batteryPercent: 88,
  isCharging: false,
  networkName: 'Studio_5G',
  wifiConnected: true,
  pingMs: 14,
};

export function useTelemetry() {
  const [telemetry, setTelemetry] = useState<TelemetryData>(INITIAL_TELEMETRY);
  const [chargingFlash, setChargingFlash] = useState(false);
  const [wifiConnectedToast, setWifiConnectedToast] =
    useState<WifiConnectedToast | null>(null);

  const flashTimerRef = useRef<number | null>(null);
  const wifiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTelemetry((prev) => {
        const delta = Math.round((Math.random() - 0.5) * 4);
        const nextPing = Math.max(9, Math.min(34, prev.pingMs + delta));
        const nextBattery = prev.isCharging
          ? Math.min(100, prev.batteryPercent + (Math.random() > 0.7 ? 1 : 0))
          : Math.max(18, prev.batteryPercent - (Math.random() > 0.9 ? 1 : 0));
        return {
          ...prev,
          pingMs: nextPing,
          batteryPercent: nextBattery,
        };
      });
    }, 3000);

    return () => {
      window.clearInterval(interval);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      if (wifiTimerRef.current) window.clearTimeout(wifiTimerRef.current);
    };
  }, []);

  const toggleCharging = useCallback(() => {
    setTelemetry((prev) => {
      const nextCharging = !prev.isCharging;
      if (nextCharging) {
        setChargingFlash(true);
        if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = window.setTimeout(() => {
          setChargingFlash(false);
        }, 2600);
      } else {
        setChargingFlash(false);
      }
      return {
        ...prev,
        isCharging: nextCharging,
      };
    });
  }, []);

  const setWifiConnected = useCallback((connected: boolean) => {
    setTelemetry((prev) => ({
      ...prev,
      wifiConnected: connected,
      pingMs: connected ? 14 : 0,
    }));
  }, []);

  const triggerWifiReconnect = useCallback((ssid = 'Studio_5G') => {
    setTelemetry((prev) => ({
      ...prev,
      wifiConnected: true,
      networkName: ssid,
      pingMs: 12,
    }));
    setWifiConnectedToast({ ssid });
    if (wifiTimerRef.current) window.clearTimeout(wifiTimerRef.current);
    wifiTimerRef.current = window.setTimeout(() => {
      setWifiConnectedToast(null);
    }, 3000);
  }, []);

  return {
    telemetry,
    chargingFlash,
    wifiConnectedToast,
    toggleCharging,
    setWifiConnected,
    triggerWifiReconnect,
  };
}
