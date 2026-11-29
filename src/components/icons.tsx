import React from "react";

interface IconProps {
  className?: string;
}

export function RadarIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" />
      <path d="M12 12L17.5 6.5" stroke="#036EF8" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.7" fill="#3499A6" />
    </svg>
  );
}

export function SosBeaconIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.5L21 19.5H3L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M12 9.5V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="16.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function LedgerTaxIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="4"
        y="3.5"
        width="16"
        height="17"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M8 8.5H16" stroke="#3499A6" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8 12.5H13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M8 16.5H11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="15.5" cy="15.5" r="2.2" fill="#036EF8" fillOpacity="0.25" stroke="#036EF8" strokeWidth="1.4" />
    </svg>
  );
}

export function ClearanceSealIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3L19 6V11.5C19 16.1 16 19.8 12 21C8 19.8 5 16.1 5 11.5V6L12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#3499A6"
        fillOpacity="0.14"
      />
      <path
        d="M9 12.2L11.2 14.4L15.4 9.8"
        stroke="#036EF8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FlutterSyncIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="4.5" width="7.5" height="15" rx="1.8" stroke="currentColor" strokeWidth="1.7" />
      <path d="M6.5 16.5H8" stroke="#3499A6" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 8.5H19.5M19.5 8.5L17 6M19.5 8.5L17 11" stroke="#036EF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 15.5H13.5M13.5 15.5L16 13M13.5 15.5L16 18" stroke="#3499A6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AnchorIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5V19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 10.5H15.5" stroke="#3499A6" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M5.5 14.5C5.5 17.8 8.4 20 12 20C15.6 20 18.5 17.8 18.5 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WeatherWaveIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 14.5C5.5 13 7.5 13 9 14.5C10.5 16 12.5 16 14 14.5C15.5 13 17.5 13 19 14.5"
        stroke="#036EF8"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M4 18.5C5.5 17 7.5 17 9 18.5C10.5 20 12.5 20 14 18.5C15.5 17 17.5 17 19 18.5"
        stroke="#3499A6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M6.5 10.5C6.5 8 8.5 6 11 6C12.9 6 14.5 7.2 15.1 8.8C15.6 8.6 16.1 8.5 16.7 8.5C18.5 8.5 20 9.9 20 11.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ShipHullIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 12V6.5C6 5.7 6.7 5 7.5 5H16.5C17.3 5 18 5.7 18 6.5V12"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path d="M9.5 8.5H14.5" stroke="#3499A6" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M3.5 13.5L12 10.5L20.5 13.5L18.5 19.2C18.2 19.7 17.7 20 17.1 20H6.9C6.3 20 5.8 19.7 5.5 19.2L3.5 13.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="#036EF8"
        fillOpacity="0.14"
      />
    </svg>
  );
}

export function SunIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="#F5C52B" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.5V4.8M12 19.2V21.5M2.5 12H4.8M19.2 12H21.5M5.3 5.3L6.9 6.9M17.1 17.1L18.7 18.7M18.7 5.3L17.1 6.9M6.9 17.1L5.3 18.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5A8 8 0 1 0 19.5 14.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </svg>
  );
}

export function MenuIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 7H20M4 12H16M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PrinterIcon({ className = "w-4 h-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7 8V4H17V8" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="8" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="7" y="13" width="10" height="7" fill="var(--ocean-surface)" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
