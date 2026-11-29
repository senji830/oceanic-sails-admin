"use client";

import React, { useState } from "react";
import { FlutterSyncIcon } from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import type { FlutterSyncEvent } from "@/lib/types";

const API_CONTRACTS = [
  {
    method: "PUT",
    endpoint: "/api/v1/telemetry/coordinates",
    purpose: "Mengirim titik koordinat GPS, haluan, laju, serta membaca status cuaca BMKG maritim ke peta radar.",
    sample: `{
  "vessel_id": "v-samudra-04",
  "lat": -5.4218,
  "lng": 109.1842,
  "speed_knots": 9.4,
  "heading_deg": 62
}`,
  },
  {
    method: "POST",
    endpoint: "/api/v1/sos/dispatch",
    purpose: "Dipicu saat tombol panik SOS ditekan di aplikasi Flutter Nahkoda; langsung memunculkan pita peringatan darurat.",
    sample: `{
  "vessel_id": "v-bahari-02",
  "severity": "kritis",
  "reason": "Mesin induk kehilangan daya",
  "battery_pct": 34
}`,
  },
  {
    method: "POST",
    endpoint: "/api/v1/catch-reports",
    purpose: "Mengunggah laporan hasil tangkapan utama dan titipan beserta bukti modal operasional untuk audit pajak otomatis.",
    sample: `{
  "trip_code": "TRP-2026-11-091",
  "items": [
    { "species": "Tuna Sirip Kuning", "category": "utama", "weight_kg": 2450 },
    { "species": "Cumi Pancing", "category": "titipan", "weight_kg": 410 }
  ]
}`,
  },
  {
    method: "POST",
    endpoint: "/api/v1/pre-departure/e-certificate",
    purpose: "Menerima tanda tangan digital nahkoda dari Flutter dan mengirimkan E-Sertifikat Laik Melaut kembali ke perangkat.",
    sample: `{
  "clearance_id": "clr-mina-09",
  "captain_token": "OS-SIG-8F42A19C",
  "certificate_no": "E-SLK/OS/2026/11/00482"
}`,
  },
];

