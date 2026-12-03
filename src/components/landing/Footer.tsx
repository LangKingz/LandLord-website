'use client';

import React from 'react';
import { useNotchSimulator } from '@/context/NotchSimulatorContext';

export function Footer() {
  const {
    theme: { computed },
    appVersion,
  } = useNotchSimulator();

  return (
    <footer className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-10 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-zinc-500">
      <div className="flex items-center gap-2.5">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: computed.accent }}
        />
        <span className="font-medium text-zinc-300">Landlord</span>
        <span>·</span>
        <span>Interactive Notch untuk Windows v{appVersion}</span>
      </div>

      <div className="flex items-center gap-6">
        <a href="#simulator" className="hover:text-zinc-200 transition-colors">
          Simulator
        </a>
        <a href="#fitur" className="hover:text-zinc-200 transition-colors">
          Fitur
        </a>
        <a href="#gaya" className="hover:text-zinc-200 transition-colors">
          Gaya
        </a>
        <a href="#download" className="hover:text-zinc-200 transition-colors">
          Unduh
        </a>
      </div>
    </footer>
  );
}
