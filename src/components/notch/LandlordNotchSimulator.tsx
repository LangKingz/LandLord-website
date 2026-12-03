'use client';

import React, {
  CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarDays,
  Cpu,
  Moon,
  Music,
  Pin,
  Pipette,
  Settings,
  Timer,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';
import type { HitRect, SatelliteId, SectionTabId } from '@/types/landlord';
import { CalendarSection } from './CalendarSection';
import { FocusSection } from './FocusSection';
import { LandlordAvatar } from './LandlordAvatar';
import { MediaSection } from './MediaSection';
import { SatellitePill } from './SatellitePills';
import { SettingsPanel } from './SettingsPanel';
import { SystemSection } from './SystemSection';

interface BrowserEyeDropper {
  open: () => Promise<{ sRGBHex: string }>;
}

declare global {
  interface Window {
    EyeDropper?: new () => BrowserEyeDropper;
  }
}

const SECTION_TABS: Array<{
  id: SectionTabId;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'media', label: 'Media', Icon: Music },
  { id: 'calendar', label: 'Kalender', Icon: CalendarDays },
  { id: 'focus', label: 'Pomodoro', Icon: Timer },
  { id: 'system', label: 'System', Icon: Cpu },
];

const STANDBY_EQ_BARS = [
  { heights: ['28%', '92%', '44%', '80%', '28%'], duration: 0.76, delay: 0 },
  { heights: ['36%', '66%', '100%', '48%', '36%'], duration: 0.9, delay: 0.12 },
  { heights: ['24%', '86%', '38%', '95%', '24%'], duration: 0.68, delay: 0.06 },
  { heights: ['38%', '100%', '50%', '72%', '38%'], duration: 0.84, delay: 0.16 },
];

const CAPSULE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

const RIM_MASK_STYLE: CSSProperties = {
  maskImage: 'linear-gradient(#fff 0 0), linear-gradient(#fff 0 0)',
  maskOrigin: 'content-box, border-box',
  maskClip: 'content-box, border-box',
  maskComposite: 'exclude',
  WebkitMaskImage: 'linear-gradient(#fff 0 0), linear-gradient(#fff 0 0)',
  WebkitMaskOrigin: 'content-box, border-box',
  WebkitMaskClip: 'content-box, border-box',
  WebkitMaskComposite: 'xor',
};

function formatDigitalClock(date: Date | null): string {
  if (!date) return '--:--';
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatMiniTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function toHitRect(el: HTMLElement | null): HitRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return {
    left: Math.round(r.left),
    top: Math.round(r.top),
    right: Math.round(r.right),
    bottom: Math.round(r.bottom),
  };
}

function sameRect(a: HitRect | null, b: HitRect | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.left === b.left &&
    a.top === b.top &&
    a.right === b.right &&
    a.bottom === b.bottom
  );
}