export default function FlutterSyncSimulationPage() {
  const { flutterLogs, pushFlutterSimulationEvent } = useOceanic();
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [lastTriggerMsg, setLastTriggerMsg] = useState<string>("");

  function handleTrigger(module: FlutterSyncEvent["module"], label: string) {
    pushFlutterSimulationEvent(module);
    setLastTriggerMsg(
      `Simulasi berhasil: "${label}" telah dikirim dan langsung memperbarui data dasbor.`
    );
  }

  async function copySample(endpoint: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedEndpoint(endpoint);
      window.setTimeout(() => setCopiedEndpoint(null), 1800);
    } catch {
      setCopiedEndpoint(null);
    }
  }

  return (
    <div className="space-y-6 animate-ocean-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
          Simulasi Jembatan Integrasi Aplikasi Flutter
        </h1>
        <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
          Uji aliran event dari aplikasi mobile Flutter Nahkoda ke Dasbor Admin Perusahaan dan tinjau kontrak payload JSON sebelum penyambungan backend nyata.
        </p>
      </div>

      {/* Panel Aksi Dorong Simulasi Flutter */}
      <section className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-4">
        <div className="flex items-center gap-2.5">
          <FlutterSyncIcon className="w-5 h-5 text-[var(--ocean-blue)]" />
          <h2 className="text-base font-bold text-[var(--ocean-navy)]">
            Dorong Event Simulasi dari Flutter ke Web Admin
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => handleTrigger("radar", "Pembaruan GPS Armada")}
            className="min-h-[54px] p-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-blue-soft)] text-left ocean-ease transition-colors"
          >
            <span className="block text-xs font-bold text-[var(--ocean-navy)]">
              1. Kirim GPS Armada
            </span>
            <span className="block text-[11px] text-[var(--ocean-text-muted)] mt-0.5">
              Gerakkan koordinat kapal di Live Radar
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTrigger("sos", "Tekan Tombol Darurat SOS")}
            className="min-h-[54px] p-3.5 rounded-xl border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] hover:opacity-90 text-left ocean-ease transition-opacity"
          >
            <span className="block text-xs font-bold text-[var(--ocean-danger)]">
              2. Picu Sinyal SOS Flutter
            </span>
            <span className="block text-[11px] text-[var(--ocean-text)] mt-0.5">
              Aktifkan peringatan dini KM Samudra 04
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleTrigger("keuangan", "Unggah Laporan Tangkapan Baru")
            }
            className="min-h-[54px] p-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-teal-soft)] text-left ocean-ease transition-colors"
          >
            <span className="block text-xs font-bold text-[var(--ocean-teal)]">
              3. Kirim Log Tangkapan
            </span>
            <span className="block text-[11px] text-[var(--ocean-text-muted)] mt-0.5">
              Tambah laporan utama & titipan di Keuangan
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleTrigger("kelayakan", "Tanda Tangan Digital Nahkoda")
            }
            className="min-h-[54px] p-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-blue-soft)] text-left ocean-ease transition-colors"
          >
            <span className="block text-xs font-bold text-[var(--ocean-blue)]">
              4. Kirim TTD Nahkoda
            </span>
            <span className="block text-[11px] text-[var(--ocean-text-muted)] mt-0.5">
              Sahkan dokumen KM Mina Kencana 09
            </span>
          </button>
        </div>

        {lastTriggerMsg && (
          <div
            role="status"
            aria-live="polite"
            className="p-3 rounded-xl bg-[var(--ocean-success-bg)] border border-[var(--ocean-success-border)] text-[var(--ocean-success)] text-xs font-semibold"
          >
            {lastTriggerMsg}
          </div>
        )}
      </section>

      {/* Grid: Log Lalu Lintas Simulasi & Kontrak Endpoint */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-6 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4">
          <h2 className="text-base font-bold text-[var(--ocean-navy)]">
            Riwayat Pertukaran Payload Simulasi ({flutterLogs.length})
          </h2>
          <ul className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {flutterLogs.map((log) => (
              <li
                key={log.id}
                className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[var(--ocean-blue)]">
                    {log.endpoint}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ocean-text-muted)]">
                    {log.direction} | {log.timestamp}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--ocean-text)]">
                  {log.summary}
                </p>
                <pre className="p-2.5 rounded-lg bg-[var(--ocean-surface)] border border-[var(--ocean-border)] text-[11px] font-mono overflow-x-auto text-[var(--ocean-text-muted)]">
                  {log.payloadJson}
                </pre>
              </li>
            ))}
          </ul>
        </section>

        <section className="xl:col-span-6 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 shadow-[var(--ocean-shadow)] space-y-4">
          <h2 className="text-base font-bold text-[var(--ocean-navy)]">
            Kontrak REST & WebSocket untuk Integrasi Flutter
          </h2>
          <div className="space-y-3">
            {API_CONTRACTS.map((api) => (
              <div
                key={api.endpoint}
                className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-[#1F2F6B] text-white font-mono text-[11px] font-bold">
                      {api.method}
                    </span>
                    <code className="font-mono text-xs font-bold text-[var(--ocean-navy)] truncate">
                      {api.endpoint}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copySample(api.endpoint, api.sample)}
                    className="min-h-[34px] px-3 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-semibold shrink-0"
                  >
                    {copiedEndpoint === api.endpoint ? "Tersalin" : "Salin JSON"}
                  </button>
                </div>
                <p className="text-xs text-[var(--ocean-text-muted)]">
                  {api.purpose}
                </p>
                <pre className="p-2.5 rounded-lg bg-[var(--ocean-surface)] border border-[var(--ocean-border)] text-[11px] font-mono overflow-x-auto text-[var(--ocean-text)]">
                  {api.sample}
                </pre>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
