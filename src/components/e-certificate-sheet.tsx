"use client";

import React from "react";
import { OceanicLogo } from "@/components/oceanic-logo";
import { formatRupiah } from "@/lib/simulation-data";
import type { MaritimeWeather, PreDepartureClearance } from "@/lib/types";

interface ECertificateSheetProps {
  clearance: PreDepartureClearance;
  weather?: MaritimeWeather;
}

/**
 * Dokumen resmi E-Sertifikat Kesiapan & Kelaikan Melaut (format 1 halaman A4).
 * Digunakan untuk pratinjau dokumen dan output cetak/PDF bebas elemen navigasi web.
 */
export function ECertificateSheet({
  clearance,
  weather,
}: ECertificateSheetProps) {
  const totalCapital =
    clearance.logistics.fuelCostRp +
    clearance.logistics.preservationCostRp +
    clearance.logistics.consumptionCostRp;

  const hasDrawnImage =
    clearance.captainSignature.signatureStroke?.startsWith("data:image/");

  const qrSeed =
    clearance.eCertificate.certificateNo || clearance.voyageCode || "OS-CERT";

  return (
    <article
      data-theme="light"
      style={
        {
          "--ocean-navy": "#1F2F6B",
          "--ocean-teal-display": "#3499A6",
          "--ocean-text-muted": "#475569",
        } as React.CSSProperties
      }
      className="bg-white text-[#0F1C3F] border-2 border-[#1F2F6B] rounded-xl p-4 sm:p-8 space-y-5 text-xs leading-relaxed max-w-full overflow-hidden"
    >
      {/* Kop Dokumen Resmi */}
      <header className="border-b-2 border-[#1F2F6B] pb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 max-w-full">
          <OceanicLogo
            size="md"
            subtitle="PT Oceanic Sails Nusantara | Divisi Operasi Armada"
          />
        </div>

        <div className="text-left sm:text-right space-y-1 min-w-0">
          <span className="inline-block px-3 py-1 rounded-full bg-[#0F5132] text-white text-[11px] font-bold tracking-wide">
            E-SERTIFIKAT LAIK MELAUT (SAH)
          </span>
          <p className="font-mono text-sm font-bold text-[#1F2F6B]">
            {clearance.eCertificate.certificateNo || "DRAFT-BELUM-TERBIT"}
          </p>
          <p className="text-[11px] text-[#475569]">
            Kode Pelayaran: <strong className="font-mono">{clearance.voyageCode}</strong>
          </p>
        </div>
      </header>

      {/* Judul & Masa Berlaku */}
      <div className="bg-[#F2F5FC] border border-[#D5E0F2] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-[#1F2F6B] uppercase tracking-wide">
            Surat Verifikasi Digital Kesiapan & Izin Melaut Armada
          </h2>
          <p className="text-[11px] text-[#475569]">
            Diterbitkan melalui sinkronisasi Web Admin Perusahaan & Aplikasi Flutter Nahkoda (Simulasi).
          </p>
        </div>
        <div className="text-left sm:text-right font-mono text-[11px]">
          <p>
            Terbit:{" "}
            <strong>
              {clearance.eCertificate.issuedAt
                ? new Date(clearance.eCertificate.issuedAt).toLocaleString("id-ID")
                : "-"}
            </strong>
          </p>
          <p>
            Berlaku s.d.:{" "}
            <strong>
              {clearance.eCertificate.validUntil
                ? new Date(clearance.eCertificate.validUntil).toLocaleDateString("id-ID")
                : "-"}
            </strong>
          </p>
        </div>
      </div>

      {/* 1. Identitas Pelayaran & Kapal */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-[#D5E0F2] rounded-lg p-3 space-y-1">
          <h3 className="font-bold text-[#1F2F6B] uppercase text-[11px]">
            1. Identitas Kapal & Pelayaran
          </h3>
          <p>
            Kapal: <strong>{clearance.vesselName}</strong> ({clearance.gt} GT)
          </p>
          <p>
            Registrasi: <span className="font-mono">{clearance.registrationNo}</span>
          </p>
          <p>Pelabuhan Asal: {clearance.departurePort}</p>
          <p>Zona Tangkap: {clearance.targetZone}</p>
        </div>

        <div className="border border-[#D5E0F2] rounded-lg p-3 space-y-1">
          <h3 className="font-bold text-[#1F2F6B] uppercase text-[11px]">
            2. Rencana Rute & Logistik Modal
          </h3>
          <p>
            Rute: <strong>{clearance.routePlan}</strong>
          </p>
          <p>
            Jadwal: {clearance.plannedDeparture} s.d. {clearance.plannedReturn} ({clearance.durationDays} hari)
          </p>
          <p>
            BBM Solar: <strong className="font-mono">{clearance.logistics.fuelLiters} L</strong> | Es:{" "}
            <strong className="font-mono">{clearance.logistics.iceBlocks} balok</strong> | Air Tawar:{" "}
            <strong className="font-mono">{clearance.logistics.freshWaterLiters} L</strong>
          </p>
          <p>
            Total Modal Keberangkatan:{" "}
            <strong className="font-mono text-[#1F2F6B]">{formatRupiah(totalCapital)}</strong>
          </p>
        </div>
      </section>

      {/* 3. Daftar Awak & 4. Pemeriksaan Teknis + Cuaca */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-[#D5E0F2] rounded-lg p-3 space-y-2">
          <h3 className="font-bold text-[#1F2F6B] uppercase text-[11px]">
            3. Manifest Awak Terverifikasi ({clearance.crew.filter((c) => c.present).length}/
            {clearance.crew.length})
          </h3>
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-[#D5E0F2] text-[#475569]">
                <th className="py-1 font-semibold">Nama & Jabatan</th>
                <th className="py-1 font-semibold text-right">Sertifikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3FB]">
              {clearance.crew.map((m) => (
                <tr key={m.id}>
                  <td className="py-1 pr-2">
                    <strong>{m.name}</strong> ({m.role})
                  </td>
                  <td className="py-1 text-right font-mono text-[#1B6B74]">
                    {m.certNo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-[#D5E0F2] rounded-lg p-3 space-y-2">
          <h3 className="font-bold text-[#1F2F6B] uppercase text-[11px]">
            4. Kelaikan Teknis & Status Cuaca Maritim
          </h3>
          <ul className="space-y-1 text-[11px]">
            {clearance.technicalChecks.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span>{t.label}</span>
                <span className="font-bold text-[#0F5132] uppercase">
                  {t.status === "laik" ? "LAIK" : t.status.toUpperCase()}
                </span>
              </li>
            ))}
          </ul>
          {weather && (
            <div className="mt-2 pt-2 border-t border-[#EEF3FB] text-[11px]">
              <p>
                <strong>Prakiraan Cuaca:</strong> {weather.conditionLabel} (Angin{" "}
                {weather.windKnots} kt, Gelombang {weather.waveMeters} m)
              </p>
              <p className="text-[#0F5132] font-bold">
                Status Zona:{" "}
                {weather.zoneStatus === "aman"
                  ? "ZONA AMAN BERLAYAR"
                  : weather.zoneStatus === "waspada"
                  ? "WASPADA"
                  : "ZONA BAHAYA"}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 5. Panel Otorisasi Ganda & QR Verifikasi */}
      <footer className="border-t-2 border-[#1F2F6B] pt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 border border-[#D5E0F2] rounded-lg p-3 space-y-1.5">
          <p className="text-[11px] font-bold text-[#475569] uppercase">
            Pengesahan Digital Nahkoda
          </p>
          {hasDrawnImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clearance.captainSignature.signatureStroke}
              alt={`Tanda tangan ${clearance.captainSignature.captainName}`}
              width={180}
              height={54}
              className="h-12 w-auto object-contain"
            />
          ) : (
            <p className="font-mono text-[11px] text-[#0F5132] font-bold">
              [TEROTORISASI VIA TOKEN FLUTTER]
            </p>
          )}
          <p className="font-bold text-[#1F2F6B]">
            {clearance.captainSignature.captainName}
          </p>
          <p className="font-mono text-[10px] text-[#475569]">
            Token: {clearance.captainSignature.tokenHash || "-"}
          </p>
        </div>

        <div className="sm:col-span-5 border border-[#D5E0F2] rounded-lg p-3 space-y-1.5">
          <p className="text-[11px] font-bold text-[#475569] uppercase">
            Verifikasi Admin Perusahaan & Pelabuhan
          </p>
          <p className="inline-block px-2 py-0.5 rounded bg-[#D1FAE5] text-[#0F5132] font-bold text-[10px]">
            DISETUJUI RESMI
          </p>
          <p className="font-bold text-[#1F2F6B]">
            {clearance.portAdminVerification.adminName}
          </p>
          <p className="text-[10px] text-[#475569]">
            {clearance.portAdminVerification.note || "Memenuhi persyaratan kelaikan berlayar."}
          </p>
        </div>

        {/* Matriks Verifikasi QR Vektor */}
        <div className="sm:col-span-2 flex flex-col items-center justify-center gap-1">
          <svg
            viewBox="0 0 64 64"
            width={68}
            height={68}
            role="img"
            aria-label={`Kode verifikasi QR ${qrSeed}`}
            className="border border-[#D5E0F2] p-1 rounded bg-white"
          >
            <rect x="4" y="4" width="16" height="16" fill="#1F2F6B" />
            <rect x="8" y="8" width="8" height="8" fill="#FFFFFF" />
            <rect x="10" y="10" width="4" height="4" fill="#036EF8" />
            <rect x="44" y="4" width="16" height="16" fill="#1F2F6B" />
            <rect x="48" y="8" width="8" height="8" fill="#FFFFFF" />
            <rect x="50" y="10" width="4" height="4" fill="#036EF8" />
            <rect x="4" y="44" width="16" height="16" fill="#1F2F6B" />
            <rect x="8" y="48" width="8" height="8" fill="#FFFFFF" />
            <rect x="10" y="50" width="4" height="4" fill="#3499A6" />
            {[
              [24, 6],
              [30, 10],
              [36, 6],
              [26, 20],
              [32, 26],
              [38, 22],
              [8, 26],
              [14, 32],
              [22, 34],
              [30, 38],
              [42, 30],
              [50, 28],
              [56, 36],
              [26, 48],
              [34, 44],
              [42, 48],
              [52, 44],
              [48, 54],
              [56, 56],
            ].map(([x, y], i) => (
              <rect
                key={i}
                x={x}
                y={y}
                width="4"
                height="4"
                fill={i % 3 === 0 ? "#036EF8" : "#1F2F6B"}
              />
            ))}
          </svg>
          <span className="font-mono text-[9px] text-[#475569]">VALIDASI QR</span>
        </div>
      </footer>
    </article>
  );
}
