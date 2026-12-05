'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { DEMO_WINDOWS_NOTIFICATIONS } from '@/data/demoContent';
import {
  type IdleSimulationTarget,
  useCursorTracking,
} from '@/hooks/useCursorTracking';
import { useLatestRelease } from '@/hooks/useLatestRelease';
import { usePrayerSchedule } from '@/hooks/usePrayerSchedule';
import { useSyncedLyrics } from '@/hooks/useSyncedLyrics';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import { useWindowsMedia } from '@/hooks/useWindowsMedia';
import type {
  EasterEggMode,
  LatestReleaseInfo,
  QuickTogglesState,
  SectionTabId,
  WindowsNotificationPayload,
} from '@/types/landlord';

interface NotchSimulatorContextValue {
  cursor: ReturnType<typeof useCursorTracking>['cursor'];
  idleSeconds: number;
  simulateIdlePhase: (target: IdleSimulationTarget) => void;
  theme: ReturnType<typeof useThemeSettings>;
  now: Date | null;
  prayerSchedule: ReturnType<typeof usePrayerSchedule>;
  media: ReturnType<typeof useWindowsMedia>;
  telemetryState: ReturnType<typeof useTelemetry>;
  lyrics: ReturnType<typeof useSyncedLyrics>;
  release: LatestReleaseInfo;
  appVersion: string;
  activeTab: SectionTabId;
  setActiveTab: React.Dispatch<React.SetStateAction<SectionTabId>>;
  isHovered: boolean;
  setIsHovered: React.Dispatch<React.SetStateAction<boolean>>;
  isPinned: boolean;
  setIsPinned: React.Dispatch<React.SetStateAction<boolean>>;
  quickToggles: QuickTogglesState;
  toggleWifiQuick: () => void;
  toggleBluetoothQuick: () => void;
  toggleFocusQuick: () => void;
  screenshotFlash: boolean;
  triggerScreenshotQuick: () => void;
  easterEgg: EasterEggMode;
  easterEggClicks: number;
  registerMascotClick: () => void;
  triggerEasterEggNow: (mode?: Exclude<EasterEggMode, 'none'>) => void;
  windowsNotifToast: WindowsNotificationPayload | null;
  setWindowsNotifToast: React.Dispatch<
    React.SetStateAction<WindowsNotificationPayload | null>
  >;
  statusToast: string | null;
  showToast: (msg: string) => void;
  openSimulatorTab: (tab: SectionTabId) => void;
  triggerWindowsNotifPreview: () => void;
}

const NotchSimulatorContext = createContext<NotchSimulatorContextValue | null>(
  null
);

