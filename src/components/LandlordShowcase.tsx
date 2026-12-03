'use client';

import React from 'react';
import { NotchSimulatorProvider, useNotchSimulator } from '@/context/NotchSimulatorContext';
import { LandlordNotchSimulator } from '@/components/notch/LandlordNotchSimulator';
import { NavbarHint } from '@/components/landing/NavbarHint';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesBento } from '@/components/landing/FeaturesBento';
import { StyleModesShowcase } from '@/components/landing/StyleModesShowcase';
import { DownloadSection } from '@/components/landing/DownloadSection';
import { Footer } from '@/components/landing/Footer';

function ShowcaseContent() {
  const {
    theme: { computed },
  } = useNotchSimulator();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#07070A] text-zinc-100 overflow-x-hidden">
      {/* Subtle reactive ambient aura matching the notch accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] transition-colors duration-700"
        style={{
          background: `radial-gradient(60% 45% at 50% 0%, ${computed.accent}12 0%, rgba(7, 7, 10, 0) 100%)`,
        }}
      />

      {/* Real-time 100% replicated Desktop Notch pinned at the top edge */}
      <LandlordNotchSimulator />

      {/* Main Landing Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        <NavbarHint />
        <main className="flex-1">
          <HeroSection />
          <FeaturesBento />
          <StyleModesShowcase />
          <DownloadSection />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export function LandlordShowcase() {
  return (
    <NotchSimulatorProvider>
      <ShowcaseContent />
    </NotchSimulatorProvider>
  );
}
