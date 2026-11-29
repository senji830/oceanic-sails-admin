"use client";

import React, { useEffect, useState } from "react";
import { LedgerTaxIcon, PrinterIcon } from "@/components/icons";
import { ModalPortal } from "@/components/modal-portal";
import { useOceanic } from "@/context/oceanic-context";
import {
  calculateTripFinancials,
  formatRupiah,
} from "@/lib/simulation-data";
import type { CatchReport } from "@/lib/types";

export default function FinancialRecapitulationPage() {
  const {
    vessels,
    catchReports,
    addCatchReport,
    verifyCatchReport,
    flagCatchDiscrepancy,
    updateCatchReportValues,
  } = useOceanic();

  const [selectedId, setSelectedId] = useState<string>(
    catchReports[0]?.id || ""
  );
  const [statusFilter, setStatusFilter] = useState<
    "semua" | CatchReport["verificationStatus"]
  >("semua");
  const [searchTerm, setSearchTerm] = useState("");
  const [newModalOpen, setNewModalOpen] = useState(false);

  // Form simulasi tambah laporan baru
  const [newVesselId, setNewVesselId] = useState(vessels[0]?.id || "v-samudra-04");
  const [newFuelCost, setNewFuelCost] = useState("30000000");
  const [newIceCost, setNewIceCost] = useState("5500000");
  const [newFoodCost, setNewFoodCost] = useState("4200000");
  const [newMainKg, setNewMainKg] = useState("2100");
  const [newMainPrice, setNewMainPrice] = useState("48000");
  const [newConsignKg, setNewConsignKg] = useState("300");
  const [newConsignPrice, setNewConsignPrice] = useState("52000");
  const [newReportedTax, setNewReportedTax] = useState("7000000");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!newModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNewModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newModalOpen]);

  const filteredReports = catchReports.filter((r) => {
    const matchStatus =
      statusFilter === "semua" || r.verificationStatus === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.tripCode.toLowerCase().includes(q) ||
      r.vesselName.toLowerCase().includes(q) ||
      r.captain.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const selectedReport =
    filteredReports.find((r) => r.id === selectedId) ??
    filteredReports[0] ??
    null;

  // Hitung agregat real dari seluruh laporan yang tampil (bukan angka statis)
  const aggregates = filteredReports.reduce(
    (acc, rep) => {
      const calc = calculateTripFinancials(rep);
      return {
        grossMain: acc.grossMain + calc.grossMainRevenue,
        capital: acc.capital + calc.totalCapital,
        consignment: acc.consignment + calc.grossConsignmentRevenue,
        taxExpected: acc.taxExpected + calc.totalCalculatedTax,
        taxLeakage: acc.taxLeakage + Math.max(0, calc.taxDiscrepancy),
      };
    },
    { grossMain: 0, capital: 0, consignment: 0, taxExpected: 0, taxLeakage: 0 }
  );

  const selectedSummary = selectedReport
    ? calculateTripFinancials(selectedReport)
    : null;

  function handleExportCsv() {
    const headers = [
      "Kode Trip",
      "Kapal",
      "Nahkoda",
      "Status Verifikasi",
      "Total Modal (Rp)",
      "Bruto Tangkapan Utama (Rp)",
      "Bruto Tangkapan Titipan (Rp)",
      "Laba Bersih Dibagi (Rp)",
      "Bagian Perusahaan (Rp)",
      "Bagian Awak (Rp)",
      "Pajak PNBP+PPh Seharusnya (Rp)",
      "Pajak Disetor (Rp)",
      "Selisih Pajak (Rp)",
    ];
    const rows = filteredReports.map((r) => {
      const s = calculateTripFinancials(r);
      return [
        r.tripCode,
        r.vesselName,
        r.captain,
        r.verificationStatus,
        s.totalCapital,
        s.grossMainRevenue,
        s.grossConsignmentRevenue,
        s.netDistributableMain,
        s.companyShareAmount,
        s.crewShareAmount,
        s.totalCalculatedTax,
        r.reportedTaxPaid,
        s.taxDiscrepancy,
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rekapitulasi-oceanic-sails.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleCreateSimulatedReport(e: React.FormEvent) {
    e.preventDefault();
    const fuel = Number(newFuelCost);
    const ice = Number(newIceCost);
    const food = Number(newFoodCost);
    const mainKg = Number(newMainKg);
    const mainPrice = Number(newMainPrice);
    const consignKg = Number(newConsignKg);
    const consignPrice = Number(newConsignPrice);
    const paidTax = Number(newReportedTax);

    if (
      [fuel, ice, food, mainKg, mainPrice, consignKg, consignPrice, paidTax].some(
        (n) => Number.isNaN(n) || n < 0
      )
    ) {
      setFormError("Semua nominal dan berat wajib berupa angka positif.");
      return;
    }

    const vessel = vessels.find((v) => v.id === newVesselId) || vessels[0];
    const code = `TRP-2026-11-${Math.floor(200 + Math.random() * 799)}`;
    const newReport: CatchReport = {
      id: `cr-${Date.now()}`,
      tripCode: code,
      vesselId: vessel.id,
      vesselName: vessel.name,
      captain: vessel.captain,
      wppZone: vessel.wppZone.split(" ")[0],
      landingPort: vessel.homePort,
      submittedAt: new Date().toISOString(),
      submittedVia: "Flutter Nahkoda",
      capital: {
        fuelCost: fuel,
        iceAndPreservationCost: ice,
        foodAndFreshWaterCost: food,
        portAndRetributionFee: 2000000,
      },
      items: [
        {
          id: `ci-${Date.now()}-a`,
          species: "Tuna / Pelagis Utama",
          category: "utama",
          ownerLabel: "Perusahaan",
          weightKg: mainKg,
          pricePerKg: mainPrice,
        },
        ...(consignKg > 0
          ? [
              {
                id: `ci-${Date.now()}-b`,
                species: "Hasil Tangkap Titipan ABK",
                category: "titipan" as const,
                ownerLabel: "Titipan Awak Kapal",
                weightKg: consignKg,
                pricePerKg: consignPrice,
              },
            ]
          : []),
      ],
      companySharePercent: 60,
      pnbpTaxRatePercent: 5,
      pphTaxRatePercent: 2.5,
      reportedTaxPaid: paidTax,
      verificationStatus: "menunggu",
    };

    addCatchReport(newReport);
    setSelectedId(newReport.id);
    setFormError("");
    setNewModalOpen(false);
  }

  function statusPill(status: CatchReport["verificationStatus"]) {
    if (status === "terverifikasi") {
      return (
        <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]">
          Terverifikasi
        </span>
      );
    }
    if (status === "selisih_audit") {
      return (
        <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)]">
          Selisih Audit Pajak
        </span>
      );
    }
    return (
      <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)]">
        Menunggu Verifikasi
      </span>
    );
  }

  return (
    <div className="space-y-6 animate-ocean-enter">
      {/* Header & Aksi Utama */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
            Rekapitulasi Modal, Bagi Hasil & Pajak Perikanan
          </h1>
          <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
            Audit otomatis pemisahan tangkapan utama dan titipan, rincian modal operasional, serta pencegahan kebocoran pajak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="min-h-[44px] px-4 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs sm:text-sm font-bold"
          >
            + Simulasi Laporan Tangkapan
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] px-4 rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-xs sm:text-sm font-semibold text-[var(--ocean-navy)]"
          >
            Ekspor CSV Transparan
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-4 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold"
          >
            <PrinterIcon />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Angka Real Hasil Perhitungan State (bervariasi ukuran untuk hierarki visual) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 p-5 rounded-2xl bg-[#1F2F6B] text-white shadow-[var(--ocean-shadow)]">
          <p className="text-xs font-semibold text-white/80">
            Bruto Tangkapan Utama ({filteredReports.length} Trip)
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1.5">
            {formatRupiah(aggregates.grossMain)}
          </p>
          <p className="text-xs text-white/80 mt-2">
            Total Modal Operasional: {formatRupiah(aggregates.capital)}
          </p>
        </div>

        <div className="md:col-span-4 p-5 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)]">
          <p className="text-xs font-semibold text-[var(--ocean-teal)]">
            Tangkapan Titipan (Rekening Terpisah)
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[var(--ocean-navy)] mt-1.5">
            {formatRupiah(aggregates.consignment)}
          </p>
          <p className="text-xs text-[var(--ocean-text-muted)] mt-2">
            Tidak bercampur dengan pembagian hasil modal utama perusahaan.
          </p>
        </div>

        <div
          className={`md:col-span-4 p-5 rounded-2xl border ${
            aggregates.taxLeakage > 0
              ? "bg-[var(--ocean-danger-bg)] border-[var(--ocean-danger-border)]"
              : "bg-[var(--ocean-success-bg)] border-[var(--ocean-success-border)]"
          }`}
        >
          <p
            className={`text-xs font-bold ${
              aggregates.taxLeakage > 0
                ? "text-[var(--ocean-danger)]"
                : "text-[var(--ocean-success)]"
            }`}
          >
            Deteksi Selisih / Potensi Kebocoran Pajak
          </p>
          <p
            className={`text-2xl font-extrabold font-mono tabular-nums mt-1.5 ${
              aggregates.taxLeakage > 0
                ? "text-[var(--ocean-danger)]"
                : "text-[var(--ocean-success)]"
            }`}
          >
            {formatRupiah(aggregates.taxLeakage)}
          </p>
          <p className="text-xs text-[var(--ocean-text)] mt-2">
            Kewajiban PNBP + PPh terhitung: {formatRupiah(aggregates.taxExpected)}
          </p>
        </div>
      </div>

      {/* Filter & Layout 2 Kolom: Daftar Trip + Audit Rinci */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Antrean Laporan Tangkapan */}
        <section
          aria-labelledby="trip-list-heading"
          className="xl:col-span-5 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] shadow-[var(--ocean-shadow)] overflow-hidden"
        >
          <div className="p-4 border-b border-[var(--ocean-border)] space-y-3">
            <h2
              id="trip-list-heading"
              className="text-base font-bold text-[var(--ocean-navy)]"
            >
              Daftar Laporan Tangkapan
            </h2>

            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="report-search" className="sr-only">
                Cari kode trip atau kapal
              </label>
              <input
                id="report-search"
                type="search"
                placeholder="Cari kode trip / kapal..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 min-h-[40px] px-3 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs sm:text-sm"
              />
              <label htmlFor="report-status" className="sr-only">
                Filter status audit
              </label>
              <select
                id="report-status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "semua" | CatchReport["verificationStatus"]
                  )
                }
                className="h-[40px] py-1.5 px-3 leading-normal rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-semibold"
              >
                <option value="semua">Semua Status</option>
                <option value="menunggu">Menunggu Verifikasi</option>
                <option value="selisih_audit">Selisih Pajak</option>
                <option value="terverifikasi">Terverifikasi</option>
              </select>
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <LedgerTaxIcon className="w-8 h-8 mx-auto text-[var(--ocean-text-muted)]" />
              <p className="text-sm font-bold text-[var(--ocean-navy)]">
                Belum ada laporan yang cocok
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("semua");
                }}
                className="min-h-[40px] px-4 rounded-full bg-[#1F2F6B] text-white text-xs font-bold"
              >
                Tampilkan Semua Laporan
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--ocean-border)]">
              {filteredReports.map((rep) => {
                const s = calculateTripFinancials(rep);
                const active = selectedReport?.id === rep.id;
                return (
                  <li key={rep.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(rep.id)}
                      className={`w-full text-left p-4 space-y-2 ocean-ease transition-colors ${
                        active
                          ? "bg-[var(--ocean-blue-soft)]/70 border-l-4 border-l-[#036EF8]"
                          : "hover:bg-[var(--ocean-surface-hover)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--ocean-blue)]">
                          {rep.tripCode}
                        </span>
                        {statusPill(rep.verificationStatus)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[var(--ocean-navy)]">
                          {rep.vesselName}
                        </p>
                        <p className="text-xs text-[var(--ocean-text-muted)]">
                          {rep.captain} | {rep.landingPort}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="font-mono font-semibold tabular-nums">
                          Utama: {formatRupiah(s.grossMainRevenue)}
                        </span>
                        {s.hasTaxLeakRisk ? (
                          <span className="font-bold text-[var(--ocean-danger)]">
                            Selisih Pajak {formatRupiah(s.taxDiscrepancy)}
                          </span>
                        ) : (
                          <span className="text-[var(--ocean-success)] font-semibold">
                            Pajak Klop
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Kolom Kanan: Rincian Audit Transparan Trip Terpilih */}
        {selectedReport && selectedSummary && (
          <section
            aria-labelledby="audit-detail-heading"
            className="xl:col-span-7 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--ocean-border)]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--ocean-teal)]">
                    {selectedReport.tripCode}
                  </span>
                  {statusPill(selectedReport.verificationStatus)}
                </div>
                <h2
                  id="audit-detail-heading"
                  className="text-xl font-bold text-[var(--ocean-navy)] mt-1"
                >
                  {selectedReport.vesselName}
                </h2>
                <p className="text-xs text-[var(--ocean-text-muted)]">
                  Nahkoda: {selectedReport.captain} | Pelabuhan Bongkar:{" "}
                  {selectedReport.landingPort} ({selectedReport.submittedVia})
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => verifyCatchReport(selectedReport.id)}
                  className="min-h-[40px] px-4 rounded-full bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                >
                  Verifikasi Sah
                </button>
                <button
                  type="button"
                  onClick={() =>
                    flagCatchDiscrepancy(
                      selectedReport.id,
                      "Ditandai Admin Perusahaan untuk pengecekan ulang nota timbangan & bukti setor pajak."
                    )
                  }
                  className="min-h-[40px] px-4 rounded-full border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] text-xs font-bold"
                >
                  Tandai Selisih Audit
                </button>
              </div>
            </div>

            {selectedReport.auditNote && (
              <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] text-xs text-[var(--ocean-text)]">
                <strong className="text-[var(--ocean-navy)]">Catatan Audit: </strong>
                {selectedReport.auditNote}
              </div>
            )}

            {/* Bagian 1: Rincian Modal Operasional Perusahaan */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                  1. Rincian Modal Operasional Perusahaan (Dapat Disimulasikan)
                </h3>
                <span className="font-mono text-sm font-bold text-[var(--ocean-navy)] tabular-nums">
                  Total: {formatRupiah(selectedSummary.totalCapital)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  {
                    key: "fuelCost" as const,
                    label: "Bahan Bakar Solar (Rp)",
                    value: selectedReport.capital.fuelCost,
                  },
                  {
                    key: "iceAndPreservationCost" as const,
                    label: "Es & Pengawetan Palka (Rp)",
                    value: selectedReport.capital.iceAndPreservationCost,
                  },
                  {
                    key: "foodAndFreshWaterCost" as const,
                    label: "Konsumsi & Air Tawar (Rp)",
                    value: selectedReport.capital.foodAndFreshWaterCost,
                  },
                  {
                    key: "portAndRetributionFee" as const,
                    label: "Tambat & Retribusi TPI (Rp)",
                    value: selectedReport.capital.portAndRetributionFee,
                  },
                ].map((field) => (
                  <div
                    key={field.key}
                    className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]"
                  >
                    <label
                      htmlFor={`cap-${field.key}`}
                      className="block text-[var(--ocean-text-muted)] font-semibold mb-1"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`cap-${field.key}`}
                      type="number"
                      min={0}
                      step={100000}
                      value={field.value}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        updateCatchReportValues(selectedReport.id, {
                          capital: {
                            ...selectedReport.capital,
                            [field.key]: val,
                          },
                        });
                      }}
                      className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono font-bold text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Bagian 2: Pemisahan Tangkapan Utama vs Titipan */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                2. Pemisahan Tangkapan Utama Perusahaan vs. Tangkapan Titipan
              </h3>

              <div className="overflow-x-auto rounded-xl border border-[var(--ocean-border)]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[var(--ocean-surface-alt)] border-b border-[var(--ocean-border)] text-[var(--ocean-text-muted)]">
                      <th className="py-2.5 px-3 font-bold">Jenis Tangkapan</th>
                      <th className="py-2.5 px-3 font-bold">Kategori</th>
                      <th className="py-2.5 px-3 font-bold text-right">Berat (kg)</th>
                      <th className="py-2.5 px-3 font-bold text-right">Harga/kg</th>
                      <th className="py-2.5 px-3 font-bold text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ocean-border)]">
                    {selectedReport.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 px-3 font-semibold text-[var(--ocean-text)]">
                          {item.species}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              item.category === "utama"
                                ? "bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)]"
                                : "bg-[var(--ocean-teal-soft)] text-[var(--ocean-teal)]"
                            }`}
                          >
                            {item.category === "utama" ? "Utama" : "Titipan"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {item.weightKg.toLocaleString("id-ID")}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {formatRupiah(item.pricePerKg)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                          {formatRupiah(item.weightKg * item.pricePerKg)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pembagian Hasil Bersih */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--ocean-navy)]">
                      Bagi Hasil Tangkapan Utama
                    </span>
                    <span className="font-mono font-bold text-[var(--ocean-blue)]">
                      {selectedReport.companySharePercent}% :{" "}
                      {100 - selectedReport.companySharePercent}%
                    </span>
                  </div>
                  <label
                    htmlFor="share-slider"
                    className="block text-[11px] text-[var(--ocean-text-muted)]"
                  >
                    Uji rasio porsi perusahaan ({selectedReport.companySharePercent}%)
                  </label>
                  <input
                    id="share-slider"
                    type="range"
                    min={40}
                    max={75}
                    value={selectedReport.companySharePercent}
                    onChange={(e) =>
                      updateCatchReportValues(selectedReport.id, {
                        companySharePercent: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#1F2F6B]"
                  />
                  <div className="space-y-1 pt-1 font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span>Laba Bersih (Bruto - Modal):</span>
                      <strong>
                        {formatRupiah(selectedSummary.netDistributableMain)}
                      </strong>
                    </div>
                    <div className="flex justify-between text-[var(--ocean-navy)]">
                      <span>Hak Perusahaan:</span>
                      <strong>
                        {formatRupiah(selectedSummary.companyShareAmount)}
                      </strong>
                    </div>
                    <div className="flex justify-between text-[var(--ocean-teal)]">
                      <span>Hak Nahkoda & ABK:</span>
                      <strong>
                        {formatRupiah(selectedSummary.crewShareAmount)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[var(--ocean-teal-soft)] border border-[var(--ocean-border)] space-y-2">
                  <span className="font-bold text-[var(--ocean-teal)] block">
                    Penyelesaian Tangkapan Titipan (Terpisah)
                  </span>
                  <p className="text-[11px] text-[var(--ocean-text)]">
                    Dikeluarkan dari basis modal kapal. Hanya dikenakan jasa palka 5%, sisanya langsung milik penitip.
                  </p>
                  <div className="space-y-1 pt-1 font-mono tabular-nums">
                    <div className="flex justify-between">
                      <span>Bruto Titipan ({selectedSummary.totalConsignmentWeightKg} kg):</span>
                      <strong>
                        {formatRupiah(selectedSummary.grossConsignmentRevenue)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Jasa Pendingin & Palka (5%):</span>
                      <strong>
                        {formatRupiah(selectedSummary.consignmentAdminFee)}
                      </strong>
                    </div>
                    <div className="flex justify-between text-[var(--ocean-navy)]">
                      <span>Hak Bersih Penitip (95%):</span>
                      <strong>
                        {formatRupiah(selectedSummary.consignmentPayoutOwner)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian 3: Kalkulasi Pajak Perikanan & Anti-Kebocoran */}
            <div className="p-4 rounded-xl border border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                  3. Kalkulasi Pajak Perikanan Otomatis (PNBP {selectedReport.pnbpTaxRatePercent}% + PPh {selectedReport.pphTaxRatePercent}%)
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    selectedSummary.hasTaxLeakRisk
                      ? "bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)]"
                      : "bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]"
                  }`}
                >
                  {selectedSummary.hasTaxLeakRisk
                    ? "Peringatan Kebocoran Pajak"
                    : "Pajak Sesuai Kalkulasi"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                <div className="p-3 rounded-lg bg-[var(--ocean-surface)] border border-[var(--ocean-border)]">
                  <span className="font-sans text-[var(--ocean-text-muted)] block">
                    PNBP ({selectedReport.pnbpTaxRatePercent}%) + PPh ({selectedReport.pphTaxRatePercent}%)
                  </span>
                  <strong className="text-sm text-[var(--ocean-navy)] mt-1 block">
                    {formatRupiah(selectedSummary.totalCalculatedTax)}
                  </strong>
                </div>

                <div className="p-3 rounded-lg bg-[var(--ocean-surface)] border border-[var(--ocean-border)]">
                  <label
                    htmlFor="reported-tax-input"
                    className="font-sans text-[var(--ocean-text-muted)] block mb-1"
                  >
                    Setoran Pajak Terlapor (Rp)
                  </label>
                  <input
                    id="reported-tax-input"
                    type="number"
                    min={0}
                    step={50000}
                    value={selectedReport.reportedTaxPaid}
                    onChange={(e) =>
                      updateCatchReportValues(selectedReport.id, {
                        reportedTaxPaid: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full min-h-[34px] px-2 rounded border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-bold text-sm"
                  />
                </div>

                <div
                  className={`p-3 rounded-lg border ${
                    selectedSummary.hasTaxLeakRisk
                      ? "bg-[var(--ocean-danger-bg)] border-[var(--ocean-danger-border)] text-[var(--ocean-danger)]"
                      : "bg-[var(--ocean-success-bg)] border-[var(--ocean-success-border)] text-[var(--ocean-success)]"
                  }`}
                >
                  <span className="font-sans block">Selisih Audit Pajak</span>
                  <strong className="text-sm mt-1 block">
                    {formatRupiah(selectedSummary.taxDiscrepancy)}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Modal Tambah Simulasi Laporan Tangkapan */}
      {newModalOpen && (
        <ModalPortal>
          <div
            className="fixed inset-0 z-50 print:hidden bg-slate-950/55 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-catch-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setNewModalOpen(false);
            }}
          >
          <div className="w-full max-w-lg rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 shadow-2xl animate-ocean-enter max-h-[90vh] overflow-y-auto">
            <h2
              id="new-catch-title"
              className="text-lg font-bold text-[var(--ocean-navy)]"
            >
              Simulasi Input Laporan Tangkapan Baru
            </h2>
            <p className="text-xs text-[var(--ocean-text-muted)] mt-1 mb-4">
              Meniru payload laporan hasil tangkap yang dikirim dari aplikasi Flutter Nahkoda saat sandar di pelabuhan.
            </p>

            <form onSubmit={handleCreateSimulatedReport} className="space-y-3 text-xs">
              <div>
                <label htmlFor="new-vessel" className="block font-bold mb-1">
                  Kapal Pelapor
                </label>
                <select
                  id="new-vessel"
                  value={newVesselId}
                  onChange={(e) => setNewVesselId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm"
                >
                  {vessels.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.captain})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="new-fuel" className="block font-bold mb-1">
                    Modal BBM (Rp)
                  </label>
                  <input
                    id="new-fuel"
                    type="number"
                    value={newFuelCost}
                    onChange={(e) => setNewFuelCost(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="new-ice" className="block font-bold mb-1">
                    Modal Es (Rp)
                  </label>
                  <input
                    id="new-ice"
                    type="number"
                    value={newIceCost}
                    onChange={(e) => setNewIceCost(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="new-food" className="block font-bold mb-1">
                    Konsumsi (Rp)
                  </label>
                  <input
                    id="new-food"
                    type="number"
                    value={newFoodCost}
                    onChange={(e) => setNewFoodCost(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="new-main-kg" className="block font-bold mb-1">
                    Berat Tangkapan Utama (kg)
                  </label>
                  <input
                    id="new-main-kg"
                    type="number"
                    value={newMainKg}
                    onChange={(e) => setNewMainKg(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="new-main-price" className="block font-bold mb-1">
                    Harga Utama / kg (Rp)
                  </label>
                  <input
                    id="new-main-price"
                    type="number"
                    value={newMainPrice}
                    onChange={(e) => setNewMainPrice(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="new-consign-kg" className="block font-bold mb-1">
                    Berat Titipan ABK (kg)
                  </label>
                  <input
                    id="new-consign-kg"
                    type="number"
                    value={newConsignKg}
                    onChange={(e) => setNewConsignKg(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="new-consign-price" className="block font-bold mb-1">
                    Harga Titipan / kg (Rp)
                  </label>
                  <input
                    id="new-consign-price"
                    type="number"
                    value={newConsignPrice}
                    onChange={(e) => setNewConsignPrice(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-tax-paid" className="block font-bold mb-1">
                  Setoran Pajak Terlapor (Rp) - coba isi lebih kecil untuk uji deteksi selisih
                </label>
                <input
                  id="new-tax-paid"
                  type="number"
                  value={newReportedTax}
                  onChange={(e) => setNewReportedTax(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-bold text-[var(--ocean-danger)]">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="min-h-[42px] px-4 rounded-full border border-[var(--ocean-border)] font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white font-bold"
                >
                  Simpan & Hitung Otomatis
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