export function NotchSimulatorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { cursor, idleSeconds, simulateIdlePhase } = useCursorTracking();
  const theme = useThemeSettings();
  const [now, setNow] = useState<Date | null>(null);
  const prayerSchedule = usePrayerSchedule(
    theme.settings.prayerEnabled,
    theme.settings.prayerCity,
    now
  );
  const media = useWindowsMedia();
  const telemetryState = useTelemetry();
  const lyrics = useSyncedLyrics(media.title, media.artist, media.position);
  const release = useLatestRelease();

  const [activeTab, setActiveTab] = useState<SectionTabId>('quick');
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const [quickToggles, setQuickToggles] = useState<QuickTogglesState>({
    wifi: true,
    bluetooth: true,
    focusMode: false,
  });
  const [screenshotFlash, setScreenshotFlash] = useState(false);

  // Mascot 4-click Easter Egg state (shared across standby + expanded mascot!)
  const [easterEgg, setEasterEgg] = useState<EasterEggMode>('none');
  const [easterEggClicks, setEasterEggClicks] = useState(0);
  const nextEggModeRef = useRef<Exclude<EasterEggMode, 'none'>>('shades');
  const clickWindowTimerRef = useRef<number | null>(null);
  const eggDurationTimerRef = useRef<number | null>(null);

  const [windowsNotifToast, setWindowsNotifToast] =
    useState<WindowsNotificationPayload | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const screenshotTimerRef = useRef<number | null>(null);
  const windowsNotifTimerRef = useRef<number | null>(null);
  const notifIndexRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    const updateClock = () => setNow(new Date());
    const initTimer = window.setTimeout(updateClock, 0);
    const interval = window.setInterval(updateClock, 1000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (screenshotTimerRef.current) {
        window.clearTimeout(screenshotTimerRef.current);
      }
      if (windowsNotifTimerRef.current) {
        window.clearTimeout(windowsNotifTimerRef.current);
      }
      if (clickWindowTimerRef.current) {
        window.clearTimeout(clickWindowTimerRef.current);
      }
      if (eggDurationTimerRef.current) {
        window.clearTimeout(eggDurationTimerRef.current);
      }
    };
  }, []);

  const toggleWifiQuick = useCallback(() => {
    setQuickToggles((prev) => {
      const nextWifi = !prev.wifi;
      telemetryState.setWifiConnected(nextWifi);
      showToast(
        nextWifi
          ? `Wi-Fi aktif • ${telemetryState.telemetry.networkName}`
          : 'Wi-Fi dinonaktifkan'
      );
      return { ...prev, wifi: nextWifi };
    });
  }, [telemetryState, showToast]);

  const toggleBluetoothQuick = useCallback(() => {
    setQuickToggles((prev) => {
      const nextBt = !prev.bluetooth;
      showToast(
        nextBt ? 'Bluetooth aktif • AirPods Pro' : 'Bluetooth dinonaktifkan'
      );
      return { ...prev, bluetooth: nextBt };
    });
  }, [showToast]);

  const toggleFocusQuick = useCallback(() => {
    setQuickToggles((prev) => {
      const nextFocus = !prev.focusMode;
      if (nextFocus) {
        setWindowsNotifToast(null);
      }
      showToast(
        nextFocus
          ? 'Focus Mode aktif • Notifikasi diredam'
          : 'Focus Mode dinonaktifkan'
      );
      return { ...prev, focusMode: nextFocus };
    });
  }, [showToast]);

  const triggerScreenshotQuick = useCallback(() => {
    setScreenshotFlash(true);
    showToast('Screenshot tersimpan ke Clipboard');
    if (screenshotTimerRef.current) {
      window.clearTimeout(screenshotTimerRef.current);
    }
    screenshotTimerRef.current = window.setTimeout(() => {
      setScreenshotFlash(false);
    }, 950);
  }, [showToast]);

  const triggerEasterEggNow = useCallback(
    (forcedMode?: Exclude<EasterEggMode, 'none'>) => {
      const mode = forcedMode ?? nextEggModeRef.current;
      nextEggModeRef.current =
        mode === 'shades' ? 'aurora-fire' : 'shades';

      setEasterEgg(mode);
      setEasterEggClicks(0);
      showToast(
        mode === 'shades'
          ? '😎 Easter Egg: Cool Shades Mode!'
          : '🔥 Easter Egg: Semburan Api Aurora!'
      );

      if (eggDurationTimerRef.current) {
        window.clearTimeout(eggDurationTimerRef.current);
      }
      eggDurationTimerRef.current = window.setTimeout(() => {
        setEasterEgg('none');
      }, 4800);
    },
    [showToast]
  );

  const registerMascotClick = useCallback(() => {
    if (clickWindowTimerRef.current) {
      window.clearTimeout(clickWindowTimerRef.current);
    }

    setEasterEggClicks((prev) => {
      const next = prev + 1;
      if (next >= 4) {
        window.setTimeout(() => triggerEasterEggNow(), 0);
        return 0;
      }
      clickWindowTimerRef.current = window.setTimeout(() => {
        setEasterEggClicks(0);
      }, 1800);
      return next;
    });
  }, [triggerEasterEggNow]);

  const openSimulatorTab = useCallback((tab: SectionTabId) => {
    setActiveTab(tab);
    setIsPinned(true);
    setIsHovered(true);
  }, []);

  const triggerWindowsNotifPreview = useCallback(() => {
    if (quickToggles.focusMode) {
      showToast('Notifikasi diredam karena Focus Mode aktif');
      return;
    }
    setIsPinned(false);
    setIsHovered(false);

    const payload =
      DEMO_WINDOWS_NOTIFICATIONS[
        notifIndexRef.current % DEMO_WINDOWS_NOTIFICATIONS.length
      ];
    notifIndexRef.current += 1;

    setWindowsNotifToast(payload);
    if (windowsNotifTimerRef.current) {
      window.clearTimeout(windowsNotifTimerRef.current);
    }
    windowsNotifTimerRef.current = window.setTimeout(() => {
      setWindowsNotifToast(null);
      windowsNotifTimerRef.current = null;
    }, 3400);
  }, [quickToggles.focusMode, showToast]);

  const appVersion = release.version.replace(/^v/i, '');

  return (
    <NotchSimulatorContext.Provider
      value={{
        cursor,
        idleSeconds,
        simulateIdlePhase,
        theme,
        now,
        prayerSchedule,
        media,
        telemetryState,
        lyrics,
        release,
        appVersion,
        activeTab,
        setActiveTab,
        isHovered,
        setIsHovered,
        isPinned,
        setIsPinned,
        quickToggles,
        toggleWifiQuick,
        toggleBluetoothQuick,
        toggleFocusQuick,
        screenshotFlash,
        triggerScreenshotQuick,
        easterEgg,
        easterEggClicks,
        registerMascotClick,
        triggerEasterEggNow,
        windowsNotifToast,
        setWindowsNotifToast,
        statusToast,
        showToast,
        openSimulatorTab,
        triggerWindowsNotifPreview,
      }}
    >
      {children}
    </NotchSimulatorContext.Provider>
  );
}

export function useNotchSimulator() {
  const ctx = useContext(NotchSimulatorContext);
  if (!ctx) {
    throw new Error(
      'useNotchSimulator must be used inside NotchSimulatorProvider'
    );
  }
  return ctx;
}
