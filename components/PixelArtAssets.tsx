'use client';

import React from 'react';

export function PixelMascotMini({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Outline */}
      <rect x="3" y="1" width="10" height="1" fill="#0B2524" />
      <rect x="2" y="2" width="1" height="12" fill="#0B2524" />
      <rect x="13" y="2" width="1" height="12" fill="#0B2524" />
      <rect x="3" y="14" width="10" height="1" fill="#0B2524" />
      {/* Body */}
      <rect x="3" y="2" width="10" height="12" fill="#0D9488" />
      {/* Screen / Face */}
      <rect x="4" y="3" width="8" height="5" fill="#E6F7F5" />
      <rect x="4" y="3" width="8" height="1" fill="#5EEAD4" />
      {/* Pixel Eyes */}
      <rect x="5" y="5" width="1" height="2" fill="#0B2524" />
      <rect x="10" y="5" width="1" height="2" fill="#0B2524" />
      {/* Smile */}
      <rect x="7" y="6" width="2" height="1" fill="#0D9488" />
      {/* Calculator Buttons */}
      <rect x="4" y="9" width="2" height="2" fill="#5EEAD4" />
      <rect x="7" y="9" width="2" height="2" fill="#FFFFFF" />
      <rect x="10" y="9" width="2" height="2" fill="#FFFFFF" />
      <rect x="4" y="12" width="5" height="1" fill="#5EEAD4" />
      <rect x="10" y="12" width="2" height="1" fill="#0B2524" />
    </svg>
  );
}

export function PixelHeroMascot() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 h-24 sm:w-28 sm:h-28 pixelated drop-shadow-[0_6px_0_rgba(11,37,36,0.12)]"
      role="img"
      aria-label="Maskot piksel kalkulator Awsaccounting"
    >
      {/* Floating Top Spark Pixels */}
      <rect x="2" y="4" width="2" height="2" fill="#5EEAD4" />
      <rect x="24" y="3" width="2" height="2" fill="#0D9488" />
      <rect x="13" y="1" width="2" height="1" fill="#0D9488" />

      {/* Antenna / Coin Crown */}
      <rect x="11" y="3" width="6" height="1" fill="#0B2524" />
      <rect x="10" y="4" width="1" height="2" fill="#0B2524" />
      <rect x="17" y="4" width="1" height="2" fill="#0B2524" />
      <rect x="11" y="4" width="6" height="2" fill="#5EEAD4" />
      <rect x="13" y="4" width="2" height="1" fill="#FFFFFF" />

      {/* Main Calculator Body Outline */}
      <rect x="6" y="6" width="16" height="1" fill="#0B2524" />
      <rect x="5" y="7" width="1" height="16" fill="#0B2524" />
      <rect x="22" y="7" width="1" height="16" fill="#0B2524" />
      <rect x="6" y="23" width="16" height="1" fill="#0B2524" />

      {/* Body Fill */}
      <rect x="6" y="7" width="16" height="16" fill="#0D9488" />
      {/* Top Bevel */}
      <rect x="6" y="7" width="16" height="1" fill="#5EEAD4" />

      {/* Screen Frame */}
      <rect x="8" y="9" width="12" height="7" fill="#0B2524" />
      <rect x="9" y="10" width="10" height="5" fill="#E6F7F5" />
      {/* Cute Eyes & Expression */}
      <rect x="10" y="11" width="2" height="2" fill="#0B2524" />
      <rect x="16" y="11" width="2" height="2" fill="#0B2524" />
      <rect x="10" y="11" width="1" height="1" fill="#5EEAD4" />
      <rect x="16" y="11" width="1" height="1" fill="#5EEAD4" />
      <rect x="13" y="13" width="2" height="1" fill="#0D9488" />

      {/* Keypad Grid */}
      <rect x="8" y="17" width="3" height="2" fill="#FFFFFF" />
      <rect x="12" y="17" width="3" height="2" fill="#FFFFFF" />
      <rect x="16" y="17" width="4" height="2" fill="#5EEAD4" />

      <rect x="8" y="20" width="3" height="2" fill="#FFFFFF" />
      <rect x="12" y="20" width="3" height="2" fill="#FFFFFF" />
      <rect x="16" y="20" width="4" height="2" fill="#0B2524" />
      <rect x="17" y="20" width="2" height="1" fill="#5EEAD4" />

      {/* Little Pixel Arms */}
      <rect x="3" y="14" width="2" height="2" fill="#0B2524" />
      <rect x="4" y="14" width="1" height="2" fill="#5EEAD4" />
      <rect x="23" y="14" width="2" height="2" fill="#0B2524" />
      <rect x="23" y="14" width="1" height="2" fill="#5EEAD4" />

      {/* Little Pixel Feet */}
      <rect x="8" y="24" width="3" height="2" fill="#0B2524" />
      <rect x="17" y="24" width="3" height="2" fill="#0B2524" />
    </svg>
  );
}

