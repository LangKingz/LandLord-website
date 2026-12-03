'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  DEMO_WINDOWS_NOTIFICATIONS,
  LANDLORD_VERSION,
} from '@/data/demoContent';
import { useAgendaReminders } from '@/hooks/useAgendaReminders';
import {
  type IdleSimulationTarget,
  useCursorTracking,
} from '@/hooks/useCursorTracking';
import { usePomodoroTimer } from '@/hooks/usePomodoroTimer';
import { usePrayerSchedule } from '@/hooks/usePrayerSchedule';
import { useSyncedLyrics } from '@/hooks/useSyncedLyrics';
import { useSystemStats } from '@/hooks/useSystemStats';
import { useSystemVolume } from '@/hooks/useSystemVolume';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import { useWindowContext } from '@/hooks/useWindowContext';
import { useWindowsMedia } from '@/hooks/useWindowsMedia';
import type {
  AppUpdateInfo,
  SectionTabId,
  TodoItem,
  WindowsNotificationPayload,
} from '@/types/landlord';

function readFirstPendingTodo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('landlord_todos_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const firstPending = parsed.find(
      (t): t is TodoItem =>
        Boolean(t) &&
        typeof t.text === 'string' &&
        !t.done &&
        t.text.trim().length > 0
    );
    return firstPending ? firstPending.text.trim() : null;
  } catch {
    return null;
  }
}

interface NotchSimulatorContextValue {
  cursor: ReturnType<typeof useCursorTracking>['cursor'];
  idleSeconds: number;
  simulateIdlePhase: (target: IdleSimulationTarget) => void;
  theme: ReturnType<typeof useThemeSettings>;
  now: Date | null;
  agenda: ReturnType<typeof useAgendaReminders>;
  prayerSchedule: ReturnType<typeof usePrayerSchedule>;
  pomodoro: ReturnType<typeof usePomodoroTimer>;
  media: ReturnType<typeof useWindowsMedia>;
  sysVolume: ReturnType<typeof useSystemVolume>;
  sysStats: ReturnType<typeof useSystemStats>;
  telemetryState: ReturnType<typeof useTelemetry>;
  windowContext: ReturnType<typeof useWindowContext>;
  lyrics: ReturnType<typeof useSyncedLyrics>;
  activeTab: SectionTabId;
  setActiveTab: React.Dispatch<React.SetStateAction<SectionTabId>>;
  showLyrics: boolean;
  setShowLyrics: React.Dispatch<React.SetStateAction<boolean>>;
  isHovered: boolean;
  setIsHovered: React.Dispatch<React.SetStateAction<boolean>>;
  isPinned: boolean;
  setIsPinned: React.Dispatch<React.SetStateAction<boolean>>;
  isFocusMode: boolean;
  setIsFocusMode: React.Dispatch<React.SetStateAction<boolean>>;
  isSettingsOpen: boolean;
  setIsSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isTrayHidden: boolean;
  setIsTrayHidden: React.Dispatch<React.SetStateAction<boolean>>;
  topPendingTodo: string | null;
  windowsNotifToast: WindowsNotificationPayload | null;
  setWindowsNotifToast: React.Dispatch<
    React.SetStateAction<WindowsNotificationPayload | null>
  >;
  appVersion: string;
  updateInfo: AppUpdateInfo | null;
  isCheckingUpdate: boolean;
  statusToast: string | null;
  showToast: (msg: string) => void;
  handleCheckForUpdates: () => Promise<void>;
  handleOpenDownloadPage: (url: string) => void;
  handleResetPosition: () => void;
  handleQuitApp: () => void;
  handleRestoreFromTray: () => void;
  openSimulatorTab: (tab: SectionTabId) => void;
  toggleSettingsSimulator: () => void;
  toggleStealthSimulator: () => void;
  toggleFocusSimulator: () => void;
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
  const agenda = useAgendaReminders(now);
  const prayerSchedule = usePrayerSchedule(
    theme.settings.prayerEnabled,
    theme.settings.prayerCity,
    now
  );
  const pomodoro = usePomodoroTimer();
  const media = useWindowsMedia();
  const sysVolume = useSystemVolume();
  const sysStats = useSystemStats();
  const telemetryState = useTelemetry();
  const windowContext = useWindowContext();
  const lyrics = useSyncedLyrics(media.title, media.artist, media.position);

