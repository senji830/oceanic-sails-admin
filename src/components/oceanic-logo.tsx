"use client";

import React from "react";

interface OceanicLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
  spinningHint?: boolean;
}

const SIZE_MAP = {
  sm: 36,
  md: 46,
  lg: 68,
};

/**
 * Logo kompas maritim Oceanic Sails yang diadaptasi dari identitas visual
 * perusahaan (kompas delapan arah, gelombang biru laut, kepulauan, matahari, dan bulan)
 * dengan transisi jarum kompas organik.
 */
export function OceanicLogo({
  size = "md",
  showWordmark = true,
  subtitle,
  className = "",
  spinningHint = false,
}: OceanicLogoProps) {
  const px = SIZE_MAP[size];

  return (
    <div
      className={`inline-flex items-center gap-3 select-none logo-interactive max-w-full ${className}`}
    >
      <div
        className="relative shrink-0"
        style={{ width: px, height: px }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 120 120"
          width={px}
          height={px}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="oceanic-wave-grad" x1="12" y1="95" x2="105" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1F2F6B" />
              <stop offset="55%" stopColor="#036EF8" />
              <stop offset="100%" stopColor="#3499A6" />
            </linearGradient>
            <linearGradient id="oceanic-cardinal-grad" x1="60" y1="4" x2="60" y2="116" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#036EF8" />
              <stop offset="100%" stopColor="#1F2F6B" />
            </linearGradient>
          </defs>

          {/* Outer compass ring */}
          <circle
            cx="60"
            cy="60"
            r="46"
            stroke="url(#oceanic-wave-grad)"
            strokeWidth="2.6"
          />
          <circle
            cx="60"
            cy="60"
            r="41.5"
            stroke="#3499A6"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Swirling ocean waves (left & bottom-right) */}
          <path
            d="M20 74C16 61 21 47 32 42C27 49 27 59 35 64C29 54 33 41 44 37C39 45 41 56 50 61"
            stroke="#036EF8"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M27 89C34 75 47 71 56 76C48 78 44 85 48 92C56 83 69 83 76 92"
            stroke="url(#oceanic-wave-grad)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M78 96C88 89 96 77 95 65C89 72 82 74 75 70C84 68 89 58 84 49"
            stroke="#3499A6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Stylized archipelago islands */}
          <path
            d="M54 38C59 35 67 36 72 40C68 42 61 42 54 38Z"
            fill="#3499A6"
            fillOpacity="0.82"
          />
          <path
            d="M74 47C79 44 83 48 81 53C78 52 75 50 74 47Z"
            fill="#036EF8"
            fillOpacity="0.72"
          />
          <path
            d="M46 78C54 75 64 76 69 81C63 85 52 84 46 78Z"
            fill="#036EF8"
            fillOpacity="0.76"
          />

          {/* Golden sun & crescent moon top-right */}
          <g className="ocean-ease transition-transform duration-500">
            <path
              d="M80 28L81.7 31.6L85.5 30.2L83.4 33.7L87 35.6L83 36.6L84 40.5L80.6 38.2L77.7 41L78 37L74.2 36.2L77.6 34.1L75.7 30.7L79.3 31.9L80 28Z"
              fill="#F5C52B"
            />
            <path
              d="M91.5 39.5C88.9 39.5 86.8 41.6 86.8 44.2C86.8 46.8 88.9 48.9 91.5 48.9C92.8 48.9 93.9 48.4 94.8 47.5C93.8 47.9 92.6 47.7 91.7 46.9C90.6 45.8 90.6 43.9 91.7 42.7C92.5 41.9 93.7 41.7 94.7 42.1C93.9 40.5 92.8 39.5 91.5 39.5Z"
              fill="#036EF8"
            />
          </g>

          {/* 4 Diagonal minor compass points */}
          <g fill="#FFFFFF" stroke="#036EF8" strokeWidth="1.5" strokeLinejoin="round">
            <polygon points="27,27 33,29 31,35 25,31" />
            <polygon points="93,27 89,33 85,29 89,25" />
            <polygon points="93,93 87,91 89,85 95,89" />
            <polygon points="27,93 31,87 35,91 31,95" />
          </g>

          {/* 4 Major cardinal spikes */}
          <g stroke="url(#oceanic-cardinal-grad)" strokeWidth="1.8" strokeLinejoin="round">
            {/* North */}
            <polygon points="60,4 65,18 60,42 55,18" fill="#FFFFFF" />
            <polygon points="60,4 65,18 60,42" fill="#036EF8" fillOpacity="0.22" />
            {/* South */}
            <polygon points="60,116 65,102 60,78 55,102" fill="#FFFFFF" />
            <polygon points="60,116 65,102 60,78" fill="#1F2F6B" fillOpacity="0.2" />
            {/* West */}
            <polygon points="4,60 18,55 42,60 18,65" fill="#FFFFFF" />
            <polygon points="4,60 18,65 42,60" fill="#036EF8" fillOpacity="0.2" />
            {/* East */}
            <polygon points="116,60 102,55 78,60 102,65" fill="#FFFFFF" />
            <polygon points="116,60 102,65 78,60" fill="#3499A6" fillOpacity="0.25" />
          </g>

          {/* Animated organic inner compass star */}
          <g
            className={`animate-compass-needle ${
              spinningHint ? "rotate-12" : ""
            }`}
          >
            <polygon
              points="60,46 64.5,55.5 74,60 64.5,64.5 60,74 55.5,64.5 46,60 55.5,55.5"
              fill="#FFFFFF"
              stroke="#036EF8"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="60,51 62.6,57.4 69,60 62.6,62.6 60,69 57.4,62.6 51,60 57.4,57.4"
              fill="#036EF8"
            />
            <circle cx="60" cy="60" r="2.2" fill="#F5C52B" />
          </g>
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight min-w-0">
          <div className="flex items-baseline gap-1.5 tracking-tight">
            <span
              className="font-bold text-[var(--ocean-navy)]"
              style={{
                fontSize: size === "sm" ? "1.05rem" : size === "lg" ? "1.5rem" : "1.2rem",
              }}
            >
              Oceanic
            </span>
            <span
              className="font-bold text-[var(--ocean-teal-display)]"
              style={{
                fontSize: size === "sm" ? "1.05rem" : size === "lg" ? "1.5rem" : "1.2rem",
              }}
            >
              Sails
            </span>
          </div>
          {subtitle && (
            <span className="text-[11px] font-medium text-[var(--ocean-text-muted)] leading-snug break-words">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
