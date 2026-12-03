'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import type { CursorTrackingPayload } from '@/types/landlord';

type AvatarPhase = 'tracking' | 'idle-relaxed' | 'drowsy' | 'sleep';

export interface LandlordAvatarProps {
  cursor: CursorTrackingPayload | null;
  idleSeconds: number;
  isHovered: boolean;
  isExpanded: boolean;
  isFocusMode: boolean;
  isSlim?: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  isCelebrating?: boolean;
  isVolumeActive?: boolean;
  accentColor: string;
  isLightSurface?: boolean;
}

const EYE_SPRING = { stiffness: 300, damping: 26, mass: 0.55 };

export const LandlordAvatar: React.FC<LandlordAvatarProps> = ({
  cursor,
  idleSeconds,
  isHovered,
  isExpanded,
  isFocusMode,
  isSlim = false,
  isMuted,
  isPlaying,
  isCelebrating = false,
  isVolumeActive = false,
  accentColor,
  isLightSurface = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);

  const prevWasSleepyRef = useRef(false);

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const gazeX = useSpring(targetX, EYE_SPRING);
  const gazeY = useSpring(targetY, EYE_SPRING);

  const isInteracting = isHovered || isExpanded || isVolumeActive;

  // Determine casual lifecycle phase
  let phase: AvatarPhase = 'tracking';
  if (!isInteracting) {
    if (idleSeconds >= 60 && (isFocusMode || !isPlaying)) {
      phase = 'sleep';
    } else if (idleSeconds >= 30 && !isPlaying) {
      phase = 'drowsy';
    } else if (idleSeconds >= 10 && !isPlaying) {
      phase = 'idle-relaxed';
    }
  }

  // Wake-up reaction when moving mouse after drowsy/sleep
  useEffect(() => {
    const isSleepyNow = phase === 'drowsy' || phase === 'sleep';
    if (prevWasSleepyRef.current && !isSleepyNow) {
      prevWasSleepyRef.current = false;
      const startTimer = window.setTimeout(() => setIsWakingUp(true), 0);
      const endTimer = window.setTimeout(() => setIsWakingUp(false), 620);
      return () => {
        window.clearTimeout(startTimer);
        window.clearTimeout(endTimer);
      };
    }
    prevWasSleepyRef.current = isSleepyNow;
  }, [phase]);

  // Global eye tracking
  useEffect(() => {
    if (isMuted || phase === 'sleep') {
      targetX.set(0);
      targetY.set(0);
      return;
    }

    if (phase === 'drowsy') {
      targetX.set(0);
      targetY.set(0.8);
      return;
    }

    if (phase === 'idle-relaxed') {
      return;
    }

    if (!cursor || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const eyeCenterX = cursor.windowX + rect.left + rect.width / 2;
    const eyeCenterY = cursor.windowY + rect.top + rect.height / 2;

    const dx = cursor.cursorX - eyeCenterX;
    const dy = cursor.cursorY - eyeCenterY;

    targetX.set(Math.tanh(dx / 250) * 3.0);
    targetY.set(dy < 0 ? Math.tanh(dy / 50) * 1.4 : Math.tanh(dy / 400) * 2.0);
  }, [cursor, phase, isMuted, isExpanded, isSlim, targetX, targetY]);

  // Casual relaxed glances (10-30s idle)
  useEffect(() => {
    if (phase !== 'idle-relaxed' || isMuted || isPlaying) {
      return;
    }

    let actionTimer: number | undefined;
    const runGlance = () => {
      const roll = Math.random();
      if (roll < 0.35) {
        targetX.set(-2.8);
        targetY.set(0.2);
      } else if (roll < 0.7) {
        targetX.set(2.8);
        targetY.set(0.2);
      } else {
        targetX.set(0);
        targetY.set(0);
      }
      actionTimer = window.setTimeout(runGlance, 2500 + Math.random() * 2000);
    };

    runGlance();
    return () => {
      if (actionTimer) window.clearTimeout(actionTimer);
    };
  }, [phase, isMuted, isPlaying, targetX, targetY]);

  // Relaxed auto-blinking
  useEffect(() => {
    if (isMuted || phase === 'sleep' || (isPlaying && !isMuted)) {
      const resetTimer = window.setTimeout(() => setIsBlinking(false), 0);
      return () => window.clearTimeout(resetTimer);
    }

    let blinkTimer: number | undefined;
    let reopenTimer: number | undefined;

    const scheduleBlink = () => {
      const isDrowsy = phase === 'drowsy';
      const intervalMs = isDrowsy
        ? 4600 + Math.random() * 2000
        : 3100 + Math.random() * 2000;
      const blinkMs = isDrowsy ? 210 : 115;

      blinkTimer = window.setTimeout(() => {
        setIsBlinking(true);
        reopenTimer = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, blinkMs);
      }, intervalMs);
    };

    scheduleBlink();

    return () => {
      if (blinkTimer) window.clearTimeout(blinkTimer);
      if (reopenTimer) window.clearTimeout(reopenTimer);
    };
  }, [isMuted, phase, isPlaying]);

  const isActive = isInteracting || isWakingUp;
  const isSleeping = phase === 'sleep' && !isMuted && !isActive && !isCelebrating;
  const isDrowsy = phase === 'drowsy' && !isMuted && !isActive && !isCelebrating;
  const isHappy = (isPlaying || isCelebrating) && !isMuted && !isSleeping && !isSlim;
  const showOvalEyes = !isMuted && !isSleeping && !isHappy;

  const sizeClass = isSlim ? 'w-[30px] h-[14px]' : 'w-[42px] h-[20px]';

  const bandStroke = isLightSurface
    ? 'rgba(15, 23, 42, 0.35)'
    : 'rgba(255, 255, 255, 0.22)';
  const earpadFill = isHappy
    ? accentColor
    : isLightSurface
      ? '#334155'
      : '#27272A';

  return (
    <motion.div
      className="relative flex items-center justify-center shrink-0 select-none"
      animate={{
        scale: isWakingUp ? 1.12 : isActive ? 1.04 : 1,
        y: isWakingUp
          ? [0, -2, 0]
          : isHappy
            ? [0, -1.2, 0, -0.7, 0]
            : 0,
        rotate: isHappy ? [-1.3, 1.3, -1.3] : 0,
      }}
      transition={{
        scale: { type: 'spring', stiffness: 400, damping: 24 },
        y: isWakingUp
          ? { duration: 0.3, ease: 'easeOut' }
          : isHappy
            ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.2 },
        rotate: isHappy
          ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.2 },
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 56 26"
        className={`relative overflow-visible ${sizeClass}`}
        aria-label="Landlord Avatar"
      >
        <defs>
          {/* Selective gentle glow exclusively on the eyes */}
          <filter
            id="landlord-casual-eye-glow"
            x="-60%"
            y="-60%"
            width="220%"
            height="220%"
          >
            <feGaussianBlur stdDeviation="1.45" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Casual Thin Headband Arch */}
        <path
          d="M 7.5 14.5 C 8 3.5, 48 3.5, 48.5 14.5"
          fill="none"
          stroke={bandStroke}
          strokeWidth={1.65}
          strokeLinecap="round"
        />

        {/* Two Small Simple Round Earpads (subtle accent tint when music plays) */}
        <motion.rect
          x={4.2}
          y={11.8}
          width={4.4}
          height={8.4}
          rx={2.2}
          animate={{
            fill: earpadFill,
            opacity: isMuted ? 0.45 : isHappy ? 0.85 : 0.9,
          }}
          transition={{ duration: 0.25 }}
        />
        <motion.rect
          x={47.4}
          y={11.8}
          width={4.4}
          height={8.4}
          rx={2.2}
          animate={{
            fill: earpadFill,
            opacity: isMuted ? 0.45 : isHappy ? 0.85 : 0.9,
          }}
          transition={{ duration: 0.25 }}
        />

        {/* Pair of Expressive Eyes */}
        {[20, 36].map((cx) => (
          <g key={cx}>
            {/* Idle / Tracking / Drowsy Soft Oval Eye */}
            <motion.g
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
              animate={{
                opacity: showOvalEyes ? (isDrowsy ? 0.72 : 1) : 0,
                scaleY: !showOvalEyes
                  ? 0.1
                  : isBlinking
                    ? 0.08
                    : isDrowsy
                      ? 0.52
                      : isActive
                        ? 1.1
                        : 1,
                scaleX: isActive ? 1.05 : 1,
              }}
              transition={{
                scaleY: {
                  duration: isBlinking ? (isDrowsy ? 0.16 : 0.08) : 0.16,
                  ease: 'easeOut',
                },
                scaleX: { duration: 0.16 },
                opacity: { duration: 0.14 },
              }}
            >
              <motion.g
                style={{ x: gazeX, y: gazeY }}
                filter="url(#landlord-casual-eye-glow)"
              >
                <rect
                  x={cx - 2.75}
                  y={11.2}
                  width={5.5}
                  height={8.6}
                  rx={2.75}
                  fill={accentColor}
                />
                <circle
                  cx={cx - 0.9}
                  cy={13.5}
                  r={0.85}
                  fill="#FFFFFF"
                  opacity={0.75}
                />
              </motion.g>
            </motion.g>

            {/* Music Playing: Happy Squint (^ ^) */}
            <motion.path
              d={`M ${cx - 3.8} 17 Q ${cx} 11.4 ${cx + 3.8} 17`}
              fill="none"
              stroke={accentColor}
              strokeWidth={2}
              strokeLinecap="round"
              filter="url(#landlord-casual-eye-glow)"
              initial={false}
              animate={{
                opacity: isHappy ? 1 : 0,
                scale: isHappy ? 1 : 0.75,
              }}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
              transition={{ duration: 0.18 }}
            />

            {/* Sleep: Calm Curved Arcs (◡ ◡) */}
            <motion.path
              d={`M ${cx - 3.8} 14.8 Q ${cx} 18.8 ${cx + 3.8} 14.8`}
              fill="none"
              stroke={accentColor}
              strokeWidth={1.9}
              strokeLinecap="round"
              filter="url(#landlord-casual-eye-glow)"
              initial={false}
              animate={{
                opacity: isSleeping ? [0.45, 0.9, 0.45] : 0,
                scale: isSleeping ? 1 : 0.75,
              }}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
              transition={
                isSleeping
                  ? {
                      opacity: {
                        duration: 3.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      scale: { duration: 0.22 },
                    }
                  : { duration: 0.18 }
              }
            />

            {/* Muted: Relaxed Flat Line (- -) */}
            <motion.rect
              x={cx - 3.6}
              y={14.6}
              width={7.2}
              height={2}
              rx={1}
              fill={accentColor}
              filter="url(#landlord-casual-eye-glow)"
              initial={false}
              animate={{
                opacity: isMuted ? 0.85 : 0,
                scaleX: isMuted ? 1 : 0.6,
              }}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
              transition={{ duration: 0.15 }}
            />
          </g>
        ))}

        {/* Single Subtle "z" in Sleep Mode */}
        <AnimatePresence>
          {isSleeping && !isSlim && (
            <motion.text
              x={44}
              y={8}
              fontSize="6.5"
              fontWeight="600"
              fill={accentColor}
              initial={{ opacity: 0, y: 2 }}
              animate={{
                opacity: [0, 0.85, 0],
                y: [2, -4, -7],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              z
            </motion.text>
          )}
        </AnimatePresence>
      </svg>
    </motion.div>
  );
};
