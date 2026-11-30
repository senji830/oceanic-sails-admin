"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LiveRadarMap } from "@/components/live-radar-map";
import { ModalPortal } from "@/components/modal-portal";
import { SosBeaconIcon, WeatherWaveIcon } from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import { formatCoords } from "@/lib/simulation-data";
import type { VesselStatus } from "@/lib/types";

function RadarDashboardContent() {
  const searchParams = useSearchParams();
  const {
    vessels,
    weatherScenario,
    setWeatherScenario,
    sosAlerts,
    triggerSimulatedSos,
    acknowledgeSos,
    resolveSos,
  } = useOceanic();

  const [manualVesselId, setManualVesselId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosTargetVesselId, setSosTargetVesselId] = useState("v-samudra-04");
  const [sosReasonInput, setSosReasonInput] = useState(
    "Mesin utama bermasalah di perairan terbuka"
  );

  useEffect(() => {
    if (!sosModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSosModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sosModalOpen]);

  const focusParam = searchParams.get("focus");
  const selectedVessel =
    (manualVesselId && vessels.find((v) => v.id === manualVesselId)) ||
    (focusParam && vessels.find((v) => v.id === focusParam)) ||
    vessels[1] ||
    vessels[0];

  const activeAlerts = sosAlerts.filter((a) => a.state !== "selesai");

  const filteredVessels = vessels.filter((v) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) ||
      v.captain.toLowerCase().includes(q) ||
      v.wppZone.toLowerCase().includes(q)
    );
  });

  function statusBadge(status: VesselStatus) {
    if (status === "darurat_sos") {
      return (
        <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)]">
          SOS Darurat
        </span>
      );
    }
    if (status === "berlayar") {
      return (
        <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)]">
          Berlayar
        </span>
      );
    }
    if (status === "siap_berangkat") {
      return (
        <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)] border border-[var(--ocean-warn-border)]">
          Siap Berangkat
        </span>
      );
    }
    return (
      <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-surface-alt)] text-[var(--ocean-text-muted)]">
        Sandar
      </span>
    );
  }

  return (
    <div className="space-y-6 animate-ocean-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
            Pemantauan Armada & Peringatan SOS
          </h1>
          <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
            Koordinat kapal, kondisi cuaca maritim, dan penerima sinyal darurat SOS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSosModalOpen(true)}
          className="min-h-[42px] px-4 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <SosBeaconIcon className="w-4 h-4" />
          <span>Simulasi Sinyal SOS</span>
        </button>
      </div>

      {/* Radar & Panel SOS + Info Kapal */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <LiveRadarMap
            vessels={vessels}
            selectedVesselId={selectedVessel?.id || ""}
            onSelectVessel={setManualVesselId}
            weatherScenario={weatherScenario}
            onChangeWeather={setWeatherScenario}
          />
        </div>

        <div className="xl:col-span-4 space-y-5">
          {/* Peringatan Dini SOS */}
          <section
            aria-labelledby="sos-panel-heading"
            className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SosBeaconIcon className="w-5 h-5 text-[var(--ocean-danger)]" />
                <h2
                  id="sos-panel-heading"
                  className="text-base font-bold text-[var(--ocean-navy)]"
                >
                  Peringatan Dini SOS
                </h2>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)]">
                {activeAlerts.length} Aktif
              </span>
            </div>

            {activeAlerts.length === 0 ? (
              <p className="p-3.5 rounded-xl bg-[var(--ocean-success-bg)] text-[var(--ocean-success)] text-xs font-semibold">
                Semua kapal berada dalam kondisi aman. Tidak ada sinyal SOS aktif.
              </p>
            ) : (
              <ul className="space-y-3">
                {activeAlerts.map((alert) => (
                  <li
                    key={alert.id}
                    className="p-3.5 rounded-xl border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[var(--ocean-danger)]">
                          {alert.vesselName}
                        </p>
                        <p className="text-xs font-mono text-[var(--ocean-text)]">
                          {formatCoords(alert.lat, alert.lng)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setManualVesselId(alert.vesselId)}
                        className="text-xs font-bold underline text-[var(--ocean-navy)]"
                      >
                        Fokus
                      </button>
                    </div>

                    <p className="text-xs text-[var(--ocean-text)]">
                      {alert.reason}
                    </p>

                    {alert.state === "aktif" ? (
                      <button
                        type="button"
                        onClick={() =>
                          acknowledgeSos(
                            alert.id,
                            "Koordinat darurat telah diteruskan ke tim SAR."
                          )
                        }
                        className="w-full min-h-[38px] rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold"
                      >
                        Konfirmasi Respon SAR
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resolveSos(alert.id)}
                        className="w-full min-h-[38px] rounded-lg bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                      >
                        Tandai Sudah Aman
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Info Kapal Terpilih */}
          {selectedVessel && (
            <section
              aria-labelledby="selected-vessel-heading"
              className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2
                    id="selected-vessel-heading"
                    className="text-base font-bold text-[var(--ocean-navy)]"
                  >
                    {selectedVessel.name}
                  </h2>
                  <p className="text-xs text-[var(--ocean-text-muted)]">
                    {selectedVessel.captain} ({selectedVessel.crewCount} awak)
                  </p>
                </div>
                {statusBadge(selectedVessel.status)}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Koordinat
                  </span>
                  <strong className="font-mono">
                    {formatCoords(selectedVessel.lat, selectedVessel.lng)}
                  </strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Kecepatan
                  </span>
                  <strong className="font-mono tabular-nums">
                    {selectedVessel.speedKnots} knot ({selectedVessel.headingDeg}°)
                  </strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[var(--ocean-navy)]">
                    <WeatherWaveIcon className="w-4 h-4 text-[var(--ocean-blue)]" />
                    Cuaca Setempat
                  </span>
                  <span className="font-bold">
                    {selectedVessel.weather.windKnots} kt | {selectedVessel.weather.waveMeters} m
                  </span>
                </div>
                <p className="text-[var(--ocean-text-muted)]">
                  {selectedVessel.weather.conditionLabel}. {selectedVessel.weather.advisory}
                </p>
              </div>

              <Link
                href="/dashboard/kelayakan"
                className="w-full min-h-[40px] rounded-xl border border-[var(--ocean-border-strong)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center justify-center text-xs font-bold text-[var(--ocean-navy)]"
              >
                Buka Verifikasi Kesiapan Melaut
              </Link>
            </section>
          )}
        </div>
      </div>

      {/* Daftar Armada */}
      <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] shadow-[var(--ocean-shadow)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[var(--ocean-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--ocean-navy)]">
            Daftar Kapal ({filteredVessels.length})
          </h2>
          <div>
            <label htmlFor="vessel-search" className="sr-only">
              Cari kapal atau nahkoda
            </label>
            <input
              id="vessel-search"
              type="search"
              placeholder="Cari kapal atau nahkoda..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[40px] w-full sm:w-64 px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs sm:text-sm"
            />
          </div>
        </div>

        {filteredVessels.length === 0 ? (
          <div className="p-8 text-center space-y-2.5 text-xs">
            <p className="font-bold text-[var(--ocean-navy)]">
              Tidak ada kapal yang sesuai dengan pencarian &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="min-h-[38px] px-4 rounded-full bg-[#1F2F6B] text-white font-bold"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--ocean-text-muted)]">
                  <th className="py-3 px-4 font-bold">Kapal & Nahkoda</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Koordinat</th>
                  <th className="py-3 px-4 font-bold">Cuaca</th>
                  <th className="py-3 px-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ocean-border)]">
                {filteredVessels.map((v) => {
                  const isFocused = v.id === selectedVessel?.id;
                  return (
                    <tr
                      key={v.id}
                      className={
                        isFocused
                          ? "bg-[var(--ocean-blue-soft)]/55"
                          : "hover:bg-[var(--ocean-surface-hover)]"
                      }
                    >
                      <td className="py-3 px-4">
                        <p className="font-bold text-[var(--ocean-navy)]">
                          {v.name}
                        </p>
                        <p className="text-xs text-[var(--ocean-text-muted)]">
                          {v.captain}
                        </p>
                      </td>
                      <td className="py-3 px-4">{statusBadge(v.status)}</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        {formatCoords(v.lat, v.lng)}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {v.weather.windKnots} kt, {v.weather.waveMeters} m ({v.weather.conditionLabel})
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setManualVesselId(v.id)}
                          className="min-h-[36px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[#1F2F6B] hover:text-white text-xs font-bold ocean-ease transition-colors"
                        >
                          {isFocused ? "Terpilih" : "Lihat"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {sosModalOpen && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 print:hidden bg-slate-950/55 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sim-sos-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSosModalOpen(false);
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 shadow-2xl animate-ocean-enter space-y-4">
              <h2
                id="sim-sos-title"
                className="text-lg font-bold text-[var(--ocean-danger)]"
              >
                Simulasi Sinyal SOS
              </h2>
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="sos-vessel-select"
                    className="block text-xs font-bold mb-1"
                  >
                    Pilih Kapal
                  </label>
                  <select
                    id="sos-vessel-select"
                    value={sosTargetVesselId}
                    onChange={(e) => setSosTargetVesselId(e.target.value)}
                    className="w-full h-[42px] py-1.5 px-3 leading-normal rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm"
                  >
                    {vessels.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sos-reason-input"
                    className="block text-xs font-bold mb-1"
                  >
                    Keterangan Kondisi Darurat
                  </label>
                  <textarea
                    id="sos-reason-input"
                    rows={3}
                    value={sosReasonInput}
                    onChange={(e) => setSosReasonInput(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSosModalOpen(false)}
                  className="min-h-[42px] px-4 rounded-full border border-[var(--ocean-border)] text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const created = triggerSimulatedSos(
                      sosTargetVesselId,
                      sosReasonInput.trim() || undefined
                    );
                    setManualVesselId(created.vesselId);
                    setSosModalOpen(false);
                  }}
                  className="min-h-[42px] px-5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold"
                >
                  Kirim SOS
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}

export default function RadarDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--ocean-border)] bg-[var(--ocean-surface)] p-8 text-center text-sm font-semibold text-[var(--ocean-navy)]">
          Memuat peta radar armada...
        </div>
      }
    >
      <RadarDashboardContent />
    </Suspense>
  );
}