export function PixelIslandLeft() {
  return (
    <svg
      viewBox="0 0 32 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-28 h-16 pixelated opacity-95"
      aria-hidden="true"
    >
      {/* Cloud */}
      <rect x="4" y="2" width="8" height="2" fill="#E6F7F5" />
      <rect x="6" y="1" width="4" height="1" fill="#5EEAD4" />
      {/* Pixel Coin */}
      <rect x="20" y="3" width="4" height="4" fill="#0B2524" />
      <rect x="21" y="4" width="2" height="2" fill="#5EEAD4" />
      {/* Mint Hill */}
      <rect x="6" y="9" width="12" height="3" fill="#5EEAD4" />
      <rect x="8" y="7" width="8" height="2" fill="#5EEAD4" />
      <rect x="10" y="6" width="4" height="1" fill="#0D9488" />
      {/* Island Base */}
      <rect x="3" y="12" width="24" height="2" fill="#0B2524" />
      <rect x="4" y="12" width="22" height="1" fill="#0D9488" />
      <rect x="6" y="14" width="18" height="2" fill="#0D9488" />
      <rect x="10" y="16" width="10" height="2" fill="#0B2524" />
    </svg>
  );
}

export function PixelIslandRight() {
  return (
    <svg
      viewBox="0 0 32 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-28 h-16 pixelated opacity-95"
      aria-hidden="true"
    >
      {/* Bar Chart Pixel Emblem */}
      <rect x="9" y="7" width="2" height="5" fill="#0D9488" />
      <rect x="13" y="5" width="2" height="7" fill="#5EEAD4" />
      <rect x="17" y="3" width="2" height="9" fill="#0B2524" />
      {/* Sparkle */}
      <rect x="24" y="3" width="2" height="2" fill="#5EEAD4" />
      <rect x="4" y="5" width="2" height="2" fill="#0D9488" />
      {/* Island Base */}
      <rect x="5" y="12" width="22" height="2" fill="#0B2524" />
      <rect x="6" y="12" width="20" height="1" fill="#5EEAD4" />
      <rect x="8" y="14" width="16" height="2" fill="#0D9488" />
      <rect x="11" y="16" width="10" height="2" fill="#0B2524" />
    </svg>
  );
}

export function SteppedPixelDivider() {
  return (
    <div className="relative w-full overflow-hidden bg-hero-grid pt-6" aria-hidden="true">
      {/* Scattered 4px-6px accent pixels */}
      <div className="max-w-6xl mx-auto relative h-6">
        <span className="absolute left-[8%] top-1 w-1.5 h-1.5 bg-[#0D9488]" />
        <span className="absolute left-[18%] top-3 w-1 h-1 bg-[#5EEAD4]" />
        <span className="absolute left-[31%] top-0 w-1.5 h-1.5 bg-[#0B2524]" />
        <span className="absolute left-[46%] top-2 w-1 h-1 bg-[#0D9488]" />
        <span className="absolute left-[63%] top-1 w-1.5 h-1.5 bg-[#5EEAD4]" />
        <span className="absolute left-[79%] top-3 w-1.5 h-1.5 bg-[#0D9488]" />
        <span className="absolute left-[91%] top-0 w-1 h-1 bg-[#0B2524]" />
      </div>

      {/* Stepped staircase pixel wave SVG */}
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-12 block pixelated"
      >
        {/* Jade shadow highlight step */}
        <path
          d="M0 24 H90 V12 H180 V24 H270 V12 H360 V0 H450 V12 H540 V24 H630 V12 H720 V0 H810 V12 H900 V24 H990 V12 H1080 V0 H1170 V12 H1260 V24 H1350 V12 H1440 V48 H0 Z"
          fill="#5EEAD4"
        />
        {/* Primary Emerald Teal step */}
        <path
          d="M0 32 H90 V20 H180 V32 H270 V20 H360 V8 H450 V20 H540 V32 H630 V20 H720 V8 H810 V20 H900 V32 H990 V20 H1080 V8 H1170 V20 H1260 V32 H1350 V20 H1440 V48 H0 Z"
          fill="#0D9488"
        />
      </svg>
    </div>
  );
}
