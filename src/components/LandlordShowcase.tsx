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
      {/* Subtle reactive ambient aura matching the notch accent & Ambient Aura toggle */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] transition-opacity duration-700"
        style={{
          opacity: computed.ambientAura ? 1 : 0.25,
          background: `radial-gradient(58% 45% at 50% 0%, ${computed.accent}18 0%, ${computed.auraSecondary}08 42%, rgba(7, 7, 10, 0) 100%)`,
        }}
      />

      {/* Real-time Landlord v1.1.0 Desktop Notch & Dynamic Island Simulator */}
      <LandlordNotchSimulator />

      {/* Main Landing Content (preserving existing NavbarHint navigation structure) */}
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
