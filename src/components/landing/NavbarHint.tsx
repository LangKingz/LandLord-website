'use client';

import React from 'react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function NavbarHint() {
  const {
    theme: { computed },
    appVersion,
  } = useNotchSimulator();

  return (
    <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-5 pb-2 flex items-center justify-between pointer-events-none">
      {/* Left Brand Mark */}
      <a
        href="#"
        className="pointer-events-auto inline-flex items-center gap-2.5 group"
      >
        <span className="w-7 h-7 rounded-lg border border-white/[0.1] bg-white/[0.03] flex items-center justify-center">
          <svg
            viewBox="0 0 28 14"
            className="w-4 h-2.5 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 2 9 C 3 2, 25 2, 26 9"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <rect
              x="7.5"
              y="6"
              width="3.2"
              height="5.2"
              rx="1.6"
              fill={computed.accent}
            />
            <rect
              x="17.3"
              y="6"
              width="3.2"
              height="5.2"
              rx="1.6"
              fill={computed.accent}
            />
          </svg>
        </span>
        <span className="text-[13px] font-semibold tracking-tight text-zinc-100">
          Landlord
        </span>
        <span className="hidden sm:inline-block text-[10px] font-mono text-zinc-500 border border-white/[0.07] rounded-full px-2 py-0.5">
          v{appVersion}
        </span>
      </a>

      {/* Right Navigation Links (center kept intentionally empty for the Notch) */}
      <nav
        aria-label="Navigasi Halaman"
        className="pointer-events-auto flex items-center gap-5 sm:gap-7 text-[12.5px] text-zinc-400"
      >
        <a
          href="#fitur"
          className="hover:text-zinc-100 transition-colors hidden sm:inline"
        >
          Fitur
        </a>
        <a
          href="#gaya"
          className="hover:text-zinc-100 transition-colors hidden sm:inline"
        >
          Adaptif
        </a>
        <a
          href="#download"
          className="px-3.5 py-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-all text-[12px] font-medium"
        >
          Unduh
        </a>
      </nav>
    </header>
  );
}
