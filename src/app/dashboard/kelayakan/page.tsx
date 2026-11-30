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
    updateTechnicalCheck,
    signCaptainDigital,
    verifyPortAdmin,
    issueECertificate,
  } = useOceanic();

  const [selectedClearanceId, setSelectedClearanceId] = useState<string>(
    clearances[0]?.id || ""
  );
  const [adminNote, setAdminNote] = useState(
    "Dokumen pelayaran, logistik, dan alat keselamatan lengkap."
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
      {/* Lembar Cetak Eksklusif 1 Halaman A4 */}
      <div className="hidden print:block">
        <ECertificateSheet clearance={current} weather={vesselWeather} />
      </div>

      <div className="space-y-6 animate-ocean-enter print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
              Verifikasi Kesiapan Melaut
            </h1>
            <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
              Pemeriksaan 5 tahap sebelum kapal berangkat hingga penerbitan E-Sertifikasi Melaut.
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
                  className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-bold border ocean-ease transition-colors ${
                    active
                      ? "bg-[#1F2F6B] text-white border-[#1F2F6B]"
                      : "bg-[var(--ocean-surface)] text-[var(--ocean-text)] border-[var(--ocean-border-strong)] hover:bg-[var(--ocean-surface-hover)]"
                  }`}
                >
                  {item.vesselName}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5 Tahap Progres */}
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
          {/* Kolom Kiri (Tahap 1-3) */}
          <div className="xl:col-span-7 space-y-5">
            {/* 1. Identitas Pelayaran */}
            <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                  1. Identitas Pelayaran & Awak Kapal
                </h2>
                <span className="font-mono text-xs font-bold text-[var(--ocean-blue)]">
                  {current.voyageCode}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Kapal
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
                    Rute & Durasi
                  </span>
                  <strong>{current.routePlan}</strong>
                  <span className="block text-[var(--ocean-teal)] font-semibold mt-0.5">
                    {current.durationDays} Hari ({current.plannedDeparture} s.d.{" "}
                    {current.plannedReturn})
                  </span>
                </div>
              </div>

              <ul className="divide-y divide-[var(--ocean-border)] rounded-xl border border-[var(--ocean-border)] overflow-hidden">
                {current.crew.map((member) => (
                  <li key={member.id}>
                    <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[var(--ocean-surface-hover)] text-xs min-h-[42px]">
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={member.present}
                          onChange={() =>
                            toggleCrewPresence(current.id, member.id)
                          }
                          className="w-4 h-4 accent-[#1F2F6B] shrink-0"
                        />
                        <span className="font-bold truncate">
                          {member.name}{" "}
                          <span className="font-normal text-[var(--ocean-text-muted)]">
                            ({member.role})
                          </span>
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--ocean-teal)] font-semibold shrink-0">
                        {member.certNo}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>

            {/* 2. Logistik & Modal */}
            <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                  2. Logistik & Modal Perusahaan
                </h2>
                <strong className="font-mono text-sm text-[var(--ocean-navy)] tabular-nums">
                  {formatRupiah(totalLogisticsCapital)}
                </strong>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Bahan Bakar Solar
                  </span>
                  <strong className="font-mono text-sm">
                    {current.logistics.fuelLiters.toLocaleString("id-ID")} L
                  </strong>
                  <span className="block text-[var(--ocean-success)] font-semibold mt-0.5">
                    {formatRupiah(current.logistics.fuelCostRp)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Es & Pengawetan
                  </span>
                  <strong className="font-mono text-sm">
                    {current.logistics.iceBlocks} Balok
                  </strong>
                  <span className="block text-[var(--ocean-success)] font-semibold mt-0.5">
                    {formatRupiah(current.logistics.preservationCostRp)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">
                    Konsumsi & Air Tawar
                  </span>
                  <strong className="font-mono text-sm">
                    {current.logistics.freshWaterLiters.toLocaleString("id-ID")} L
                  </strong>
                  <span className="block text-[var(--ocean-success)] font-semibold mt-0.5">
                    {formatRupiah(current.logistics.consumptionCostRp)}
                  </span>
                </div>
              </div>
            </section>

            {/* 3. Pemeriksaan Teknis & Keselamatan */}
            <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-3">
              <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                3. Pemeriksaan Teknis & Keselamatan
              </h2>
              <div className="divide-y divide-[var(--ocean-border)] rounded-xl border border-[var(--ocean-border)] overflow-hidden">
                {current.technicalChecks.map((check) => (
                  <div
                    key={check.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[var(--ocean-surface)]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[var(--ocean-navy)]">
                        {check.label}
                      </p>
                      <p className="text-xs text-[var(--ocean-text-muted)]">
                        {check.detail}
                      </p>
                    </div>
                    <select
                      aria-label={`Status ${check.label}`}
                      value={check.status}
                      onChange={(e) =>
                        updateTechnicalCheck(
                          current.id,
                          check.id,
                          e.target.value as TechnicalItemStatus,
                          check.inspectorNote
                        )
                      }
                      className={`h-[36px] py-1 px-3 leading-normal rounded-lg border text-xs font-bold shrink-0 ${
                        check.status === "laik"
                          ? "bg-[var(--ocean-success-bg)] border-[var(--ocean-success-border)] text-[var(--ocean-success)]"
                          : check.status === "perhatian"
                          ? "bg-[var(--ocean-warn-bg)] border-[var(--ocean-warn-border)] text-[var(--ocean-warn)]"
                          : "bg-[var(--ocean-danger-bg)] border-[var(--ocean-danger-border)] text-[var(--ocean-danger)]"
                      }`}
                    >
                      <option value="laik">Laik</option>
                      <option value="perhatian">Perhatian</option>
                      <option value="tidak_laik">Tidak Laik</option>
                    </select>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Kolom Kanan (Tahap 4 & 5) */}
          <div className="xl:col-span-5 space-y-5">
            {/* 4. Cuaca Maritim */}
            <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <WeatherWaveIcon className="w-5 h-5 text-[var(--ocean-blue)]" />
                  <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                    4. Cuaca Maritim & Zona Aman
                  </h2>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    weatherSafe
                      ? "bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]"
                      : "bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)]"
                  }`}
                >
                  {weatherSafe ? "Zona Aman" : "Tunda Berlayar"}
                </span>
              </div>

              {vesselWeather && (
                <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] text-xs space-y-1.5">
                  <p className="font-mono font-bold">
                    Angin {vesselWeather.windKnots} kt | Gelombang{" "}
                    {vesselWeather.waveMeters} m | Visibilitas{" "}
                    {vesselWeather.visibilityKm} km
                  </p>
                  <p className="text-[var(--ocean-text-muted)]">
                    {vesselWeather.conditionLabel}: {vesselWeather.advisory}
                  </p>
                </div>
              )}
            </section>

            {/* 5. Panel Otorisasi & E-Sertifikasi */}
            <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4">
              <div className="flex items-center gap-2">
                <ClearanceSealIcon className="w-5 h-5 text-[var(--ocean-blue)]" />
                <h2 className="text-base font-bold text-[var(--ocean-navy)]">
                  5. Otorisasi & E-Sertifikasi Melaut
                </h2>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[var(--ocean-text-muted)]">
                  Pengesahan Digital Nahkoda
                </p>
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

              <div className="space-y-2 pt-2 border-t border-[var(--ocean-border)]">
                <label
                  htmlFor="port-admin-note"
                  className="block text-xs font-bold text-[var(--ocean-text-muted)]"
                >
                  Verifikasi Admin Pelabuhan
                </label>
                <input
                  id="port-admin-note"
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      verifyPortAdmin(current.id, "disetujui", adminNote)
                    }
                    className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                  >
                    Setujui Izin
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      verifyPortAdmin(current.id, "revisi", adminNote)
                    }
                    className="min-h-[38px] px-3 rounded-lg border border-[var(--ocean-warn-border)] bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)] text-xs font-bold"
                  >
                    Revisi
                  </button>
                </div>
                <p className="text-xs text-[var(--ocean-text-muted)]">
                  Status:{" "}
                  <strong className="text-[var(--ocean-navy)]">
                    {current.portAdminVerification.status === "disetujui"
                      ? "Disetujui Resmi"
                      : current.portAdminVerification.status === "revisi"
                      ? "Perlu Revisi"
                      : "Menunggu Verifikasi"}
                  </strong>
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--ocean-border)] space-y-3">
                {!current.eCertificate.issued ? (
                  <button
                    type="button"
                    disabled={!canIssueCertificate}
                    onClick={() => issueECertificate(current.id)}
                    className="w-full min-h-[44px] rounded-full bg-[#1F2F6B] hover:bg-[#172352] disabled:opacity-45 text-white text-sm font-bold"
                  >
                    Terbitkan E-Sertifikasi Melaut
                  </button>
                ) : (
                  <div className="p-4 rounded-2xl border-2 border-[#036EF8] bg-[var(--ocean-blue-soft)]/50 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <OceanicLogo
                        size="sm"
                        subtitle="E-Sertifikat Laik Melaut"
                      />
                      <span className="px-2.5 py-1 rounded-full bg-[#0F5132] text-white text-[11px] font-bold">
                        SAH BERLAYAR
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div>
                        <span className="font-sans text-[var(--ocean-text-muted)] block">
                          No. E-Sertifikat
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

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--ocean-border)]">
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="flex-1 min-h-[38px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] text-xs font-bold"
                      >
                        Pratinjau Dokumen
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <PrinterIcon />
                        <span>Cetak / PDF</span>
                      </button>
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
                  <h2
                    id="preview-cert-title"
                    className="text-base font-bold text-[var(--ocean-navy)]"
                  >
                    Pratinjau E-Sertifikat Laik Melaut
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="min-h-[38px] px-4 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <PrinterIcon />
                      <span>Cetak / PDF</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Tutup pratinjau dokumen"
                      onClick={() => setPreviewOpen(false)}
                      className="min-w-[38px] min-h-[38px] rounded-xl border border-[var(--ocean-border)] inline-flex items-center justify-center"
                    >
                      <CloseIcon />
                    </button>
                  </div>
                </div>
                <div className="p-4 sm:p-6 overflow-y-auto bg-[var(--ocean-surface-alt)]">
                  <ECertificateSheet
                    clearance={current}
                    weather={vesselWeather}
                  />
                </div>
              </div>
            </div>
          </ModalPortal>
        )}
      </div>
    </>
  );
}
