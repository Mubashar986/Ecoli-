"use client";

import React from "react";

interface EcoliLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function EcoliLogo({ size = 28, showWordmark = true, className = "" }: EcoliLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className="relative inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 ring-1 ring-white/15 shadow-[0_0_20px_rgba(56,189,248,0.28)]"
        style={{ width: size, height: size }}
      >
        <img
          src="/ecoli-logo.jpg"
          alt="Ecoli logo"
          width={size}
          height={size}
          className="w-full h-full object-cover"
        />
      </span>
      {showWordmark && (
        <span className="font-bold tracking-tight text-white text-[1.15rem] leading-none">
          Ecoli
        </span>
      )}
    </span>
  );
}
