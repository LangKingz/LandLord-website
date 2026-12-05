'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import type { CursorTrackingPayload, EasterEggMode } from '@/types/landlord';

export interface DragonBotAvatarProps {
  cursor: CursorTrackingPayload | null;
  isPlaying: boolean;
  eyeColor?: string;
  accentColor?: string;
  size?: 'compact' | 'header' | 'showcase';
  easterEgg?: EasterEggMode;
  clickProgress?: number;
  onMascotClick?: () => void;
  className?: string;
}

const EYE_SPRING = { stiffness: 320, damping: 24, mass: 0.45 };

const SIZE_CLASSES: Record<NonNullable<DragonBotAvatarProps['size']>, string> = {
  compact: 'w-[34px] h-[24px]',
  header: 'w-[40px] h-[28px]',
  showcase: 'w-[68px] h-[48px]',
};

export const DragonBotAvatar: React.FC<DragonBotAvatarProps> = ({
  cursor,
  isPlaying,
  eyeColor = '#FFFFFF',
  accentColor = '#38BDF8',
  size = 'compact',
  easterEgg = 'none',
  clickProgress = 0,
  onMascotClick,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [tapBounce, setTapBounce] = useState(0);

  // Smooth cursor eye-tracking powered by useMotionValue + useSpring
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const gazeX = useSpring(targetX, EYE_SPRING);
  const gazeY = useSpring(targetY, EYE_SPRING);

  useEffect(() => {
    if (!cursor || !svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const centerX = cursor.windowX + rect.left + rect.width / 2;
    const centerY = cursor.windowY + rect.top + rect.height / 2;

    const dx = cursor.cursorX - centerX;
    const dy = cursor.cursorY - centerY;

    // Smooth hyperbolic tangent clamping so pupils glide organically
    targetX.set(Math.tanh(dx / 240) * 3.1);
    targetY.set(dy < 0 ? Math.tanh(dy / 70) * 1.4 : Math.tanh(dy / 340) * 2.1);
  }, [cursor, targetX, targetY]);

  // Natural auto-blinking loop (paused while wearing cool shades)
  useEffect(() => {
    if (easterEgg === 'shades') {
      const reset = window.setTimeout(() => setIsBlinking(false), 0);
      return () => window.clearTimeout(reset);
    }

    let blinkTimer: number | undefined;
    let reopenTimer: number | undefined;

    const scheduleBlink = () => {
      const intervalMs = 2800 + Math.random() * 2600;
      const blinkDuration = 105;

      blinkTimer = window.setTimeout(() => {
        setIsBlinking(true);
        reopenTimer = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, blinkDuration);
      }, intervalMs);
    };

    scheduleBlink();

    return () => {
      if (blinkTimer) window.clearTimeout(blinkTimer);
      if (reopenTimer) window.clearTimeout(reopenTimer);
    };
  }, [easterEgg]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTapBounce((n) => n + 1);
    onMascotClick?.();
  };

  const isShades = easterEgg === 'shades';
  const isAuroraFire = easterEgg === 'aurora-fire';
  const eyeGlowId = `dragon-eye-glow-${uid}`;
  const headGradId = `dragon-head-grad-${uid}`;
  const fireGradId = `dragon-aurora-fire-${uid}`;
  const shadeShineId = `dragon-shade-shine-${uid}`;

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Chibi Dragon Mascot (Klik 4x untuk Easter Egg)"
      title={
        clickProgress > 0
          ? `Chibi Dragon (${clickProgress}/4 klik untuk Easter Egg!)`
          : 'Chibi Dragon — Klik 4× untuk Easter Egg!'
      }
      className={`relative inline-flex items-center justify-center shrink-0 select-none cursor-pointer focus:outline-none group ${className}`}
      animate={{
        scale:
          tapBounce > 0
            ? [1, 1.15, 0.94, 1]
            : isAuroraFire
              ? [1, 1.07, 1.03]
              : 1,
        y: isAuroraFire
          ? [0, -1.2, 0.4, -1.0, 0]
          : isPlaying
            ? [0, -2.2, 0, -1.2, 0]
            : 0,
        rotate: isShades
          ? [-3, 2, -2]
          : isPlaying
            ? [-2.6, 2.6, -2.6]
            : 0,
      }}
      transition={{
        scale: { duration: 0.28, ease: 'easeOut' },
        y: isAuroraFire
          ? { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }
          : isPlaying
            ? { duration: 0.92, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.22 },
        rotate: isShades
          ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
          : isPlaying
            ? { duration: 1.84, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.22 },
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 64 46"
        className={`relative overflow-visible ${SIZE_CLASSES[size]}`}
      >
        <defs>
          {/* Jet-black chibi dragon depth gradient */}
          <linearGradient id={headGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14141D" />
            <stop offset="55%" stopColor="#09090E" />
            <stop offset="100%" stopColor="#040407" />
          </linearGradient>

          {/* Soft selective glow for the oval eyes */}
          <filter
            id={eyeGlowId}
            x="-70%"
            y="-70%"
            width="240%"
            height="240%"
          >
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Aurora Fire Breath gradient */}
          <linearGradient id={fireGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="48%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>

          {/* Cool Shades subtle metallic sheen */}
          <linearGradient id={shadeShineId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#27272A" />
            <stop offset="45%" stopColor="#09090B" />
            <stop offset="100%" stopColor="#18181B" />
          </linearGradient>
        </defs>

        {/* CHIBI HEADSET BACK ARCH (visible when music is playing) */}
        <AnimatePresence>
          {isPlaying && (
            <motion.g
              key="chibi-headset-band"
              initial={{ opacity: 0, y: -5, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            >
              {/* Over-head plush chibi headband */}
              <path
                d="M 10.5 26 C 10.5 4.5, 53.5 4.5, 53.5 26"
                fill="none"
                stroke="#272732"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M 11.5 24.5 C 12 6.2, 52 6.2, 52.5 24.5"
                fill="none"
                stroke={accentColor}
                strokeWidth="1.05"
                strokeLinecap="round"
                opacity={0.75}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* TINY CHIBI DRAGON HORNS (Pair of cute swept horns) */}
        <g>
          {/* Left tiny horn */}
          <path
            d="M 22 14.5 C 18.5 9.2, 16.2 6.8, 17.8 4.4 C 20.5 5.4, 24.6 8.4, 26.8 13.4 Z"
            fill={`url(#${headGradId})`}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Right tiny horn */}
          <path
            d="M 42 14.5 C 45.5 9.2, 47.8 6.8, 46.2 4.4 C 43.5 5.4, 39.4 8.4, 37.2 13.4 Z"
            fill={`url(#${headGradId})`}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </g>

        {/* TINY DRAGON CHEEK FINS / EARS */}
        <path
          d="M 14.5 22.5 C 10.2 21.5, 8.6 24.2, 10.6 26.8 C 11.8 28.4, 14 28.6, 15.6 28.2 Z"
          fill={`url(#${headGradId})`}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        <path
          d="M 49.5 22.5 C 53.8 21.5, 55.4 24.2, 53.4 26.8 C 52.2 28.4, 50 28.6, 48.4 28.2 Z"
          fill={`url(#${headGradId})`}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />

        {/* JET-BLACK CHIBI DRAGON HEAD SILHOUETTE */}
        <path
          d="M 32 11.8 C 43.4 11.8, 50.8 18.4, 50.8 27.2 C 50.8 35.6, 43.8 40.6, 32 40.6 C 20.2 40.6, 13.2 35.6, 13.2 27.2 C 13.2 18.4, 20.6 11.8, 32 11.8 Z"
          fill={`url(#${headGradId})`}
          stroke="rgba(255,255,255,0.26)"
          strokeWidth="1.2"
        />

        {/* Subtle glossy crown rim highlight so silhouette reads sharply on #050507 */}
        <path
          d="M 22.5 15.2 C 26 13.6, 38 13.6, 41.5 15.2"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="0.95"
          strokeLinecap="round"
        />

        {/* CHIBI HEADSET EARCUPS (hugging sides when music plays) */}
        <AnimatePresence>
          {isPlaying && (
            <motion.g
              key="chibi-headset-cups"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            >
              {/* Left earcup */}
              <rect
                x={7.2}
                y={21.5}
                width={6.8}
                height={12.4}
                rx={3.4}
                fill="#16161F"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="0.95"
              />
              <motion.rect
                x={8.8}
                y={24.5}
                width={2.2}
                height={6.4}
                rx={1.1}
                fill={accentColor}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 0.92, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Right earcup */}
              <rect
                x={50.0}
                y={21.5}
                width={6.8}
                height={12.4}
                rx={3.4}
                fill="#16161F"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="0.95"
              />
              <motion.rect
                x={53.0}
                y={24.5}
                width={2.2}
                height={6.4}
                rx={1.1}
                fill={accentColor}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{
                  duration: 0.92,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.12,
                }}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* LUMINOUS OVAL EYES WITH SMOOTH EYE-TRACKING & BLINKING */}
        {[24.2, 39.8].map((cx) => (
          <motion.g
            key={cx}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
            }}
            animate={{
              scaleY: isBlinking ? 0.08 : isAuroraFire ? 1.12 : 1,
              scaleX: isAuroraFire ? 1.08 : 1,
              opacity: isShades ? 0.25 : 1,
            }}
            transition={{
              scaleY: { duration: isBlinking ? 0.08 : 0.14, ease: 'easeOut' },
              opacity: { duration: 0.16 },
            }}
          >
            <motion.g
              style={{ x: gazeX, y: gazeY }}
              filter={`url(#${eyeGlowId})`}
            >
              <ellipse
                cx={cx}
                cy={27.4}
                rx={3.3}
                ry={5.0}
                fill={isAuroraFire ? '#38BDF8' : eyeColor}
              />
              {/* Crisp glossy catchlight */}
              <circle
                cx={cx - 1.0}
                cy={25.2}
                r={1.05}
                fill="#FFFFFF"
                opacity={0.92}
              />
            </motion.g>
          </motion.g>
        ))}

        {/* Tiny cute dragon nostrils */}
        <circle cx={30.3} cy={33.4} r={0.65} fill="rgba(255,255,255,0.22)" />
        <circle cx={33.7} cy={33.4} r={0.65} fill="rgba(255,255,255,0.22)" />

        {/* EASTER EGG 1: COOL SHADES (Kacamata Hitam) */}
        <AnimatePresence>
          {isShades && (
            <motion.g
              key="easter-egg-shades"
              initial={{ opacity: 0, y: -12, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            >
              {/* Sunglasses bridge */}
              <path
                d="M 15.5 23.6 L 48.5 23.6"
                stroke="#E4E4E7"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Left sleek lens */}
              <path
                d="M 16.4 23.6 L 29.8 23.6 L 28.6 31.2 C 28.2 32.6, 26.8 33.4, 24.4 33.4 L 20.4 33.4 C 18.2 33.4, 16.8 32.2, 16.4 30.2 Z"
                fill={`url(#${shadeShineId})`}
                stroke="#D4D4D8"
                strokeWidth="1.05"
              />
              {/* Right sleek lens */}
              <path
                d="M 34.2 23.6 L 47.6 23.6 L 47.6 30.2 C 47.2 32.2, 45.8 33.4, 43.6 33.4 L 39.6 33.4 C 37.2 33.4, 35.8 32.6, 35.4 31.2 Z"
                fill={`url(#${shadeShineId})`}
                stroke="#D4D4D8"
                strokeWidth="1.05"
              />
              {/* Animated lens sheen */}
              <motion.g
                animate={{ opacity: [0.35, 0.95, 0.35], x: [-1, 1.8, -1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line
                  x1={19.4}
                  y1={25.2}
                  x2={23.2}
                  y2={31.2}
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity={0.75}
                />
                <line
                  x1={37.2}
                  y1={25.2}
                  x2={41.0}
                  y2={31.2}
                  stroke="#FFFFFF"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity={0.75}
                />
              </motion.g>
              {/* Confident subtle smirk */}
              <path
                d="M 29.5 36.2 Q 32.8 38.2 35.6 35.6"
                fill="none"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* EASTER EGG 2: AURORA FIRE BREATH (Semburan Api Aurora) */}
        <AnimatePresence>
          {isAuroraFire && (
            <motion.g
              key="easter-egg-aurora-fire"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              style={{ transformOrigin: '32px 37px' }}
              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
            >
              {/* Open mouth puff */}
              <ellipse
                cx={32}
                cy={36.6}
                rx={3.2}
                ry={2.1}
                fill="#38BDF8"
                opacity={0.95}
              />
              {/* Outer aurora flame wave */}
              <motion.path
                d="M 32 36.8 C 25 40.5, 22 46.5, 32 51.5 C 42 46.5, 39 40.5, 32 36.8 Z"
                fill={`url(#${fireGradId})`}
                filter={`url(#${eyeGlowId})`}
                animate={{
                  scaleX: [0.92, 1.15, 0.96, 1.12, 0.92],
                  scaleY: [0.9, 1.18, 0.95, 1.14, 0.9],
                  opacity: [0.82, 1, 0.85, 1, 0.82],
                }}
                style={{ transformOrigin: '32px 37px' }}
                transition={{
                  duration: 0.55,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              {/* Inner bright plasma core */}
              <motion.path
                d="M 32 37.5 C 28.8 40.2, 28.2 44.2, 32 46.8 C 35.8 44.2, 35.2 40.2, 32 37.5 Z"
                fill="#FFFFFF"
                opacity={0.85}
                animate={{ scaleY: [0.85, 1.2, 0.85] }}
                style={{ transformOrigin: '32px 38px' }}
                transition={{
                  duration: 0.42,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              {/* Floating aurora sparks */}
              {[
                { cx: 24, cy: 44, color: '#38BDF8', delay: 0 },
                { cx: 40, cy: 45, color: '#A855F7', delay: 0.15 },
                { cx: 32, cy: 52, color: '#34D399', delay: 0.25 },
              ].map((spark, i) => (
                <motion.circle
                  key={i}
                  cx={spark.cx}
                  cy={spark.cy}
                  r={1.35}
                  fill={spark.color}
                  animate={{
                    y: [0, 4.5, 7],
                    opacity: [0, 1, 0],
                    scale: [0.6, 1.2, 0.3],
                  }}
                  transition={{
                    duration: 0.75,
                    repeat: Infinity,
                    delay: spark.delay,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </motion.button>
  );
};
