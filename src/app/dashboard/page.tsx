"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LiveRadarMap } from "@/components/live-radar-map";
import { ModalPortal } from "@/components/modal-portal";
import {
  ShipHullIcon,
  SosBeaconIcon,
  WeatherWaveIcon,
} from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import { formatCoords } from "@/lib/simulation-data";
import type { VesselStatus } from "@/lib/types";

function RadarDashboardContent() {
  const searchParams = useSearchParams();
  const {
    vessels,
    weatherScenario,
    nudgeFleetTelemetry,
    sosAlerts,
    triggerSimulatedSos,
    acknowledgeSos,
    resolveSos,
  } = useOceanic();

  const [manualVesselId, setManualVesselId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"semua" | VesselStatus>(
    "semua"
  );
  const [viewMode, setViewMode] = useState<"ready" | "loading" | "error">("ready");
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosTargetVesselId, setSosTargetVesselId] = useState("v-samudra-04");
  const [sosReasonInput, setSosReasonInput] = useState(
    "Kebocoran pipa pendingin mesin induk di tengah alur pelayaran"
  );
  const [responseNotes, setResponseNotes] = useState<Record<string, string>>({});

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
    const matchStatus = statusFilter === "semua" || v.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.captain.toLowerCase().includes(q) ||
      v.wppZone.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  function simulateLoadingCheck() {
    setViewMode("loading");
    window.setTimeout(() => setViewMode("ready"), 650);
  }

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
      {/* Header Halaman berfokus pada keputusan keselamatan armada */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
            Pemantauan Armada & Peringatan Dini SOS
          </h1>
          <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
            Lacak titik koordinat kapal, prakiraan cuaca maritim, serta tanggapi sinyal bahaya dari aplikasi Flutter Nahkoda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSosModalOpen(true)}
            className="min-h-[44px] px-4 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 ocean-ease transition-colors"
          >
            <SosBeaconIcon className="w-4 h-4" />
            <span>Simulasi Terima Sinyal SOS</span>
          </button>

          <button
            type="button"
            onClick={simulateLoadingCheck}
            className="min-h-[44px] px-4 rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-xs sm:text-sm font-semibold text-[var(--ocean-text)]"
          >
            Segarkan Telemetri
          </button>

          <button
            type="button"
            onClick={() =>
              setViewMode((m) => (m === "error" ? "ready" : "error"))
            }
            className="min-h-[44px] px-3.5 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-xs font-semibold text-[var(--ocean-text-muted)]"
          >
            {viewMode === "error" ? "Pulihkan Koneksi" : "Uji Gangguan Koneksi"}
          </button>
        </div>
      </div>

      {/* State Error & Loading (R-27) */}
      {viewMode === "error" && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] p-6 space-y-3"
        >
          <h2 className="text-base font-bold text-[var(--ocean-danger)]">
            Koneksi Server Telemetri Flutter Terputus (Simulasi Error)
          </h2>
          <p className="text-sm text-[var(--ocean-text)]">
            Sistem gagal menerima aliran koordinat AIS dan pembaruan cuaca maritim. Koordinat terakhir tetap tersimpan pada cache lokal.
          </p>
          <button
            type="button"
            onClick={() => setViewMode("ready")}
            className="min-h-[44px] px-5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold"
          >
            Hubungkan Ulang Stream Telemetri
          </button>
        </div>
      )}

      {viewMode === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--ocean-border)] bg-[var(--ocean-surface)] p-8 text-center space-y-2"
        >
          <p className="text-sm font-bold text-[var(--ocean-navy)]">
            Menyinkronkan koordinat radar dan data cuaca BMKG Maritim...
          </p>
          <p className="text-xs text-[var(--ocean-text-muted)]">
            Memperbarui paket telemetri dari {vessels.length} transponder kapal.
          </p>
        </div>
      )}

      {/* Layar Utama Radar + Panel SOS & Detail Cuaca */}
      {viewMode === "ready" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8">
            <LiveRadarMap
              vessels={vessels}
              selectedVesselId={selectedVessel?.id || ""}
              onSelectVessel={setManualVesselId}
              weatherScenario={weatherScenario}
              onNudgeFleet={nudgeFleetTelemetry}
            />
          </div>

          <div className="xl:col-span-4 space-y-5">
            {/* Panel Sinyal SOS Aktif */}
            <section
              aria-labelledby="sos-panel-heading"
              className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SosBeaconIcon className="w-5 h-5 text-[var(--ocean-danger)]" />
                  <h2
                    id="sos-panel-heading"
                    className="text-base font-bold text-[var(--ocean-navy)]"
                  >
                    Antrean Darurat SOS
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)]">
                  {activeAlerts.length} Terbuka
                </span>
              </div>

              {activeAlerts.length === 0 ? (
                <div className="p-4 rounded-xl bg-[var(--ocean-success-bg)] border border-[var(--ocean-success-border)] text-[var(--ocean-success)] text-xs space-y-1">
                  <p className="font-bold">Seluruh Armada dalam Kondisi Aman</p>
                  <p>
                    Tidak ada sinyal SOS yang belum tertangani. Gunakan tombol Simulasi Terima Sinyal SOS di atas untuk menguji alur respons darurat.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {activeAlerts.map((alert) => (
                    <li
                      key={alert.id}
                      className="p-4 rounded-xl border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[var(--ocean-danger)]">
                            {alert.vesselName}
                          </p>
                          <p className="text-xs font-mono text-[var(--ocean-text)] mt-0.5">
                            {formatCoords(alert.lat, alert.lng)}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#B91C1C] text-white">
                          {alert.state === "aktif" ? "SOS AKTIF" : "DITANGANI"}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--ocean-text)] leading-relaxed">
                        {alert.reason}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ocean-text-muted)]">
                        <span>Nahkoda: {alert.captain}</span>
                        <span>Awak: {alert.crewOnBoard} org</span>
                        <span>Baterai AIS: {alert.batteryPercent}%</span>
                      </div>

                      {alert.state === "aktif" ? (
                        <div className="space-y-2 pt-1">
                          <label htmlFor={`note-${alert.id}`} className="sr-only">
                            Catatan tindakan tim SAR
                          </label>
                          <input
                            id={`note-${alert.id}`}
                            type="text"
                            placeholder="Instruksi respon (mis. Kirim kapal tunda Benoa)"
                            value={responseNotes[alert.id] || ""}
                            onChange={(e) =>
                              setResponseNotes((prev) => ({
                                ...prev,
                                [alert.id]: e.target.value,
                              }))
                            }
                            className="w-full min-h-[38px] px-3 rounded-lg border border-[var(--ocean-danger-border)] bg-[var(--ocean-surface)] text-xs text-[var(--ocean-text)]"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setManualVesselId(alert.vesselId)}
                              className="min-h-[38px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-bold text-[var(--ocean-navy)]"
                            >
                              Fokus Radar
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                acknowledgeSos(
                                  alert.id,
                                  responseNotes[alert.id] ||
                                    "Koordinat diteruskan ke Basarnas & kapal terdekat."
                                )
                              }
                              className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold"
                            >
                              Konfirmasi Respon SAR
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1">
                          <p className="text-xs font-medium text-[var(--ocean-text)] bg-[var(--ocean-surface)] px-3 py-2 rounded-lg border border-[var(--ocean-border)]">
                            Tindakan: {alert.responseNote}
                          </p>
                          <button
                            type="button"
                            onClick={() => resolveSos(alert.id)}
                            className="w-full min-h-[38px] rounded-lg bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                          >
                            Tandai Kapal Sudah Aman (Selesai)
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Detail Cuaca Maritim & Telemetri Kapal Terpilih */}
            {selectedVessel && (
              <section
                aria-labelledby="selected-vessel-heading"
                className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ocean-teal)]">
                      Inspektur Kapal Terpilih
                    </p>
                    <h2
                      id="selected-vessel-heading"
                      className="text-lg font-bold text-[var(--ocean-navy)] mt-0.5"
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
                  <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                    <span className="text-[var(--ocean-text-muted)] block">
                      Titik Koordinat
                    </span>
                    <span className="font-mono font-bold text-[var(--ocean-text)] mt-0.5 block">
                      {formatCoords(selectedVessel.lat, selectedVessel.lng)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                    <span className="text-[var(--ocean-text-muted)] block">
                      Laju & Haluan
                    </span>
                    <span className="font-mono font-bold text-[var(--ocean-text)] mt-0.5 block tabular-nums">
                      {selectedVessel.speedKnots} kn | {selectedVessel.headingDeg}°
                    </span>
                  </div>
                </div>

                {/* Cuaca Maritim Lokasi Kapal */}
                <div className="p-3.5 rounded-xl border border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <WeatherWaveIcon className="w-4 h-4 text-[var(--ocean-blue)]" />
                      <span className="text-xs font-bold text-[var(--ocean-navy)]">
                        Cuaca Maritim Lokasi
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        selectedVessel.weather.zoneStatus === "aman"
                          ? "bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]"
                          : selectedVessel.weather.zoneStatus === "waspada"
                          ? "bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)]"
                          : "bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)]"
                      }`}
                    >
                      Zona{" "}
                      {selectedVessel.weather.zoneStatus === "aman"
                        ? "Aman"
                        : selectedVessel.weather.zoneStatus === "waspada"
                        ? "Waspada"
                        : "Bahaya"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                    <div>
                      <span className="text-[var(--ocean-text-muted)] block">
                        Angin
                      </span>
                      <span className="font-bold">
                        {selectedVessel.weather.windKnots} kt
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--ocean-text-muted)] block">
                        Gelombang
                      </span>
                      <span className="font-bold">
                        {selectedVessel.weather.waveMeters} m
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--ocean-text-muted)] block">
                        Jarak Pandang
                      </span>
                      <span className="font-bold">
                        {selectedVessel.weather.visibilityKm} km
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--ocean-text-muted)] leading-relaxed">
                    {selectedVessel.weather.conditionLabel}:{" "}
                    {selectedVessel.weather.advisory}
                  </p>
                </div>

                {/* Cadangan BBM & Pendingin Palka */}
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>Bahan Bakar Solar</span>
                      <span className="font-mono tabular-nums">
                        {selectedVessel.fuelPercent}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--ocean-surface-alt)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#036EF8]"
                        style={{ width: `${selectedVessel.fuelPercent}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>Pengawetan & Es Palka</span>
                      <span className="font-mono tabular-nums">
                        {selectedVessel.iceHoldPercent}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--ocean-surface-alt)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#3499A6]"
                        style={{ width: `${selectedVessel.iceHoldPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <Link
                  href="/dashboard/kelayakan"
                  className="w-full min-h-[42px] rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center justify-center text-xs font-bold text-[var(--ocean-navy)]"
                >
                  Periksa Dokumen Kesiapan Melaut
                </Link>
              </section>
            )}
          </div>
        </div>
      )}

      {/* Tabel Armada Aktif dengan Pencarian & Empty State (R-27) */}
      <section
        aria-labelledby="fleet-table-heading"
        className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] shadow-[var(--ocean-shadow)] overflow-hidden"
      >
        <div className="p-5 border-b border-[var(--ocean-border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2
              id="fleet-table-heading"
              className="text-base font-bold text-[var(--ocean-navy)]"
            >
              Daftar Telemetri Armada Simulasi ({filteredVessels.length} Kapal)
            </h2>
            <p className="text-xs text-[var(--ocean-text-muted)]">
              Klik baris kapal untuk memindahkan fokus peta radar dan panel cuaca.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div>
              <label htmlFor="vessel-search" className="sr-only">
                Cari kapal atau zona tangkap
              </label>
              <input
                id="vessel-search"
                type="search"
                placeholder="Cari kapal, nahkoda, WPP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[42px] w-full sm:w-56 px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="vessel-status-filter" className="sr-only">
                Saring status kapal
              </label>
              <select
                id="vessel-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "semua" | VesselStatus)
                }
                className="h-[42px] py-1.5 px-3 leading-normal rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs sm:text-sm font-semibold"
              >
                <option value="semua">Semua Status</option>
                <option value="berlayar">Sedang Berlayar</option>
                <option value="darurat_sos">Darurat SOS</option>
                <option value="siap_berangkat">Siap Berangkat</option>
              </select>
            </div>
          </div>
        </div>

        {filteredVessels.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <ShipHullIcon className="w-8 h-8 mx-auto text-[var(--ocean-text-muted)]" />
            <p className="text-sm font-bold text-[var(--ocean-navy)]">
              Tidak ada kapal yang cocok dengan filter saat ini
            </p>
            <p className="text-xs text-[var(--ocean-text-muted)]">
              Kata kunci &quot;{searchQuery || statusFilter}&quot; tidak ditemukan pada daftar armada simulasi.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("semua");
              }}
              className="min-h-[40px] px-4 rounded-full bg-[#1F2F6B] text-white text-xs font-bold"
            >
              Reset Filter Armada
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] text-[11px] uppercase tracking-wider text-[var(--ocean-text-muted)]">
                  <th className="py-3 px-4 font-bold">Kapal & Nahkoda</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Koordinat Terakhir</th>
                  <th className="py-3 px-4 font-bold">Zona Tangkap</th>
                  <th className="py-3 px-4 font-bold">Cuaca & Gelombang</th>
                  <th className="py-3 px-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ocean-border)]">
                {filteredVessels.map((v) => {
                  const isFocused = v.id === selectedVessel?.id;
                  return (
                    <tr
                      key={v.id}
                      className={`ocean-ease transition-colors ${
                        isFocused
                          ? "bg-[var(--ocean-blue-soft)]/60"
                          : "hover:bg-[var(--ocean-surface-hover)]"
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-[var(--ocean-navy)]">
                          {v.name}
                        </p>
                        <p className="text-xs text-[var(--ocean-text-muted)]">
                          {v.captain} | {v.callSign}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">{statusBadge(v.status)}</td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {formatCoords(v.lat, v.lng)}
                      </td>
                      <td className="py-3.5 px-4 text-xs">{v.wppZone}</td>
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-semibold">
                          {v.weather.windKnots} kt, {v.weather.waveMeters} m
                        </span>
                        <span className="block text-[var(--ocean-text-muted)]">
                          {v.weather.conditionLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setManualVesselId(v.id)}
                          className="min-h-[36px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[#1F2F6B] hover:text-white text-xs font-bold ocean-ease transition-colors"
                        >
                          {isFocused ? "Terpilih" : "Fokus Radar"}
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

      {/* Modal Simulasi Pemicu SOS */}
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
                Simulasi Terima Sinyal SOS dari Flutter
              </h2>
              <p className="text-xs text-[var(--ocean-text-muted)]">
                Menguji penerima notifikasi darurat saat tombol SOS ditekan pada perangkat seluler nahkoda di laut.
              </p>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="sos-vessel-select"
                    className="block text-xs font-bold mb-1"
                  >
                    Pilih Kapal Pengirim SOS
                  </label>
                  <select
                    id="sos-vessel-select"
                    value={sosTargetVesselId}
                    onChange={(e) => setSosTargetVesselId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm"
                  >
                    {vessels.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.captain})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sos-reason-input"
                    className="block text-xs font-bold mb-1"
                  >
                    Keterangan Kejadian Darurat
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
                  className="min-h-[44px] px-4 rounded-full border border-[var(--ocean-border)] text-sm font-semibold"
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
                  className="min-h-[44px] px-5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold"
                >
                  Kirim Sinyal SOS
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
          Memuat peta radar maritim Oceanic Sails...
        </div>
      }
    >
      <RadarDashboardContent />
    </Suspense>
  );
}
