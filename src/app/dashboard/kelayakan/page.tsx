"use client";

import React, { useEffect, useState } from "react";
import { ECertificateSheet } from "@/components/e-certificate-sheet";
import { ModalPortal } from "@/components/modal-portal";
import { OceanicLogo } from "@/components/oceanic-logo";
import { SignaturePad } from "@/components/signature-pad";
import {
  ClearanceSealIcon,
  CloseIcon,
  PrinterIcon,
  WeatherWaveIcon,
} from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import { formatRupiah } from "@/lib/simulation-data";
import type { TechnicalItemStatus } from "@/lib/types";

export default function SeaworthinessVerificationPage() {
  const {
    clearances,
    vessels,
    toggleCrewPresence,
    updateClearanceLogistics,
    updateTechnicalCheck,
    signCaptainDigital,
    verifyPortAdmin,
    issueECertificate,
  } = useOceanic();

  const [selectedClearanceId, setSelectedClearanceId] = useState<string>(
    clearances[0]?.id || ""
  );
  const [adminNote, setAdminNote] = useState(
    "Dokumen pelayaran, logistik, dan alat keselamatan dinyatakan lengkap."
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewOpen]);

  const current =
    clearances.find((c) => c.id === selectedClearanceId) ?? clearances[0];

  const vesselWeather = vessels.find(
    (v) => v.id === current?.vesselId
  )?.weather;

  if (!current) return null;

  const allCrewPresent = current.crew.every((m) => m.present);
  const fuelSufficient =
    current.logistics.fuelLiters >= current.logistics.fuelRequiredLiters;
  const iceSufficient =
    current.logistics.iceBlocks >= current.logistics.iceRequiredBlocks;
  const logisticsPass =
    fuelSufficient && iceSufficient && current.logistics.freshWaterLiters >= 2000;
  const technicalPass = current.technicalChecks.every(
    (t) => t.status === "laik"
  );
  const weatherSafe = vesselWeather?.zoneStatus !== "bahaya";
  const captainSigned = current.captainSignature.signed;
  const adminApproved = current.portAdminVerification.status === "disetujui";

  const canIssueCertificate =
    allCrewPresent &&
    logisticsPass &&
    technicalPass &&
    weatherSafe &&
    captainSigned &&
    adminApproved;

  const totalLogisticsCapital =
    current.logistics.fuelCostRp +
    current.logistics.preservationCostRp +
    current.logistics.consumptionCostRp;

  return (
    <>
      {/* Dokumen Cetak Eksklusif 1 Halaman A4 (aktif saat mencetak E-Sertifikat) */}
      <div className="hidden print:block">
        <ECertificateSheet clearance={current} weather={vesselWeather} />
      </div>

      <div className="space-y-6 animate-ocean-enter print:hidden">
        {/* Header & Pemilih Kapal Pra-Keberangkatan */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
              Verifikasi Digital Kesiapan Melaut
            </h1>
            <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
              Audit 5 tahap pra-keberangkatan kapal: identitas, logistik modal, keselamatan teknis, cuaca maritim, hingga penerbitan E-Sertifikasi Melaut.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {clearances.map((item) => {
              const active = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedClearanceId(item.id)}
                  className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold border ocean-ease transition-colors ${
                    active
                      ? "bg-[#1F2F6B] text-white border-[#1F2F6B]"
                      : "bg-[var(--ocean-surface)] text-[var(--ocean-text)] border-[var(--ocean-border-strong)] hover:bg-[var(--ocean-surface-hover)]"
                  }`}
                >
                  {item.vesselName}{" "}
                  <span className="opacity-80">
                    ({item.eCertificate.issued ? "Izin Terbit" : "Proses Audit"})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ringkasan Progres 5 Tahap tanpa pemotongan teks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {[
            { num: "Tahap 1", title: "Identitas & Awak", ok: allCrewPresent },
            { num: "Tahap 2", title: "Logistik & Modal", ok: logisticsPass },
            { num: "Tahap 3", title: "Teknis & Keselamatan", ok: technicalPass },
            { num: "Tahap 4", title: "Cuaca Maritim", ok: weatherSafe },
            {
              num: "Tahap 5",
              title: "Otorisasi & E-Izin",
              ok: captainSigned && adminApproved,
            },
          ].map((stage) => (
            <div
              key={stage.num}
              className={`p-3.5 rounded-xl border space-y-1 ${
                stage.ok
                  ? "bg-[var(--ocean-success-bg)] border-[var(--ocean-success-border)] text-[var(--ocean-success)]"
                  : "bg-[var(--ocean-warn-bg)] border-[var(--ocean-warn-border)] text-[var(--ocean-warn)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide opacity-85">
                  {stage.num}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-surface)] border border-current/25">
                  {stage.ok ? "Lulus" : "Periksa"}
                </span>
              </div>
              <p className="font-bold text-sm leading-snug">{stage.title}</p>
            </div>
          ))}
        </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri (7 col): Tahap 1 s/d 4 */}
        <div className="xl:col-span-7 space-y-6">
          {/* 1. Identitas Pelayaran */}
          <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                1. Identitas Pelayaran & Daftar Awak Kapal
              </h2>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)]">
                {current.voyageCode}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                <span className="text-[var(--ocean-text-muted)] block">
                  Kapal Digunakan
                </span>
                <strong className="text-sm text-[var(--ocean-navy)]">
                  {current.vesselName}
                </strong>
                <span className="block font-mono text-[var(--ocean-text-muted)] mt-0.5">
                  {current.registrationNo} ({current.gt} GT)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                <span className="text-[var(--ocean-text-muted)] block">
                  Rencana Rute & Durasi
                </span>
                <strong className="text-[var(--ocean-text)]">
                  {current.routePlan}
                </strong>
                <span className="block text-[var(--ocean-teal)] font-semibold mt-0.5">
                  Durasi {current.durationDays} Hari ({current.plannedDeparture} s.d.{" "}
                  {current.plannedReturn})
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[var(--ocean-text)] mb-2">
                Verifikasi Kehadiran & Sertifikasi Awak ({current.crew.filter((m) => m.present).length}/
                {current.crew.length} Terkonfirmasi)
              </p>
              <ul className="divide-y divide-[var(--ocean-border)] rounded-xl border border-[var(--ocean-border)] overflow-hidden">
                {current.crew.map((member) => (
                  <li key={member.id} className="bg-[var(--ocean-surface)]">
                    <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[var(--ocean-surface-hover)] text-xs min-h-[44px]">
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={member.present}
                          onChange={() =>
                            toggleCrewPresence(current.id, member.id)
                          }
                          className="w-4 h-4 accent-[#1F2F6B] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-[var(--ocean-text)] block truncate">
                            {member.name}
                          </span>
                          <span className="text-[var(--ocean-text-muted)]">
                            {member.role}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--ocean-teal)] font-semibold shrink-0">
                        {member.certNo}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 2. Logistik dan Modal Perusahaan */}
          <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                2. Logistik & Modal Perusahaan Pra-Berangkat
              </h2>
              <span className="font-mono text-sm font-bold text-[var(--ocean-navy)] tabular-nums">
                Total Modal: {formatRupiah(totalLogisticsCapital)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2">
                <label htmlFor="log-fuel" className="font-bold block">
                  Bahan Bakar Solar (Liter)
                </label>
                <input
                  id="log-fuel"
                  type="number"
                  min={0}
                  step={100}
                  value={current.logistics.fuelLiters}
                  onChange={(e) => {
                    const liters = Math.max(0, Number(e.target.value) || 0);
                    updateClearanceLogistics(current.id, {
                      ...current.logistics,
                      fuelLiters: liters,
                      fuelCostRp: liters * 6800,
                    });
                  }}
                  className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono font-bold text-sm"
                />
                <p
                  className={
                    fuelSufficient
                      ? "text-[var(--ocean-success)] font-semibold"
                      : "text-[var(--ocean-danger)] font-bold"
                  }
                >
                  {fuelSufficient
                    ? `Cukup (Min. ${current.logistics.fuelRequiredLiters} L)`
                    : `Kurang dari batas ${current.logistics.fuelRequiredLiters} L`}
                </p>
                <p className="font-mono text-[var(--ocean-text-muted)]">
                  {formatRupiah(current.logistics.fuelCostRp)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2">
                <label htmlFor="log-ice" className="font-bold block">
                  Pengawetan & Es (Balok)
                </label>
                <input
                  id="log-ice"
                  type="number"
                  min={0}
                  step={10}
                  value={current.logistics.iceBlocks}
                  onChange={(e) => {
                    const blocks = Math.max(0, Number(e.target.value) || 0);
                    updateClearanceLogistics(current.id, {
                      ...current.logistics,
                      iceBlocks: blocks,
                      preservationCostRp: blocks * 35000,
                    });
                  }}
                  className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono font-bold text-sm"
                />
                <p
                  className={
                    iceSufficient
                      ? "text-[var(--ocean-success)] font-semibold"
                      : "text-[var(--ocean-danger)] font-bold"
                  }
                >
                  {iceSufficient
                    ? `Cukup (Min. ${current.logistics.iceRequiredBlocks} balok)`
                    : `Kurang dari batas ${current.logistics.iceRequiredBlocks} balok`}
                </p>
                <p className="font-mono text-[var(--ocean-text-muted)]">
                  {formatRupiah(current.logistics.preservationCostRp)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2">
                <label htmlFor="log-water" className="font-bold block">
                  Konsumsi & Air Tawar (Liter)
                </label>
                <input
                  id="log-water"
                  type="number"
                  min={0}
                  step={250}
                  value={current.logistics.freshWaterLiters}
                  onChange={(e) => {
                    const water = Math.max(0, Number(e.target.value) || 0);
                    updateClearanceLogistics(current.id, {
                      ...current.logistics,
                      freshWaterLiters: water,
                    });
                  }}
                  className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono font-bold text-sm"
                />
                <p className="text-[var(--ocean-success)] font-semibold">
                  Ransum 14 awak siap
                </p>
                <p className="font-mono text-[var(--ocean-text-muted)]">
                  {formatRupiah(current.logistics.consumptionCostRp)}
                </p>
              </div>
            </div>
          </section>

          {/* 3. Pemeriksaan Teknis & Keselamatan Kapal */}
          <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-4">
            <h2 className="text-base font-bold text-[var(--ocean-navy)]">
              3. Pemeriksaan Teknis & Keselamatan Kapal
            </h2>
            <div className="space-y-3">
              {current.technicalChecks.map((check) => (
                <div
                  key={check.id}
                  className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                        {check.label}
                      </h3>
                      <p className="text-xs text-[var(--ocean-text-muted)]">
                        {check.detail}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <label htmlFor={`tech-${check.id}`} className="sr-only">
                        Status {check.label}
                      </label>
                      <select
                        id={`tech-${check.id}`}
                        value={check.status}
                        onChange={(e) =>
                          updateTechnicalCheck(
                            current.id,
                            check.id,
                            e.target.value as TechnicalItemStatus,
                            check.inspectorNote
                          )
                        }
                        className={`min-h-[38px] px-3 rounded-lg border text-xs font-bold ${
                          check.status === "laik"
                            ? "bg-[var(--ocean-success-bg)] border-[var(--ocean-success-border)] text-[var(--ocean-success)]"
                            : check.status === "perhatian"
                            ? "bg-[var(--ocean-warn-bg)] border-[var(--ocean-warn-border)] text-[var(--ocean-warn)]"
                            : "bg-[var(--ocean-danger-bg)] border-[var(--ocean-danger-border)] text-[var(--ocean-danger)]"
                        }`}
                      >
                        <option value="laik">Laik Melaut</option>
                        <option value="perhatian">Perlu Perhatian</option>
                        <option value="tidak_laik">Tidak Laik (Tahan)</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--ocean-text)]">
                    Catatan Pemeriksa: {check.inspectorNote}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Kolom Kanan (5 col): Tahap 4 Cuaca & Tahap 5 Otorisasi + E-Sertifikasi */}
        <div className="xl:col-span-5 space-y-6">
          {/* 4. Status Cuaca Maritim & Peringatan Dini */}
          <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <WeatherWaveIcon className="w-5 h-5 text-[var(--ocean-blue)]" />
                <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                  4. Status Cuaca Maritim & Peringatan Dini
                </h2>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  weatherSafe
                    ? "bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]"
                    : "bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)]"
                }`}
              >
                {weatherSafe ? "Zona Aman Berangkat" : "Zona Bahaya (Tunda)"}
              </span>
            </div>

            {vesselWeather && (
              <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2 text-xs">
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                  <div>
                    <span className="font-sans text-[var(--ocean-text-muted)] block">
                      Angin
                    </span>
                    <strong>{vesselWeather.windKnots} knots</strong>
                  </div>
                  <div>
                    <span className="font-sans text-[var(--ocean-text-muted)] block">
                      Gelombang
                    </span>
                    <strong>{vesselWeather.waveMeters} m</strong>
                  </div>
                  <div>
                    <span className="font-sans text-[var(--ocean-text-muted)] block">
                      Visibilitas
                    </span>
                    <strong>{vesselWeather.visibilityKm} km</strong>
                  </div>
                </div>
                <p className="text-[var(--ocean-text)] leading-relaxed pt-1">
                  <strong>Prakiraan Rute:</strong> {vesselWeather.conditionLabel}.{" "}
                  {vesselWeather.advisory}
                </p>
              </div>
            )}
          </section>

          {/* 5. Panel Otorisasi & Penerbitan Izin */}
          <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-5">
            <div className="flex items-center gap-2">
              <ClearanceSealIcon className="w-5 h-5 text-[var(--ocean-blue)]" />
              <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                5. Panel Otorisasi & E-Sertifikasi Melaut
              </h2>
            </div>

            {/* 5a. TTD Digital Nahkoda */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ocean-text-muted)]">
                A. Tanda Tangan / Pengesahan Digital Nahkoda
              </h3>
              <SignaturePad
                captainName={current.captainSignature.captainName}
                signed={current.captainSignature.signed}
                signatureStroke={current.captainSignature.signatureStroke}
                tokenHash={current.captainSignature.tokenHash}
                signedAt={current.captainSignature.signedAt}
                onConfirmSignature={(sig) =>
                  signCaptainDigital(current.id, sig)
                }
              />
            </div>

            {/* 5b. Status Verifikasi Admin Pelabuhan & Perusahaan */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--ocean-border)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ocean-text-muted)]">
                B. Verifikasi Admin Pelabuhan & Perusahaan
              </h3>
              <label htmlFor="port-admin-note" className="block text-xs font-semibold">
                Catatan Otorisasi Pelabuhan
              </label>
              <textarea
                id="port-admin-note"
                rows={2}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    verifyPortAdmin(current.id, "disetujui", adminNote)
                  }
                  className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                >
                  Setujui Verifikasi Pelabuhan
                </button>
                <button
                  type="button"
                  onClick={() =>
                    verifyPortAdmin(current.id, "revisi", adminNote)
                  }
                  className="min-h-[40px] px-3 rounded-lg border border-[var(--ocean-warn-border)] bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)] text-xs font-bold"
                >
                  Minta Revisi
                </button>
              </div>
              <p className="text-xs text-[var(--ocean-text-muted)]">
                Status Saat Ini:{" "}
                <strong className="text-[var(--ocean-navy)]">
                  {current.portAdminVerification.status === "disetujui"
                    ? "Disetujui Resmi"
                    : current.portAdminVerification.status === "revisi"
                    ? "Perlu Revisi"
                    : "Menunggu Pengesahan Admin"}
                </strong>
              </p>
            </div>

            {/* 5c. E-Sertifikasi Melaut */}
            <div className="pt-3 border-t border-[var(--ocean-border)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ocean-text-muted)]">
                C. Penerbitan E-Sertifikasi Melaut
              </h3>

              {!current.eCertificate.issued ? (
                <div className="space-y-3">
                  {!canIssueCertificate && (
                    <div className="p-3 rounded-xl bg-[var(--ocean-warn-bg)] border border-[var(--ocean-warn-border)] text-[var(--ocean-warn)] text-xs">
                      Penerbitan izin terkunci hingga seluruh 5 komponen (Awak, Logistik, Teknis Laik, Zona Cuaca Aman, TTD Nahkoda, dan Verifikasi Admin) terpenuhi.
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={!canIssueCertificate}
                    onClick={() => issueECertificate(current.id)}
                    className="w-full min-h-[46px] rounded-full bg-[#1F2F6B] hover:bg-[#172352] disabled:opacity-45 text-white text-sm font-bold"
                  >
                    Terbitkan E-Sertifikasi Melaut
                  </button>
                </div>
              ) : (
                <div className="p-5 rounded-2xl border-2 border-[#036EF8] bg-[var(--ocean-blue-soft)]/50 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <OceanicLogo
                      size="sm"
                      subtitle="E-Sertifikat Laik Melaut"
                    />
                    <span className="px-2.5 py-1 rounded-full bg-[#0F5132] text-white text-[11px] font-bold">
                      SAH BERLAYAR
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                    <div>
                      <span className="font-sans text-[var(--ocean-text-muted)] block">
                        Nomor E-Sertifikat
                      </span>
                      <strong className="text-[var(--ocean-navy)]">
                        {current.eCertificate.certificateNo}
                      </strong>
                    </div>
                    <div>
                      <span className="font-sans text-[var(--ocean-text-muted)] block">
                        Berlaku Hingga
                      </span>
                      <strong>
                        {current.eCertificate.validUntil
                          ? new Date(
                              current.eCertificate.validUntil
                            ).toLocaleDateString("id-ID")
                          : "-"}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[var(--ocean-border)]">
                    <p className="text-[11px] text-[var(--ocean-text)]">
                      Tersinkron ke aplikasi Flutter Nahkoda ({current.captainSignature.tokenHash})
                    </p>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="min-h-[38px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] text-xs font-bold"
                      >
                        Pratinjau Dokumen
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="min-h-[38px] px-3.5 rounded-lg bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <PrinterIcon />
                        <span>Cetak / PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modal Pratinjau Dokumen Resmi E-Sertifikat */}
      {previewOpen && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 print:hidden bg-slate-950/60 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-cert-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPreviewOpen(false);
            }}
          >
            <div className="w-full max-w-4xl max-h-[92vh] rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] shadow-2xl flex flex-col overflow-hidden animate-ocean-enter">
              <div className="px-5 py-3.5 border-b border-[var(--ocean-border)] flex items-center justify-between gap-3">
                <div>
                  <h2
                    id="preview-cert-title"
                    className="text-base font-bold text-[var(--ocean-navy)]"
                  >
                    Pratinjau E-Sertifikat Laik Melaut (Format Cetak A4)
                  </h2>
                  <p className="text-xs text-[var(--ocean-text-muted)]">
                    Tampilan bersih 1 halaman tanpa navigasi dasbor saat dicetak atau disimpan sebagai PDF.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[40px] px-4 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <PrinterIcon />
                    <span>Cetak / Simpan PDF</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Tutup pratinjau dokumen"
                    onClick={() => setPreviewOpen(false)}
                    className="min-w-[40px] min-h-[40px] rounded-xl border border-[var(--ocean-border)] inline-flex items-center justify-center"
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
              <div className="p-4 sm:p-6 overflow-y-auto bg-[var(--ocean-surface-alt)]">
                <ECertificateSheet clearance={current} weather={vesselWeather} />
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
    </>
  );
}
