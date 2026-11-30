"use client";

import React, { useState } from "react";
import type { Vessel, WeatherScenario } from "@/lib/types";
import { formatCoords } from "@/lib/simulation-data";

interface LiveRadarMapProps {
  vessels: Vessel[];
  selectedVesselId: string;
  onSelectVessel: (id: string) => void;
  weatherScenario: WeatherScenario;
  onChangeWeather: (scenario: WeatherScenario) => void;
}

export function LiveRadarMap({
  vessels,
  selectedVesselId,
  onSelectVessel,
  weatherScenario,
  onChangeWeather,
}: LiveRadarMapProps) {
  const [radarRunning, setRadarRunning] = useState(true);
  const [zoom, setZoom] = useState<1 | 1.35 | 1.7>(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showTrails, setShowTrails] = useState(true);

  const selectedVessel =
    vessels.find((v) => v.id === selectedVesselId) ?? vessels[0];

  function focusSelectedOnRadar() {
    if (!selectedVessel) return;
    if (zoom === 1) setZoom(1.35);
    setPanOffset({
      x: (500 - selectedVessel.chartX) * 0.45,
      y: (300 - selectedVessel.chartY) * 0.45,
    });
  }

  function resetView() {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  }

  return (
    <div className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] overflow-hidden shadow-[var(--ocean-shadow)]">
      {/* Header Peta Radar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--ocean-border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--ocean-navy)]">
            Peta Radar & Cuaca Maritim
          </h2>
          <p className="text-xs text-[var(--ocean-text-muted)]">
            Pilih kapal pada peta untuk melihat koordinat dan kondisi laut.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="radar-weather-select" className="sr-only">
            Kondisi Cuaca Maritim
          </label>
          <select
            id="radar-weather-select"
            value={weatherScenario}
            onChange={(e) => onChangeWeather(e.target.value as WeatherScenario)}
            className="h-[38px] py-1 px-2.5 leading-normal rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-semibold text-[var(--ocean-text)]"
          >
            <option value="normal">Cuaca: Normal</option>
            <option value="monsoon">Cuaca: Angin Muson</option>
            <option value="storm_south">Cuaca: Badai Selatan</option>
          </select>

          <button
            type="button"
            onClick={() => setRadarRunning((r) => !r)}
            aria-pressed={!radarRunning}
            className="min-h-[38px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-xs font-bold text-[var(--ocean-navy)] ocean-ease transition-colors"
          >
            {radarRunning ? "Jeda Radar" : "Putar Radar"}
          </button>
        </div>
      </div>

      {/* Kanvas Peta Radar */}
      <div
        className={`relative w-full aspect-[16/10] sm:aspect-[16/9] bg-[var(--ocean-radar-bg)] overflow-hidden select-none ${
          radarRunning ? "" : "radar-paused"
        }`}
      >
        <svg
          viewBox="0 0 1000 600"
          className="w-full h-full block"
          role="img"
          aria-label="Peta radar maritim kepulauan Indonesia"
        >
          <defs>
            <radialGradient id="radar-glow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#036EF8" stopOpacity="0.16" />
              <stop offset="65%" stopColor="#3499A6" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#071122" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radar-sweep-cone" x1="50%" y1="50%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3499A6" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#036EF8" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="1000" height="600" fill="var(--ocean-radar-bg)" />
          <circle cx="500" cy="300" r="340" fill="url(#radar-glow)" />

          <g
            style={{
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
              transformOrigin: "500px 300px",
              transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {/* Siluet kepulauan Indonesia */}
            <g fill="#16325C" stroke="#3499A6" strokeOpacity="0.5" strokeWidth="1.4">
              <path d="M95 145 L175 185 L235 275 L278 350 L248 372 L188 300 L125 220 Z" />
              <path d="M292 388 L410 398 L475 415 L470 434 L365 426 L288 410 Z" />
              <path d="M485 418 L528 422 L532 436 L488 432 Z" />
              <path d="M548 422 L625 426 L622 440 L546 436 Z" />
              <path d="M360 175 L465 148 L520 198 L508 286 L430 302 L366 266 Z" />
              <path d="M582 182 L658 175 L664 198 L624 218 L645 268 L612 312 L578 292 L588 242 Z" />
              <path d="M722 175 L752 192 L744 238 L716 226 Z" />
              <path d="M815 215 L915 232 L925 320 L842 308 L806 258 Z" />
            </g>

            {/* Zona Cuaca */}
            <ellipse
              cx="555"
              cy="478"
              rx={weatherScenario === "storm_south" ? 230 : weatherScenario === "monsoon" ? 165 : 110}
              ry={weatherScenario === "storm_south" ? 76 : weatherScenario === "monsoon" ? 56 : 40}
              fill="#DC2626"
              fillOpacity={weatherScenario === "normal" ? 0.14 : 0.25}
              stroke="#F87171"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            {weatherScenario !== "normal" && (
              <ellipse
                cx="610"
                cy="300"
                rx="105"
                ry="62"
                fill="#F59E0B"
                fillOpacity="0.16"
                stroke="#FBBF24"
                strokeOpacity="0.65"
                strokeWidth="1.4"
                strokeDasharray="5 4"
              />
            )}

            {/* Lingkaran jangkauan radar */}
            <g stroke="var(--ocean-radar-ring)" fill="none" strokeWidth="1.2">
              <circle cx="500" cy="300" r="95" />
              <circle cx="500" cy="300" r="190" />
              <circle cx="500" cy="300" r="285" />
            </g>

            {/* Sapuan Radar */}
            <g className="animate-radar-sweep" style={{ transformOrigin: "500px 300px" }}>
              <path
                d="M500 300 L500 15 A285 285 0 0 1 735 138 Z"
                fill="url(#radar-sweep-cone)"
              />
              <line
                x1="500"
                y1="300"
                x2="500"
                y2="15"
                stroke="#5BB8C4"
                strokeWidth="1.6"
                strokeOpacity="0.85"
              />
            </g>

            {/* Marker Kapal */}
            {vessels.map((vessel) => {
              const isSelected = vessel.id === selectedVessel?.id;
              const isSos = vessel.status === "darurat_sos";
              const isWarn = vessel.weather.zoneStatus === "waspada";
              const markerColor = isSos
                ? "#EF4444"
                : vessel.status === "siap_berangkat"
                ? "#F5C52B"
                : isWarn
                ? "#F59E0B"
                : "#38BDF8";
              const trailPoints = vessel.trail.map((p) => `${p.x},${p.y}`).join(" ");

              return (
                <g key={vessel.id}>
                  {showTrails && vessel.trail.length > 1 && (
                    <polyline
                      points={trailPoints}
                      fill="none"
                      stroke={markerColor}
                      strokeOpacity={isSelected ? 0.9 : 0.45}
                      strokeWidth={isSelected ? 2.4 : 1.5}
                      strokeDasharray="4 3"
                    />
                  )}

                  {isSos && (
                    <circle
                      cx={vessel.chartX}
                      cy={vessel.chartY}
                      r="18"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="2.5"
                      className="animate-sos-ping"
                      style={{ transformOrigin: `${vessel.chartX}px ${vessel.chartY}px` }}
                    />
                  )}

                  {isSelected && (
                    <circle
                      cx={vessel.chartX}
                      cy={vessel.chartY}
                      r="16"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                      strokeDasharray="3 3"
                    />
                  )}

                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`Pilih ${vessel.name}, posisi ${formatCoords(vessel.lat, vessel.lng)}`}
                    onClick={() => onSelectVessel(vessel.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectVessel(vessel.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle cx={vessel.chartX} cy={vessel.chartY} r="18" fill="transparent" />
                    <g transform={`translate(${vessel.chartX}, ${vessel.chartY}) rotate(${vessel.headingDeg})`}>
                      <polygon
                        points="0,-10 7,8 0,4 -7,8"
                        fill={markerColor}
                        stroke="#FFFFFF"
                        strokeWidth="1.4"
                      />
                    </g>
                    <g transform={`translate(${vessel.chartX + 12}, ${vessel.chartY - 8})`}>
                      <rect
                        x="-2"
                        y="-10"
                        width={vessel.name.length * 6.1 + 10}
                        height="16"
                        rx="4"
                        fill={isSos ? "#991B1B" : "#0B1426"}
                        fillOpacity="0.86"
                        stroke={isSelected ? "#60A5FA" : "transparent"}
                        strokeWidth="1"
                      />
                      <text x="3" y="1.5" fill="#F8FAFC" fontSize="9.5" fontWeight="700">
                        {vessel.name}
                      </text>
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bar Kontrol Ringkas & Legenda */}
      <div className="px-4 sm:px-5 py-2.5 bg-[#0A1933] text-slate-100 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => (z === 1 ? 1.35 : 1.7))}
            aria-label="Perbesar radar"
            className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-700 hover:bg-white/15 text-sm font-bold"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => (z === 1.7 ? 1.35 : 1))}
            aria-label="Perkecil radar"
            className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-700 hover:bg-white/15 text-sm font-bold"
          >
            -
          </button>
          <button
            type="button"
            onClick={focusSelectedOnRadar}
            className="min-h-[36px] px-3 rounded-lg border border-slate-700 hover:bg-white/15 text-xs font-semibold"
          >
            Fokus Kapal
          </button>
          <button
            type="button"
            onClick={resetView}
            className="min-h-[36px] px-3 rounded-lg border border-slate-700 hover:bg-white/15 text-xs font-semibold"
          >
            Reset
          </button>
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs min-h-[36px]">
          <input
            type="checkbox"
            checked={showTrails}
            onChange={(e) => setShowTrails(e.target.checked)}
            className="accent-[#38BDF8]"
          />
          <span>Tampilkan Jejak Rute</span>
        </label>
      </div>

      <div className="px-4 sm:px-5 py-2.5 bg-[var(--ocean-surface-alt)] border-t border-[var(--ocean-border)] flex flex-wrap items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
          Aman
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
          Waspada
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" aria-hidden="true" />
          Darurat SOS
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F5C52B]" aria-hidden="true" />
          Siap Berangkat
        </span>
      </div>
    </div>
  );
}
