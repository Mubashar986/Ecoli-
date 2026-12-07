"use client";

import React from "react";

interface IconProps {
  className?: string;
}

// Bespoke geometric scientific icons for Ecoli (1.6px architectural stroke weight)
export function IconFeed({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="4" y="3.5" width="16" height="17" rx="3.5" />
      <path d="M8.5 9.5h7M8.5 13.5h4.5" />
      <circle cx="15.5" cy="14" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconVoyage({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="4.5" />
      <ellipse cx="12" cy="12" rx="10" ry="3.8" transform="rotate(-24 12 12)" />
    </svg>
  );
}

export function IconTutor({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3.5L14.2 9.2L20 11.5L14.2 13.8L12 19.5L9.8 13.8L4 11.5L9.8 9.2L12 3.5Z" />
    </svg>
  );
}

export function IconSky({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="6" cy="16" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="12" cy="8" r="2" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="13.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M7.2 14.6L10.8 9.4M13.5 9.2L17.2 12.4" strokeDasharray="2 2" />
    </svg>
  );
}

export function IconStudio({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 16c2.5-8 5.5-8 8 0s5.5 8 8 0" />
      <line x1="3" y1="12" x2="21" y2="12" strokeOpacity="0.35" strokeDasharray="2 2" />
    </svg>
  );
}

export function IconProfile({ className = "w-[18px] h-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5.5 19.5c1.2-3.4 3.6-5 6.5-5s5.3 1.6 6.5 5" />
    </svg>
  );
}