  const [activeTab, setActiveTab] = useState<SectionTabId>('media');
  const [showLyrics, setShowLyrics] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTrayHidden, setIsTrayHidden] = useState(false);
  const [topPendingTodo, setTopPendingTodo] = useState<string | null>(null);
  const [windowsNotifToast, setWindowsNotifToast] =
    useState<WindowsNotificationPayload | null>(null);
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const windowsNotifTimerRef = useRef<number | null>(null);
  const notifIndexRef = useRef(0);
  const hasAutoCheckedRef = useRef(false);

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
    const initTimer = window.setTimeout(() => {
      updateClock();
      setTopPendingTodo(readFirstPendingTodo());
    }, 0);
    const interval = window.setInterval(updateClock, 1000);

    const syncTodo = () => setTopPendingTodo(readFirstPendingTodo());
    window.addEventListener('landlord-todos-updated', syncTodo);
    window.addEventListener('storage', syncTodo);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
      window.removeEventListener('landlord-todos-updated', syncTodo);
      window.removeEventListener('storage', syncTodo);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (windowsNotifTimerRef.current) {
        window.clearTimeout(windowsNotifTimerRef.current);
      }
    };
  }, []);

  const handleCheckForUpdates = useCallback(async () => {
    if (isCheckingUpdate) return;
    setIsCheckingUpdate(true);
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    setUpdateInfo({
      status: 'up-to-date',
      latestVersion: LANDLORD_VERSION,
      message: `Landlord v${LANDLORD_VERSION} sudah versi terbaru`,
    });
    setIsCheckingUpdate(false);
  }, [isCheckingUpdate]);

  useEffect(() => {
    if (!theme.settings.autoCheckUpdates || hasAutoCheckedRef.current) return;
    hasAutoCheckedRef.current = true;
    const t = window.setTimeout(() => {
      setUpdateInfo({
        status: 'up-to-date',
        latestVersion: LANDLORD_VERSION,
        message: `Landlord v${LANDLORD_VERSION} sudah versi terbaru`,
      });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [theme.settings.autoCheckUpdates]);

  const handleOpenDownloadPage = useCallback((url: string) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (url.startsWith('#')) {
      document.getElementById(url.slice(1))?.scrollIntoView({
        behavior: 'smooth',
      });
      return;
    }
    document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleResetPosition = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Posisi notch dipusatkan di tepi atas');
  }, [showToast]);

  const handleQuitApp = useCallback(() => {
    setIsSettingsOpen(false);
    setIsPinned(false);
    setIsHovered(false);
    setIsTrayHidden(true);
    showToast('Landlord diminimalkan ke tray simulasi');
  }, [showToast]);

  const handleRestoreFromTray = useCallback(() => {
    setIsTrayHidden(false);
    showToast('Landlord dipulihkan di tepi atas layar');
  }, [showToast]);

  const openSimulatorTab = useCallback(
    (tab: SectionTabId) => {
      setIsTrayHidden(false);
      setIsFocusMode(false);
      theme.setAutoHideOnBrowse(false);
      setActiveTab(tab);
      setIsPinned(true);
      setIsHovered(true);
    },
    [theme]
  );

  const toggleSettingsSimulator = useCallback(() => {
    setIsTrayHidden(false);
    setIsFocusMode(false);
    theme.setAutoHideOnBrowse(false);
    setIsSettingsOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsPinned(true);
        setIsHovered(true);
      }
      return next;
    });
  }, [theme]);

  const toggleStealthSimulator = useCallback(() => {
    setIsTrayHidden(false);
    setIsPinned(false);
    setIsSettingsOpen(false);
    setIsHovered(false);
    setIsFocusMode(false);
    const nextVal = !theme.settings.autoHideOnBrowse;
    theme.setAutoHideOnBrowse(nextVal);
    windowContext.setShouldAutoHide(true);
    showToast(
      nextVal
        ? 'Stealth Peek aktif (hover garis tipis di atas untuk membuka)'
        : 'Stealth Peek dimatikan'
    );
  }, [theme, windowContext, showToast]);

  const toggleFocusSimulator = useCallback(() => {
    setIsTrayHidden(false);
    setIsFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setIsPinned(false);
        setIsSettingsOpen(false);
        setIsHovered(false);
        setWindowsNotifToast(null);
        theme.setAutoHideOnBrowse(false);
      }
      return next;
    });
  }, [theme]);

  const triggerWindowsNotifPreview = useCallback(() => {
    setIsTrayHidden(false);
    setIsPinned(false);
    setIsHovered(false);
    setIsSettingsOpen(false);
    setIsFocusMode(false);
    theme.setWindowsNotificationsEnabled(true);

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
    }, 3500);
  }, [theme]);

  return (
    <NotchSimulatorContext.Provider
      value={{
        cursor,
        idleSeconds,
        simulateIdlePhase,
        theme,
        now,
        agenda,
        prayerSchedule,
        pomodoro,
        media,
        sysVolume,
        sysStats,
        telemetryState,
        windowContext,
        lyrics,
        activeTab,
        setActiveTab,
        showLyrics,
        setShowLyrics,
        isHovered,
        setIsHovered,
        isPinned,
        setIsPinned,
        isFocusMode,
        setIsFocusMode,
        isSettingsOpen,
        setIsSettingsOpen,
        isTrayHidden,
        setIsTrayHidden,
        topPendingTodo,
        windowsNotifToast,
        setWindowsNotifToast,
        appVersion: LANDLORD_VERSION,
        updateInfo,
        isCheckingUpdate,
        statusToast,
        showToast,
        handleCheckForUpdates,
        handleOpenDownloadPage,
        handleResetPosition,
        handleQuitApp,
        handleRestoreFromTray,
        openSimulatorTab,
        toggleSettingsSimulator,
        toggleStealthSimulator,
        toggleFocusSimulator,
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