export function LandlordNotchSimulator() {
  const {
    cursor,
    idleSeconds,
    theme: {
      settings,
      computed,
      selectPreset,
      setLayoutMode,
      setBackgroundColor,
      setAccentColor,
      setGlassOpacity,
      setGlowMode,
      setDualToneGlow,
      setStandbyWidth,
      setMaxSatellites,
      setSatelliteEnabled,
      setPrayerEnabled,
      setPrayerCity,
      setWindowsNotificationsEnabled,
      setShowMiniLyricsInIdle,
      setDefaultFocusMode,
      setAutoHideOnBrowse,
      setAutoCheckUpdates,
      resetTheme,
    },
    now,
    agenda,
    prayerSchedule,
    pomodoro,
    media,
    sysVolume,
    sysStats,
    telemetryState: { telemetry, chargingFlash, wifiConnectedToast },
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
    topPendingTodo,
    windowsNotifToast,
    setWindowsNotifToast,
    appVersion,
    updateInfo,
    isCheckingUpdate,
    statusToast,
    handleCheckForUpdates,
    handleOpenDownloadPage,
    handleResetPosition,
    handleQuitApp,
    handleRestoreFromTray,
  } = useNotchSimulator();

  const [copiedToast, setCopiedToast] = useState<{
    text: string;
    swatch: string;
  } | null>(null);
  const copiedToastTimerRef = useRef<number | null>(null);

  const capsuleRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const satelliteElsRef = useRef<Partial<Record<SatelliteId, HTMLElement | null>>>({});
  const hoverLeaveTimerRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const isColorPickerOpenRef = useRef(false);
  const isPinnedRef = useRef(isPinned);
  const lastSentRef = useRef<{
    capsule: HitRect | null;
    satellites: HitRect[];
    settings: HitRect | null;
    isDragging: boolean;
  }>({ capsule: null, satellites: [], settings: null, isDragging: false });

  useEffect(() => {
    isPinnedRef.current = isPinned;
  }, [isPinned]);

  useEffect(() => {
    return () => {
      if (copiedToastTimerRef.current !== null) {
        window.clearTimeout(copiedToastTimerRef.current);
      }
      if (hoverLeaveTimerRef.current !== null) {
        window.clearTimeout(hoverLeaveTimerRef.current);
      }
    };
  }, []);

  // Automatically dismiss Windows notification banner if Focus Mode turns ON or toggle turns OFF
  useEffect(() => {
    if (isFocusMode || !settings.windowsNotificationsEnabled) {
      const clearTimer = window.setTimeout(() => {
        setWindowsNotifToast(null);
      }, 0);
      return () => window.clearTimeout(clearTimer);
    }
  }, [isFocusMode, settings.windowsNotificationsEnabled, setWindowsNotifToast]);

  const isExpanded = isHovered || isPinned || isSettingsOpen;
  const isFloating = computed.isFloating;
  const effectiveMuted = sysVolume.isMuted || sysVolume.level === 0;
  const clockLabel = formatDigitalClock(now);

  const reminderPillText = pomodoro.isRunning
    ? formatMiniTimer(pomodoro.secondsLeft)
    : settings.prayerEnabled && prayerSchedule.nextPrayer
      ? `${prayerSchedule.nextPrayer.name} · ${prayerSchedule.nextPrayer.countdownLabel}`
      : agenda.nextAgenda
        ? `${agenda.nextAgenda.title} · ${agenda.nextAgenda.countdownLabel}`
        : topPendingTodo ?? '';

  const candidateSatellites: SatelliteId[] = [];
  if (settings.satellites.audio && media.status === 'Playing') {
    candidateSatellites.push('audio');
  }
  if (settings.satellites.battery) {
    candidateSatellites.push('battery');
  }
  if (settings.satellites.wifi) {
    candidateSatellites.push('wifi');
  }
  if (settings.satellites.reminder && reminderPillText) {
    candidateSatellites.push('reminder');
  }

  const visibleSatellites = candidateSatellites.slice(0, settings.maxSatellites);
  const visibleSatellitesKey = visibleSatellites.join(',');
  const wifiHandledByPill =
    visibleSatellites.includes('wifi') &&
    !(settings.autoHideOnBrowse && windowContext.shouldAutoHide) &&
    !isFocusMode;

  const activeCapsuleToast = copiedToast
    ? {
        text: copiedToast.text,
        subText: '',
        swatch: copiedToast.swatch,
        kind: 'color' as const,
      }
    : windowsNotifToast
      ? {
          text: windowsNotifToast.title || windowsNotifToast.appName,
          subText: windowsNotifToast.body
            ? `${windowsNotifToast.appName} • ${windowsNotifToast.body}`
            : windowsNotifToast.appName,
          swatch: undefined,
          kind: 'notif' as const,
        }
      : wifiConnectedToast && !wifiHandledByPill
        ? {
            text: `Terhubung • ${wifiConnectedToast.ssid}`,
            subText: '',
            swatch: undefined,
            kind: 'wifi' as const,
          }
        : prayerSchedule.activeAdzan
          ? {
              text: `Waktu ${prayerSchedule.activeAdzan.name} · ${prayerSchedule.activeAdzan.time}`,
              subText: '',
              swatch: undefined,
              kind: 'adzan' as const,
            }
          : null;

  const isToastOverlayVisible = !isExpanded && Boolean(activeCapsuleToast);
  const isVolumeHudVisible =
    !isExpanded &&
    !isToastOverlayVisible &&
    sysVolume.showVolumeHud &&
    (!isFocusMode || isHovered);
  const isStealthPeek =
    !isExpanded &&
    !isToastOverlayVisible &&
    !isVolumeHudVisible &&
    settings.autoHideOnBrowse &&
    windowContext.shouldAutoHide;
  const isSlimFocus =
    !isExpanded &&
    !isToastOverlayVisible &&
    !isVolumeHudVisible &&
    !isStealthPeek &&
    isFocusMode;

  const isStandbyPlaying =
    !isExpanded &&
    !isToastOverlayVisible &&
    !isVolumeHudVisible &&
    !isStealthPeek &&
    !isSlimFocus &&
    media.status === 'Playing';

  const showStandbyLyricsStrip =
    isStandbyPlaying && settings.showMiniLyricsInIdle;

  const hasStandbyLyric =
    showStandbyLyricsStrip &&
    lyrics.mode === 'synced' &&
    Boolean(lyrics.activeLyricText);

  const standbyMarqueeLabel = media.artist
    ? `${media.title}  —  ${media.artist}`
    : media.title || 'Playing';
  const showSatellites =
    !isExpanded &&
    !isToastOverlayVisible &&
    !isVolumeHudVisible &&
    !isStealthPeek &&
    !isSlimFocus &&
    visibleSatellites.length > 0;

  const leftSatellites = showSatellites
    ? visibleSatellites.filter((_, idx) => idx % 2 === 1)
    : [];
  const rightSatellites = showSatellites
    ? visibleSatellites.filter((_, idx) => idx % 2 === 0)
    : [];
  const hasAudioSatellite =
    showSatellites && visibleSatellites.includes('audio');

  const registerSatelliteRef = useCallback(
    (id: SatelliteId, el: HTMLElement | null) => {
      satelliteElsRef.current[id] = el;
    },
    []
  );

  // Track settled bounding boxes of capsule + active satellite pills + SettingsPanel
  const syncHitRects = useCallback(() => {
    const capsule = toHitRect(capsuleRef.current);
    const satellites: HitRect[] = showSatellites
      ? visibleSatellites
          .map((id) => toHitRect(satelliteElsRef.current[id] ?? null))
          .filter((r): r is HitRect => r !== null)
      : [];
    const settingsRect = isSettingsOpen ? toHitRect(settingsRef.current) : null;
    const isDragging = isDraggingRef.current;

    const prev = lastSentRef.current;
    const sameSatellites =
      prev.satellites.length === satellites.length &&
      prev.satellites.every((r, idx) => sameRect(r, satellites[idx] ?? null));

    if (
      sameRect(prev.capsule, capsule) &&
      sameSatellites &&
      sameRect(prev.settings, settingsRect) &&
      prev.isDragging === isDragging
    ) {
      return;
    }

    lastSentRef.current = {
      capsule,
      satellites,
      settings: settingsRect,
      isDragging,
    };
  }, [isSettingsOpen, showSatellites, visibleSatellites]);

  // Hysteresis-protected pointer hover for smooth open/close transitions
  const handlePointerEnterIsland = useCallback(() => {
    if (hoverLeaveTimerRef.current) {
      window.clearTimeout(hoverLeaveTimerRef.current);
      hoverLeaveTimerRef.current = null;
    }
    setIsHovered(true);
  }, [setIsHovered]);

  const handlePointerLeaveIsland = useCallback(() => {
    if (hoverLeaveTimerRef.current) {
      window.clearTimeout(hoverLeaveTimerRef.current);
    }
    hoverLeaveTimerRef.current = window.setTimeout(() => {
      if (isDraggingRef.current || isColorPickerOpenRef.current) {
        return;
      }
      setIsHovered(false);
      if (!isPinnedRef.current) {
        setIsSettingsOpen(false);
      }
    }, 160);
  }, [setIsHovered, setIsSettingsOpen]);

  // Sync hit rects cleanly after layout changes or ResizeObserver ticks
  useEffect(() => {
    let rafOrTimer = window.setTimeout(syncHitRects, 30);

    const observer = new ResizeObserver(() => {
      window.clearTimeout(rafOrTimer);
      rafOrTimer = window.setTimeout(syncHitRects, 45);
    });

    if (capsuleRef.current) observer.observe(capsuleRef.current);
    for (const id of visibleSatellites) {
      const satEl = satelliteElsRef.current[id];
      if (satEl) observer.observe(satEl);
    }
    if (isSettingsOpen && settingsRef.current) {
      observer.observe(settingsRef.current);
    }

    return () => {
      window.clearTimeout(rafOrTimer);
      observer.disconnect();
    };
  }, [
    syncHitRects,
    isExpanded,
    isToastOverlayVisible,
    isVolumeHudVisible,
    isStealthPeek,
    isSettingsOpen,
    isFocusMode,
    isPinned,
    activeTab,
    showLyrics,
    isStandbyPlaying,
    showSatellites,
    visibleSatellites,
    visibleSatellitesKey,
    telemetry.batteryPercent,
    telemetry.pingMs,
    telemetry.networkName,
    wifiConnectedToast,
    windowsNotifToast,
    settings.layoutMode,
    settings.preset,
    settings.standbyWidth,
    settings.glowMode,
    settings.dualToneGlow,
    settings.prayerEnabled,
  ]);

  // Track pointer dragging & release color picker flag safely on window focus
  const handleBeginPointerDrag = useCallback(() => {
    isDraggingRef.current = true;
    syncHitRects();
  }, [syncHitRects]);

  useEffect(() => {
    const endDrag = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      syncHitRects();
    };

    const handleWindowFocus = () => {
      if (!isColorPickerOpenRef.current) return;
      window.setTimeout(() => {
        isColorPickerOpenRef.current = false;
      }, 250);
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', endDrag);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('blur', endDrag);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [syncHitRects]);

  // Screen Eyedropper handler -> pick HEX color, copy to clipboard, and show short toast
  const handlePickScreenColor = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!window.EyeDropper) {
        setCopiedToast({ text: 'Eyedropper unsupported', swatch: '#EF4444' });
        if (copiedToastTimerRef.current !== null) {
          window.clearTimeout(copiedToastTimerRef.current);
        }
        copiedToastTimerRef.current = window.setTimeout(() => {
          setCopiedToast(null);
        }, 2500);
        return;
      }

      isColorPickerOpenRef.current = true;
      isDraggingRef.current = true;
      syncHitRects();

      try {
        window.focus();
        const dropper = new window.EyeDropper();
        const result = await dropper.open();
        const hex = result.sRGBHex.toUpperCase();

        await navigator.clipboard?.writeText(hex);

        setCopiedToast({ text: `Copied ${hex}`, swatch: hex });
        if (copiedToastTimerRef.current !== null) {
          window.clearTimeout(copiedToastTimerRef.current);
        }
        copiedToastTimerRef.current = window.setTimeout(() => {
          setCopiedToast(null);
          copiedToastTimerRef.current = null;
        }, 2800);
      } catch {
        // User pressed Esc or aborted screen color picking
      } finally {
        isDraggingRef.current = false;
        isColorPickerOpenRef.current = false;
        syncHitRects();
      }
    },
    [syncHitRects]
  );

  const handleTogglePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPinned((prev) => {
      const next = !prev;
      if (next && isFocusMode) {
        setIsFocusMode(false);
      }
      return next;
    });
  };

  const handleToggleFocusMode = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setIsPinned(false);
        setIsSettingsOpen(false);
        setIsHovered(false);
      }
      return next;
    });
  };

  const handleStartPomodoroInFocus = useCallback(() => {
    pomodoro.startTimer();
    setIsPinned(false);
    setIsSettingsOpen(false);
    setIsHovered(false);
    setIsFocusMode(true);
  }, [pomodoro, setIsFocusMode, setIsHovered, setIsPinned, setIsSettingsOpen]);

  const handleToggleSettings = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSettingsOpen((prev) => !prev);
  };

  const handleColorPickerActiveChange = useCallback((active: boolean) => {
    isColorPickerOpenRef.current = active;
  }, []);

  const handleResetSettings = useCallback(() => {
    resetTheme();
    setIsFocusMode(false);
  }, [resetTheme, setIsFocusMode]);

  const handleNotchWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!isHovered && !isExpanded) return;
      if (e.deltaY === 0) return;
      const step = e.deltaY < 0 ? 4 : -4;
      sysVolume.adjustVolumeBy(step);
    },
    [isHovered, isExpanded, sysVolume]
  );

  const handleCapsuleClick = useCallback(() => {
    if (!isExpanded) {
      setIsHovered(true);
      setIsPinned(true);
    }
  }, [isExpanded, setIsHovered, setIsPinned]);

  // Ultra-minimalist proportions with configurable Standby Spacing (140px - 260px)
  const targetWidth = isExpanded
    ? activeTab === 'focus'
      ? 372
      : 340
    : isToastOverlayVisible
      ? activeCapsuleToast?.kind === 'notif'
        ? 296
        : 240
      : isVolumeHudVisible
        ? 284
        : isStealthPeek
          ? 104
          : isSlimFocus
            ? 96
            : showStandbyLyricsStrip
              ? Math.max(240, settings.standbyWidth)
              : isStandbyPlaying && !hasAudioSatellite
                ? Math.max(200, settings.standbyWidth)
                : settings.standbyWidth;

  const targetHeight = isExpanded
    ? activeTab === 'media'
      ? media.hasActiveSession
        ? showLyrics
          ? 292
          : 210
        : showLyrics
          ? 268
          : 186
      : activeTab === 'calendar'
        ? settings.prayerEnabled
          ? 294
          : 236
        : activeTab === 'focus'
          ? 232
          : 228
    : isToastOverlayVisible
      ? activeCapsuleToast?.kind === 'notif'
        ? 44
        : 32
      : isVolumeHudVisible
        ? 40
        : isStealthPeek
          ? 8
          : isSlimFocus
            ? 22
            : 32;

  const targetMarginTop = isStealthPeek ? 0 : isFloating ? 10 : 0;

  const useAttachedShape = !isFloating || isStealthPeek;
  const topRadius = useAttachedShape
    ? 0
    : isExpanded
      ? 24
      : isVolumeHudVisible
        ? 20
        : isSlimFocus
          ? 11
          : activeCapsuleToast?.kind === 'notif'
            ? 22
            : 16;
  const bottomRadius = useAttachedShape
    ? isExpanded
      ? 20
      : isVolumeHudVisible
        ? 18
        : isStealthPeek
          ? 4
          : isSlimFocus
            ? 11
            : 18
    : isExpanded
      ? 24
      : isVolumeHudVisible
        ? 20
        : isSlimFocus
          ? 11
          : activeCapsuleToast?.kind === 'notif'
            ? 22
            : 16;

  const earSize = isStealthPeek
    ? 4
    : isSlimFocus
      ? 8
      : targetHeight <= 34
        ? 12
        : 14;
  const earBezierK = Number((earSize * 0.55228).toFixed(2));
  const earBezierC1 = Number((earSize - earBezierK).toFixed(2));
  const rimColors = !isStealthPeek ? computed.dualToneColors : null;
  const hasRimGlow = Boolean(rimColors);
  const rimGradient = rimColors
    ? `linear-gradient(90deg, ${rimColors.left} 0%, ${rimColors.right} 100%)`
    : '';
  const haloGradient = rimColors
    ? `linear-gradient(90deg, ${rimColors.haloLeft} 0%, ${rimColors.haloRight} 100%)`
    : '';
  const bodyRimTop = Math.min(earSize, targetHeight);
  const leftEarFillPath = `M 0 0 L ${earSize} 0 L ${earSize} ${earSize} C ${earSize} ${earBezierC1} ${earBezierK} 0 0 0 Z`;
  const leftEarStrokePath = `M 0 0.6 C ${earBezierK} 0.6 ${earSize + 0.6} ${earBezierC1 + 0.5} ${earSize + 0.6} ${earSize + 0.2}`;
  const rightEarFillPath = `M 0 0 L ${earSize} 0 C ${earBezierC1} 0 0 ${earBezierC1} 0 ${earSize} Z`;
  const rightEarStrokePath = `M ${earSize} 0.6 C ${earBezierC1} 0.6 -0.6 ${earBezierC1 + 0.5} -0.6 ${earSize + 0.2}`;

  const renderEar = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const fillPath = isLeft ? leftEarFillPath : rightEarFillPath;
    const strokePath = isLeft ? leftEarStrokePath : rightEarStrokePath;
    const clipId = `landlord-web-ear-clip-${side}`;
    const blurId = `landlord-web-ear-blur-${side}`;
    const strokeColor = rimColors
      ? isLeft
        ? rimColors.left
        : rimColors.right
      : computed.borderColor;
    const haloColor = rimColors
      ? isLeft
        ? rimColors.haloLeft
        : rimColors.haloRight
      : '';

    return (
      <svg
        aria-hidden="true"
        width={earSize}
        height={earSize}
        viewBox={`0 0 ${earSize} ${earSize}`}
        className="pointer-events-none absolute top-0 overflow-visible z-10"
        style={isLeft ? { left: -earSize } : { right: -earSize }}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={-4} y={0} width={earSize + 8} height={earSize + 6} />
          </clipPath>
          <filter
            id={blurId}
            filterUnits="userSpaceOnUse"
            x={-6}
            y={0}
            width={earSize + 12}
            height={earSize + 12}
          >
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
        {hasRimGlow && (
          <path
            d={strokePath}
            fill="none"
            stroke={haloColor}
            strokeWidth={3}
            clipPath={`url(#${clipId})`}
            filter={`url(#${blurId})`}
          />
        )}
        <path d={fillPath} fill={computed.background} />
        <path
          d={strokePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth={hasRimGlow ? 1.25 : 1}
        />
      </svg>
    );
  };
  const satelliteGapPx = useAttachedShape ? 12 : 6;
  const satelliteTopPx = isFloating ? targetMarginTop : targetMarginTop + 2;

  const textPrimary = computed.isLightSurface
    ? 'text-slate-900'
    : 'text-white';

  const showTimerBadge =
    pomodoro.isRunning || pomodoro.secondsLeft < pomodoro.totalSeconds;

  const VolumeHudIcon = effectiveMuted
    ? VolumeX
    : sysVolume.level <= 35
      ? Volume
      : sysVolume.level <= 70
        ? Volume1
        : Volume2;

  const volumeBarColor = effectiveMuted ? '#EF4444' : computed.accent;

  if (isTrayHidden) {
    return (
      <div className="fixed top-3 inset-x-0 z-50 flex justify-center pointer-events-none">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleRestoreFromTray}
          className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-zinc-950/90 backdrop-blur-md text-[11px] font-medium text-zinc-300 hover:text-white hover:border-white/20 transition-colors cursor-pointer shadow-lg"
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: computed.accent }}
          />
          Landlord di Tray — Klik untuk pulihkan
        </motion.button>
      </div>
    );
  }

  return (
    /* Outer wrapper stays fixed top-center & overflow-visible so shadows, ears, satellites, and Settings never clip */
    <div className="fixed top-0 inset-x-0 z-50 flex flex-col items-center justify-start overflow-visible pointer-events-none">
      <div
        className={`relative flex flex-col items-center overflow-visible ${
          isStealthPeek ? 'pointer-events-auto pb-3 px-4' : ''
        }`}
        onMouseEnter={handlePointerEnterIsland}
        onMouseLeave={handlePointerLeaveIsland}
      >
        <div className="relative flex items-start justify-center overflow-visible">
          {/* Left Split Satellite Pills */}
          <div
            className="absolute right-full flex items-center justify-end gap-[6px] overflow-visible pointer-events-none"
            style={{ marginRight: satelliteGapPx, top: satelliteTopPx }}
          >
            <AnimatePresence>
              {leftSatellites.map((satId) => (
                <SatellitePill
                  key={satId}
                  id={satId}
                  registerRef={registerSatelliteRef}
                  background={computed.background}
                  borderColor={computed.borderColor}
                  accentColor={computed.accent}
                  isGlass={computed.isGlass}
                  isLightSurface={computed.isLightSurface}
                  isFloating={isFloating}
                  glowMode={computed.glowMode}
                  isMuted={effectiveMuted}
                  telemetry={telemetry}
                  chargingFlash={chargingFlash}
                  wifiConnectedToast={wifiConnectedToast}
                  reminderText={reminderPillText}
                  isPomodoroRunning={pomodoro.isRunning}
                  onTogglePlay={media.togglePlay}
                  onClickReminder={() => {
                    setActiveTab(pomodoro.isRunning ? 'focus' : 'calendar');
                    setIsPinned(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Hardware Notch / Floating Capsule */}
          <motion.div
            ref={capsuleRef}
            role="region"
            aria-label="System Notch"
            onWheel={handleNotchWheel}
            onClick={handleCapsuleClick}
            onAnimationComplete={syncHitRects}
            style={{
              ['--accent-color' as string]: computed.accent,
              transformOrigin: '50% 0%',
            }}
            initial={false}
            animate={{
              width: targetWidth,
              height: targetHeight,
              marginTop: targetMarginTop,
              borderTopLeftRadius: topRadius,
              borderTopRightRadius: topRadius,
              borderBottomLeftRadius: bottomRadius,
              borderBottomRightRadius: bottomRadius,
            }}
            transition={CAPSULE_SPRING}
            className={`pointer-events-auto relative overflow-visible ${
              !isExpanded ? 'cursor-pointer' : ''
            }`}
          >
            {/* Outer Tight Rim Halo (z-0, 2-3px neon hug around edge only, never wide fog, zero top glow at y=0 when attached) */}
            {hasRimGlow && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute z-0 ${
                  useAttachedShape
                    ? '-left-[1px] -right-[1px] -bottom-[1px]'
                    : '-inset-[1px]'
                }`}
                style={{
                  ...RIM_MASK_STYLE,
                  top: useAttachedShape ? bodyRimTop : -1,
                  padding: useAttachedShape ? '0 2.5px 2.5px 2.5px' : '2.5px',
                  background: haloGradient,
                  filter: 'blur(3px)',
                  borderTopLeftRadius: useAttachedShape ? 0 : 'inherit',
                  borderTopRightRadius: useAttachedShape ? 0 : 'inherit',
                  borderBottomLeftRadius: 'inherit',
                  borderBottomRightRadius: 'inherit',
                }}
              />
            )}

            {/* Opaque Hardware Notch / Floating Capsule Fill Layer (z-10, crisp matte surface) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-10 ${
                computed.isGlass ? 'backdrop-blur-md' : ''
              }`}
              style={{
                backgroundColor: computed.background,
                border:
                  useAttachedShape || hasRimGlow
                    ? 'none'
                    : `1px solid ${computed.borderColor}`,
                boxShadow: isStealthPeek ? 'none' : computed.notchStyle.boxShadow,
                borderTopLeftRadius: 'inherit',
                borderTopRightRadius: 'inherit',
                borderBottomLeftRadius: 'inherit',
                borderBottomRightRadius: 'inherit',
              }}
            />

            {/* Floating Island Crisp 1.25px Gradient Rim Stroke */}
            {!useAttachedShape && hasRimGlow && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  ...RIM_MASK_STYLE,
                  padding: '1.25px',
                  background: rimGradient,
                  borderTopLeftRadius: 'inherit',
                  borderTopRightRadius: 'inherit',
                  borderBottomLeftRadius: 'inherit',
                  borderBottomRightRadius: 'inherit',
                }}
              />
            )}

            {/* Concave Cubic-Bezier SVG Ears & Open-Top Body Rim (Attached / Stealth Peek mode) */}
            {useAttachedShape && (
              <>
                {renderEar('left')}
                {renderEar('right')}

                {hasRimGlow ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
                    style={{
                      ...RIM_MASK_STYLE,
                      top: bodyRimTop,
                      padding: '0 1.25px 1.25px 1.25px',
                      background: rimGradient,
                      borderBottomLeftRadius: 'inherit',
                      borderBottomRightRadius: 'inherit',
                    }}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
                    style={{
                      top: bodyRimTop,
                      borderLeft: `1px solid ${computed.borderColor}`,
                      borderRight: `1px solid ${computed.borderColor}`,
                      borderBottom: `1px solid ${computed.borderColor}`,
                      borderTop: 'none',
                      borderBottomLeftRadius: 'inherit',
                      borderBottomRightRadius: 'inherit',
                    }}
                  />
                )}
              </>
            )}

            {/* Inner content frame */}
            <div
              className={`relative z-20 w-full h-full flex overflow-hidden ${
                isStealthPeek
                  ? 'items-center justify-center px-3'
                  : isSlimFocus
                    ? 'items-center justify-center px-2 gap-1.5'
                    : isExpanded
                      ? 'flex-col'
                      : 'items-center justify-between px-3.5 gap-2'
              }`}
              style={{
                borderTopLeftRadius: 'inherit',
                borderTopRightRadius: 'inherit',
                borderBottomLeftRadius: 'inherit',
                borderBottomRightRadius: 'inherit',
              }}
            >
              {/* STEALTH PEEK */}
              {isStealthPeek && (
                <div className="flex items-center justify-center w-full">
                  <span
                    className="w-7 h-[2px] rounded-full opacity-75"
                    style={{
                      backgroundColor: computed.accent,
                    }}
                  />
                </div>
              )}

              {/* CAPSULE TOAST NOTIFICATION (Eyedropper HEX / Wi-Fi / Windows Notification / Adzan) */}
              {isToastOverlayVisible && activeCapsuleToast && (
                <div className="flex items-center justify-center gap-2 w-full min-w-0">
                  {activeCapsuleToast.kind === 'color' &&
                  activeCapsuleToast.swatch ? (
                    <span
                      className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                      style={{ backgroundColor: activeCapsuleToast.swatch }}
                    />
                  ) : activeCapsuleToast.kind === 'wifi' ? (
                    <motion.span
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{ duration: 0.75, repeat: Infinity }}
                      className="flex items-center shrink-0"
                    >
                      <Wifi strokeWidth={2} className="w-3.5 h-3.5 text-emerald-400" />
                    </motion.span>
                  ) : (
                    <Bell
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: computed.accent }}
                    />
                  )}
                  {activeCapsuleToast.kind === 'notif' ? (
                    <div className="min-w-0 flex-1 leading-tight">
                      <p
                        className={`text-[10.5px] font-medium truncate ${textPrimary}`}
                      >
                        {activeCapsuleToast.text}
                      </p>
                      {activeCapsuleToast.subText && (
                        <p className="text-[9.5px] text-zinc-400 truncate">
                          {activeCapsuleToast.subText}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span
                      className={`text-[11px] font-medium truncate ${
                        activeCapsuleToast.kind === 'wifi'
                          ? 'text-emerald-400'
                          : textPrimary
                      }`}
                    >
                      {activeCapsuleToast.text}
                    </span>
                  )}
                </div>
              )}

              {/* VOLUME HUD */}
              {isVolumeHudVisible && (
                <div className="flex items-center justify-between gap-2.5 w-full">
                  <LandlordAvatar
                    cursor={cursor}
                    idleSeconds={idleSeconds}
                    isHovered={isHovered}
                    isExpanded={false}
                    isFocusMode={isFocusMode}
                    isSlim={false}
                    isMuted={effectiveMuted}
                    isPlaying={media.status === 'Playing'}
                    isVolumeActive={true}
                    accentColor={volumeBarColor}
                    isLightSurface={computed.isLightSurface}
                  />

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <VolumeHudIcon
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: volumeBarColor }}
                    />

                    <div
                      className={`h-1 flex-1 rounded-full overflow-hidden ${
                        computed.isLightSurface
                          ? 'bg-slate-900/12'
                          : 'bg-white/12'
                      }`}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: volumeBarColor }}
                        animate={{
                          width: `${effectiveMuted ? 0 : sysVolume.level}%`,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 26,
                        }}
                      />
                    </div>

                    <span
                      className={`text-[11px] font-medium tabular-nums w-7 text-right shrink-0 ${textPrimary}`}
                      style={effectiveMuted ? { color: '#EF4444' } : undefined}
                    >
                      {effectiveMuted ? 'Mute' : `${sysVolume.level}%`}
                    </span>
                  </div>
                </div>
              )}

              {/* SLIM FOCUS MODE */}
              {isSlimFocus && (
                <>
                  <LandlordAvatar
                    cursor={cursor}
                    idleSeconds={idleSeconds}
                    isHovered={isHovered}
                    isExpanded={false}
                    isFocusMode={isFocusMode}
                    isSlim={true}
                    isMuted={effectiveMuted}
                    isPlaying={media.status === 'Playing'}
                    isCelebrating={pomodoro.isCompleted}
                    accentColor={computed.accent}
                    isLightSurface={computed.isLightSurface}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: computed.accent,
                    }}
                  />
                </>
              )}

              {/* STANDBY (COMPACT: Avatar + Digital Clock + optional lyrics) */}
              {!isExpanded &&
                !isToastOverlayVisible &&
                !isVolumeHudVisible &&
                !isStealthPeek &&
                !isSlimFocus && (
                  <>
                    <LandlordAvatar
                      cursor={cursor}
                      idleSeconds={idleSeconds}
                      isHovered={isHovered}
                      isExpanded={false}
                      isFocusMode={isFocusMode}
                      isSlim={false}
                      isMuted={effectiveMuted}
                      isPlaying={media.status === 'Playing'}
                      isCelebrating={pomodoro.isCompleted}
                      accentColor={computed.accent}
                      isLightSurface={computed.isLightSurface}
                    />

                    {showStandbyLyricsStrip && (
                      <div
                        className="flex-1 min-w-0 overflow-hidden px-1"
                        style={{
                          maskImage:
                            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                        }}
                      >
                        {hasStandbyLyric ? (
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.p
                              key={lyrics.activeLyricText}
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              transition={{ duration: 0.2, ease: 'easeOut' }}
                              className={`text-[10.5px] font-medium truncate text-center ${textPrimary}`}
                              title={lyrics.activeLyricText}
                            >
                              {lyrics.activeLyricText}
                            </motion.p>
                          </AnimatePresence>
                        ) : (
                          <div className="w-full overflow-hidden whitespace-nowrap">
                            <motion.div
                              key={standbyMarqueeLabel}
                              className="inline-flex items-center gap-8"
                              animate={{ x: ['0%', '-50%'] }}
                              transition={{
                                duration: Math.max(
                                  8,
                                  standbyMarqueeLabel.length * 0.28
                                ),
                                repeat: Infinity,
                                ease: 'linear',
                              }}
                            >
                              <span
                                className={`text-[10.5px] font-medium ${textPrimary}`}
                              >
                                {standbyMarqueeLabel}
                              </span>
                              <span
                                className={`text-[10.5px] font-medium ${textPrimary}`}
                                aria-hidden="true"
                              >
                                {standbyMarqueeLabel}
                              </span>
                            </motion.div>
                          </div>
                        )}
                      </div>
                    )}

                    {isStandbyPlaying && !hasAudioSatellite ? (
                      <div
                        className="flex items-end gap-[2px] h-3 shrink-0"
                        aria-hidden="true"
                      >
                        {STANDBY_EQ_BARS.map((bar, idx) => (
                          <motion.span
                            key={idx}
                            className="w-[2px] rounded-full"
                            style={{
                              backgroundColor: computed.accent,
                              boxShadow:
                                computed.glowMode && !effectiveMuted
                                  ? `0 0 7px ${computed.accent}`
                                  : 'none',
                            }}
                            animate={
                              !effectiveMuted
                                ? { height: bar.heights }
                                : { height: '22%' }
                            }
                            transition={
                              !effectiveMuted
                                ? {
                                    duration: bar.duration,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                    delay: bar.delay,
                                  }
                                : { duration: 0.2 }
                            }
                          />
                        ))}
                      </div>
                    ) : (
                      <span
                        className={`text-[12px] font-medium tabular-nums tracking-tight shrink-0 ${textPrimary}`}
                      >
                        {clockLabel}
                      </span>
                    )}
                  </>
                )}

              {/* EXPANDED MODE (340px width, borderless whitespace, quiet header, 26px bottom bar) */}
              {isExpanded && (
                <>
                  {/* Quiet Thin Header: Avatar left, 4 borderless muted icons right */}
                  <header className="flex items-center justify-between px-5 pt-3 pb-1 shrink-0">
                    <div className="flex items-center gap-2">
                      <LandlordAvatar
                        cursor={cursor}
                        idleSeconds={idleSeconds}
                        isHovered={isHovered}
                        isExpanded={isExpanded}
                        isFocusMode={isFocusMode}
                        isSlim={false}
                        isMuted={effectiveMuted}
                        isPlaying={media.status === 'Playing'}
                        isCelebrating={pomodoro.isCompleted}
                        accentColor={computed.accent}
                        isLightSurface={computed.isLightSurface}
                      />
                      {showTimerBadge && (
                        <span
                          className="text-[10px] font-medium tabular-nums"
                          style={{ color: computed.accent }}
                        >
                          {formatMiniTimer(pomodoro.secondsLeft)}
                        </span>
                      )}
                      {activeCapsuleToast && (
                        <span
                          className={`inline-flex items-center gap-1 text-[9.5px] font-medium ${textPrimary}`}
                        >
                          {activeCapsuleToast.swatch && (
                            <span
                              className="w-2 h-2 rounded-full border border-white/25"
                              style={{
                                backgroundColor: activeCapsuleToast.swatch,
                              }}
                            />
                          )}
                          {activeCapsuleToast.text}
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={handlePickScreenColor}
                        aria-label="Screen Eyedropper"
                        title="Pipet Warna Layar (Copy HEX)"
                        className={`p-0.5 transition-colors cursor-pointer ${
                          computed.isLightSurface
                            ? 'text-slate-500 hover:text-slate-900'
                            : 'text-white/35 hover:text-white/90'
                        }`}
                      >
                        <Pipette strokeWidth={1.75} className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleFocusMode}
                        aria-label="Focus Mode"
                        title={isFocusMode ? 'Keluar Focus Mode' : 'Focus Mode'}
                        className={`p-0.5 transition-colors cursor-pointer ${
                          isFocusMode
                            ? ''
                            : computed.isLightSurface
                              ? 'text-slate-500 hover:text-slate-900'
                              : 'text-white/35 hover:text-white/90'
                        }`}
                        style={
                          isFocusMode
                            ? {
                                color: computed.accent,
                                filter: computed.glowMode
                                  ? `drop-shadow(0 0 6px ${computed.accent})`
                                  : undefined,
                              }
                            : undefined
                        }
                      >
                        <Moon strokeWidth={1.75} className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleTogglePin}
                        aria-label="Pin"
                        title={isPinned ? 'Lepas Pin' : 'Pin terbuka'}
                        className={`p-0.5 transition-colors cursor-pointer ${
                          isPinned
                            ? ''
                            : computed.isLightSurface
                              ? 'text-slate-500 hover:text-slate-900'
                              : 'text-white/35 hover:text-white/90'
                        }`}
                        style={
                          isPinned
                            ? {
                                color: computed.accent,
                                filter: computed.glowMode
                                  ? `drop-shadow(0 0 6px ${computed.accent})`
                                  : undefined,
                              }
                            : undefined
                        }
                      >
                        <Pin strokeWidth={1.75} className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleSettings}
                        aria-label="Settings"
                        title="Pengaturan"
                        className={`p-0.5 transition-colors cursor-pointer ${
                          isSettingsOpen
                            ? ''
                            : computed.isLightSurface
                              ? 'text-slate-500 hover:text-slate-900'
                              : 'text-white/35 hover:text-white/90'
                        }`}
                        style={
                          isSettingsOpen
                            ? {
                                color: computed.accent,
                                filter: computed.glowMode
                                  ? `drop-shadow(0 0 6px ${computed.accent})`
                                  : undefined,
                              }
                            : undefined
                        }
                      >
                        <Settings strokeWidth={1.75} className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </header>

                  {/* Open, Divider-Free Main Content */}
                  <main className="flex-1 min-h-0 px-5 py-2 flex items-center">
                    <AnimatePresence mode="wait" initial={false}>
                      {activeTab === 'media' && (
                        <motion.div
                          key="tab-media"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="w-full"
                        >
                          <MediaSection
                            accentColor={computed.accent}
                            isLightSurface={computed.isLightSurface}
                            glowMode={computed.glowMode}
                            title={media.title}
                            artist={media.artist}
                            sourceApp={media.sourceApp}
                            hasActiveSession={media.hasActiveSession}
                            status={media.status}
                            position={media.position}
                            duration={media.duration}
                            albumArt={media.albumArt}
                            volume={sysVolume.level}
                            isMuted={sysVolume.isMuted}
                            showLyrics={showLyrics}
                            lyricsMode={lyrics.mode}
                            syncedLines={lyrics.syncedLines}
                            plainLines={lyrics.plainLines}
                            activeLyricIndex={lyrics.activeIndex}
                            isLyricsLoading={lyrics.isLoading}
                            onTogglePlay={media.togglePlay}
                            onNext={media.nextTrack}
                            onPrev={media.prevTrack}
                            onSeek={media.seekTo}
                            onChangeVolume={(val) =>
                              sysVolume.setWindowsVolume(val)
                            }
                            onToggleMute={sysVolume.toggleMute}
                            onToggleLyrics={() => setShowLyrics((s) => !s)}
                            onBeginPointerDrag={handleBeginPointerDrag}
                          />
                        </motion.div>
                      )}

                      {activeTab === 'calendar' && (
                        <motion.div
                          key="tab-calendar"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="w-full"
                        >
                          <CalendarSection
                            now={now}
                            items={agenda.items}
                            accentColor={computed.accent}
                            isLightSurface={computed.isLightSurface}
                            prayerEnabled={settings.prayerEnabled}
                            prayerCity={prayerSchedule.city}
                            prayerTimings={prayerSchedule.timings}
                            nextPrayer={prayerSchedule.nextPrayer}
                            prayerLoading={prayerSchedule.isLoading}
                            prayerError={prayerSchedule.error}
                            onAddAgenda={agenda.addAgenda}
                            onToggleAgenda={agenda.toggleAgenda}
                            onDeleteAgenda={agenda.deleteAgenda}
                          />
                        </motion.div>
                      )}

                      {activeTab === 'focus' && (
                        <motion.div
                          key="tab-focus"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="w-full"
                        >
                          <FocusSection
                            accentColor={computed.accent}
                            isLightSurface={computed.isLightSurface}
                            glowMode={computed.glowMode}
                            pomodoroMode={pomodoro.mode}
                            customMinutes={pomodoro.customMinutes}
                            totalSeconds={pomodoro.totalSeconds}
                            secondsLeft={pomodoro.secondsLeft}
                            isRunning={pomodoro.isRunning}
                            isCompleted={pomodoro.isCompleted}
                            onSelectPreset={pomodoro.selectPreset}
                            onToggleRunning={pomodoro.toggleRunning}
                            onResetTimer={pomodoro.resetTimer}
                            onStartAndFocusMode={handleStartPomodoroInFocus}
                          />
                        </motion.div>
                      )}

                      {activeTab === 'system' && (
                        <motion.div
                          key="tab-system"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="w-full"
                        >
                          <SystemSection
                            accentColor={computed.accent}
                            isLightSurface={computed.isLightSurface}
                            glowMode={computed.glowMode}
                            stats={sysStats.stats}
                            cpuHistory={sysStats.cpuHistory}
                            ramHistory={sysStats.ramHistory}
                            windowSeconds={sysStats.windowSeconds}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </main>

                  {/* Ultra-Slim Bottom Navigation Bar (26px, no thick border, icon + glowing accent dot) */}
                  <nav
                    aria-label="Navigasi Section"
                    onClick={(e) => e.stopPropagation()}
                    className="h-[26px] shrink-0 px-6 pb-1 flex items-center justify-center gap-8"
                  >
                    {SECTION_TABS.map(({ id, label, Icon }) => {
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab(id);
                          }}
                          title={label}
                          aria-label={label}
                          className={`relative h-full px-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                            active
                              ? textPrimary
                              : computed.isLightSurface
                                ? 'text-slate-400 hover:text-slate-700'
                                : 'text-white/35 hover:text-white/80'
                          }`}
                        >
                          <Icon strokeWidth={1.75} className="w-3.5 h-3.5" />
                          {active && (
                            <span
                              className="absolute bottom-[1px] w-1 h-1 rounded-full"
                              style={{
                                backgroundColor: computed.accent,
                                boxShadow: computed.glowMode
                                  ? `0 0 8px ${computed.accent}`
                                  : 'none',
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </>
              )}
            </div>
          </motion.div>

          {/* Right Split Satellite Pills */}
          <div
            className="absolute left-full flex items-center justify-start gap-[6px] overflow-visible pointer-events-none"
            style={{ marginLeft: satelliteGapPx, top: satelliteTopPx }}
          >
            <AnimatePresence>
              {rightSatellites.map((satId) => (
                <SatellitePill
                  key={satId}
                  id={satId}
                  registerRef={registerSatelliteRef}
                  background={computed.background}
                  borderColor={computed.borderColor}
                  accentColor={computed.accent}
                  isGlass={computed.isGlass}
                  isLightSurface={computed.isLightSurface}
                  isFloating={isFloating}
                  glowMode={computed.glowMode}
                  isMuted={effectiveMuted}
                  telemetry={telemetry}
                  chargingFlash={chargingFlash}
                  wifiConnectedToast={wifiConnectedToast}
                  reminderText={reminderPillText}
                  isPomodoroRunning={pomodoro.isRunning}
                  onTogglePlay={media.togglePlay}
                  onClickReminder={() => {
                    setActiveTab(pomodoro.isRunning ? 'focus' : 'calendar');
                    setIsPinned(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Settings Dropdown Popover directly under the Notch / Island */}
        <AnimatePresence>
          {isSettingsOpen && (
            <SettingsPanel
              panelRef={settingsRef}
              settings={settings}
              accentColor={computed.accent}
              isGlass={computed.isGlass}
              isLightSurface={computed.isLightSurface}
              panelStyle={computed.panelStyle}
              appVersion={appVersion}
              updateInfo={updateInfo}
              isCheckingUpdate={isCheckingUpdate}
              onSelectPreset={selectPreset}
              onSelectLayoutMode={setLayoutMode}
              onChangeBackgroundColor={setBackgroundColor}
              onChangeAccentColor={setAccentColor}
              onChangeGlassOpacity={setGlassOpacity}
              onToggleGlowMode={setGlowMode}
              onSelectDualToneGlow={setDualToneGlow}
              onChangeStandbyWidth={setStandbyWidth}
              onChangeMaxSatellites={setMaxSatellites}
              onToggleSatellite={setSatelliteEnabled}
              onTogglePrayerEnabled={setPrayerEnabled}
              onChangePrayerCity={setPrayerCity}
              onToggleWindowsNotifications={setWindowsNotificationsEnabled}
              onToggleMiniLyricsInIdle={setShowMiniLyricsInIdle}
              onToggleDefaultFocusMode={setDefaultFocusMode}
              onToggleAutoHideOnBrowse={setAutoHideOnBrowse}
              onToggleAutoCheckUpdates={setAutoCheckUpdates}
              onCheckForUpdates={handleCheckForUpdates}
              onOpenDownloadPage={handleOpenDownloadPage}
              onResetPosition={handleResetPosition}
              onQuitApp={handleQuitApp}
              onResetTheme={handleResetSettings}
              onClose={() => {
                isColorPickerOpenRef.current = false;
                setIsSettingsOpen(false);
              }}
              onBeginPointerDrag={handleBeginPointerDrag}
              onLayoutUpdate={syncHitRects}
              onColorPickerActiveChange={handleColorPickerActiveChange}
            />
          )}
        </AnimatePresence>

        {/* Subtle Web Simulator Feedback Toast */}
        <AnimatePresence>
          {statusToast && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-2 px-3 py-1 rounded-full border border-white/10 bg-zinc-950/90 backdrop-blur-md text-[10.5px] text-zinc-300 shadow-lg pointer-events-none"
            >
              {statusToast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default LandlordNotchSimulator;
