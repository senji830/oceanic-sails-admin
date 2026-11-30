"use client";

import React, { useEffect, useState } from "react";
import { PrinterIcon } from "@/components/icons";
import { ModalPortal } from "@/components/modal-portal";
import { useOceanic } from "@/context/oceanic-context";
import { calculateTripFinancials, formatRupiah } from "@/lib/simulation-data";
import type { CatchReport } from "@/lib/types";

export default function FinancialRecapitulationPage() {
  const {
    vessels,
    catchReports,
    addCatchReport,
    verifyCatchReport,
    flagCatchDiscrepancy,
  } = useOceanic();

  const [selectedId, setSelectedId] = useState<string>(
    catchReports[0]?.id || ""
  );
  const [statusFilter, setStatusFilter] = useState<
    "semua" | CatchReport["verificationStatus"]
  >("semua");
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [newVesselId, setNewVesselId] = useState(
    vessels[0]?.id || "v-samudra-04"
  );
  const [newFuelCost, setNewFuelCost] = useState("30000000");
  const [newMainKg, setNewMainKg] = useState("2100");
  const [newConsignKg, setNewConsignKg] = useState("300");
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

  const filteredReports = catchReports.filter(
    (r) => statusFilter === "semua" || r.verificationStatus === statusFilter
  );

  const selectedReport =
    filteredReports.find((r) => r.id === selectedId) ??
    filteredReports[0] ??
    null;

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
      "Status",
      "Modal Operasional (Rp)",
      "Tangkapan Utama (Rp)",
      "Tangkapan Titipan (Rp)",
      "Hak Perusahaan (Rp)",
      "Hak Awak (Rp)",
      "Pajak Seharusnya (Rp)",
      "Pajak Disetor (Rp)",
      "Selisih Pajak (Rp)",
    ];
    const rows = filteredReports.map((r) => {
      const s = calculateTripFinancials(r);
      return [
        r.tripCode,
        r.vesselName,
        r.verificationStatus,
        s.totalCapital,
        s.grossMainRevenue,
        s.grossConsignmentRevenue,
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
    link.download = "rekap-keuangan-oceanic-sails.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleCreateReport(e: React.FormEvent) {
    e.preventDefault();
    const fuel = Number(newFuelCost);
    const mainKg = Number(newMainKg);
    const consignKg = Number(newConsignKg);
    const paidTax = Number(newReportedTax);

    if ([fuel, mainKg, consignKg, paidTax].some((n) => Number.isNaN(n) || n < 0)) {
      setFormError("Semua nilai harus berupa angka positif.");
      return;
    }

    const vessel = vessels.find((v) => v.id === newVesselId) || vessels[0];
    const newReport: CatchReport = {
      id: `cr-${Date.now()}`,
      tripCode: `TRP-2026-11-${Math.floor(200 + Math.random() * 799)}`,
      vesselId: vessel.id,
      vesselName: vessel.name,
      captain: vessel.captain,
      wppZone: vessel.wppZone.split(" ")[0],
      landingPort: vessel.homePort,
      submittedAt: new Date().toISOString(),
      submittedVia: "Flutter Nahkoda",
      capital: {
        fuelCost: fuel,
        iceAndPreservationCost: 5500000,
        foodAndFreshWaterCost: 4200000,
        portAndRetributionFee: 2000000,
      },
      items: [
        {
          id: `ci-${Date.now()}-a`,
          species: "Tuna / Pelagis Utama",
          category: "utama",
          ownerLabel: "Perusahaan",
          weightKg: mainKg,
          pricePerKg: 48000,
        },
        ...(consignKg > 0
          ? [
              {
                id: `ci-${Date.now()}-b`,
                species: "Tangkapan Titipan ABK",
                category: "titipan" as const,
                ownerLabel: "Titipan Awak Kapal",
                weightKg: consignKg,
                pricePerKg: 52000,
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
          Selisih Pajak
        </span>
      );
    }
    return (
      <span className="whitespace-nowrap inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--ocean-warn-bg)] text-[var(--ocean-warn)]">
        Menunggu
      </span>
    );
  }

  return (
    <div className="space-y-6 animate-ocean-enter">
      {/* Header khusus saat dicetak */}
      <div className="hidden print:block border-b-2 border-[#1F2F6B] pb-3">
        <h2 className="text-lg font-extrabold text-[#1F2F6B]">
          PT Oceanic Sails Nusantara | Laporan Keuangan & Pajak Perikanan
        </h2>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ocean-navy)]">
            Rekapitulasi Modal, Bagi Hasil & Pajak
          </h1>
          <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
            Pemisahan tangkapan utama dan titipan, rincian modal kapal, serta pemeriksaan pajak otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="min-h-[42px] px-4 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-xs sm:text-sm font-bold"
          >
            + Tambah Laporan
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[42px] px-4 rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-xs sm:text-sm font-semibold text-[var(--ocean-navy)]"
          >
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-4 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold"
          >
            <PrinterIcon />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* 3 Ringkasan Utama */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#1F2F6B] text-white shadow-[var(--ocean-shadow)]">
          <p className="text-xs font-semibold text-white/80">
            Bruto Tangkapan Utama ({filteredReports.length} Trip)
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
            {formatRupiah(aggregates.grossMain)}
          </p>
          <p className="text-xs text-white/80 mt-1.5">
            Modal Operasional: {formatRupiah(aggregates.capital)}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)]">
          <p className="text-xs font-semibold text-[var(--ocean-teal)]">
            Tangkapan Titipan (Terpisah)
          </p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[var(--ocean-navy)] mt-1">
            {formatRupiah(aggregates.consignment)}
          </p>
          <p className="text-xs text-[var(--ocean-text-muted)] mt-1.5">
            Tidak dihitung dalam modal kapal.
          </p>
        </div>

        <div
          className={`p-5 rounded-2xl border ${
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
            Selisih Audit Pajak
          </p>
          <p
            className={`text-2xl font-extrabold font-mono tabular-nums mt-1 ${
              aggregates.taxLeakage > 0
                ? "text-[var(--ocean-danger)]"
                : "text-[var(--ocean-success)]"
            }`}
          >
            {formatRupiah(aggregates.taxLeakage)}
          </p>
          <p className="text-xs text-[var(--ocean-text)] mt-1.5">
            Kewajiban Pajak: {formatRupiah(aggregates.taxExpected)}
          </p>
        </div>
      </div>

      {/* Daftar Trip + Rincian Audit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-4 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] shadow-[var(--ocean-shadow)] overflow-hidden print:hidden">
          <div className="p-4 border-b border-[var(--ocean-border)] flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--ocean-navy)]">
              Daftar Trip
            </h2>
            <label htmlFor="report-status" className="sr-only">
              Filter status laporan
            </label>
            <select
              id="report-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "semua" | CatchReport["verificationStatus"]
                )
              }
              className="h-[36px] py-1 px-2.5 leading-normal rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-semibold"
            >
              <option value="semua">Semua</option>
              <option value="menunggu">Menunggu</option>
              <option value="selisih_audit">Selisih Pajak</option>
              <option value="terverifikasi">Terverifikasi</option>
            </select>
          </div>

          <ul className="divide-y divide-[var(--ocean-border)]">
            {filteredReports.map((rep) => {
              const s = calculateTripFinancials(rep);
              const active = selectedReport?.id === rep.id;
              return (
                <li key={rep.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(rep.id)}
                    className={`w-full text-left p-4 space-y-1.5 ocean-ease transition-colors ${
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
                    <p className="text-sm font-bold text-[var(--ocean-navy)]">
                      {rep.vesselName}
                    </p>
                    <p className="text-xs font-mono text-[var(--ocean-text-muted)] tabular-nums">
                      Utama: {formatRupiah(s.grossMainRevenue)}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {selectedReport && selectedSummary && (
          <section className="xl:col-span-8 rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--ocean-border)]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--ocean-teal)]">
                    {selectedReport.tripCode}
                  </span>
                  {statusPill(selectedReport.verificationStatus)}
                </div>
                <h2 className="text-lg font-bold text-[var(--ocean-navy)] mt-1">
                  {selectedReport.vesselName}
                </h2>
                <p className="text-xs text-[var(--ocean-text-muted)]">
                  Nahkoda: {selectedReport.captain} | {selectedReport.landingPort}
                </p>
              </div>

              <div className="flex gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => verifyCatchReport(selectedReport.id)}
                  className="min-h-[38px] px-4 rounded-full bg-[#0F5132] hover:bg-[#0B3D25] text-white text-xs font-bold"
                >
                  Verifikasi Sah
                </button>
                <button
                  type="button"
                  onClick={() =>
                    flagCatchDiscrepancy(
                      selectedReport.id,
                      "Ditandai untuk pengecekan ulang nota lelang dan bukti setor pajak."
                    )
                  }
                  className="min-h-[38px] px-3.5 rounded-full border border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] text-xs font-bold"
                >
                  Tandai Selisih
                </button>
              </div>
            </div>

            {/* 1. Modal Operasional */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <h3 className="font-bold text-[var(--ocean-navy)]">
                  1. Rincian Modal Operasional
                </h3>
                <strong className="font-mono tabular-nums">
                  {formatRupiah(selectedSummary.totalCapital)}
                </strong>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">Solar / BBM</span>
                  <strong className="font-mono tabular-nums">
                    {formatRupiah(selectedReport.capital.fuelCost)}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">Es & Pengawetan</span>
                  <strong className="font-mono tabular-nums">
                    {formatRupiah(selectedReport.capital.iceAndPreservationCost)}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">Konsumsi & Air</span>
                  <strong className="font-mono tabular-nums">
                    {formatRupiah(selectedReport.capital.foodAndFreshWaterCost)}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
                  <span className="text-[var(--ocean-text-muted)] block">Tambat & TPI</span>
                  <strong className="font-mono tabular-nums">
                    {formatRupiah(selectedReport.capital.portAndRetributionFee)}
                  </strong>
                </div>
              </div>
            </div>

            {/* 2. Pemisahan Tangkapan & Bagi Hasil */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                2. Pemisahan Tangkapan Utama vs. Titipan & Bagi Hasil
              </h3>

              <div className="overflow-x-auto rounded-xl border border-[var(--ocean-border)]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[var(--ocean-surface-alt)] border-b border-[var(--ocean-border)] text-[var(--ocean-text-muted)]">
                      <th className="py-2.5 px-3 font-bold">Jenis Ikan</th>
                      <th className="py-2.5 px-3 font-bold">Kategori</th>
                      <th className="py-2.5 px-3 font-bold text-right">Berat</th>
                      <th className="py-2.5 px-3 font-bold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ocean-border)]">
                    {selectedReport.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 px-3 font-semibold">{item.species}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              item.category === "utama"
                                ? "bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)]"
                                : "bg-[var(--ocean-teal-soft)] text-[var(--ocean-teal)]"
                            }`}
                          >
                            {item.category === "utama" ? "Utama" : "Titipan"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {item.weightKg.toLocaleString("id-ID")} kg
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                          {formatRupiah(item.weightKg * item.pricePerKg)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div className="p-3.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-1">
                  <span className="font-sans font-bold text-[var(--ocean-navy)] block mb-1">
                    Bagi Hasil Bersih Utama ({selectedReport.companySharePercent}% :{" "}
                    {100 - selectedReport.companySharePercent}%)
                  </span>
                  <div className="flex justify-between">
                    <span className="font-sans">Perusahaan:</span>
                    <strong>{formatRupiah(selectedSummary.companyShareAmount)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans">Nahkoda & ABK:</span>
                    <strong>{formatRupiah(selectedSummary.crewShareAmount)}</strong>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--ocean-teal-soft)] border border-[var(--ocean-border)] space-y-1">
                  <span className="font-sans font-bold text-[var(--ocean-teal)] block mb-1">
                    Rekap Tangkapan Titipan (Terpisah)
                  </span>
                  <div className="flex justify-between">
                    <span className="font-sans">Jasa Palka (5%):</span>
                    <strong>{formatRupiah(selectedSummary.consignmentAdminFee)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans">Hak Penitip (95%):</span>
                    <strong>{formatRupiah(selectedSummary.consignmentPayoutOwner)}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Pajak Perikanan */}
            <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--ocean-navy)]">
                  3. Pajak Perikanan (PNBP {selectedReport.pnbpTaxRatePercent}% + PPh {selectedReport.pphTaxRatePercent}%)
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    selectedSummary.hasTaxLeakRisk
                      ? "bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)]"
                      : "bg-[var(--ocean-success-bg)] text-[var(--ocean-success)]"
                  }`}
                >
                  {selectedSummary.hasTaxLeakRisk ? "Ada Selisih" : "Klop"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs font-mono tabular-nums">
                <div>
                  <span className="font-sans text-[var(--ocean-text-muted)] block">
                    Seharusnya
                  </span>
                  <strong>{formatRupiah(selectedSummary.totalCalculatedTax)}</strong>
                </div>
                <div>
                  <span className="font-sans text-[var(--ocean-text-muted)] block">
                    Disetor
                  </span>
                  <strong>{formatRupiah(selectedReport.reportedTaxPaid)}</strong>
                </div>
                <div>
                  <span className="font-sans text-[var(--ocean-text-muted)] block">
                    Selisih
                  </span>
                  <strong
                    className={
                      selectedSummary.hasTaxLeakRisk
                        ? "text-[var(--ocean-danger)]"
                        : "text-[var(--ocean-success)]"
                    }
                  >
                    {formatRupiah(selectedSummary.taxDiscrepancy)}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Modal Tambah Laporan Sederhana */}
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
            <div className="w-full max-w-md rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 shadow-2xl animate-ocean-enter">
              <h2
                id="new-catch-title"
                className="text-lg font-bold text-[var(--ocean-navy)] mb-4"
              >
                Tambah Laporan Tangkapan
              </h2>

              <form onSubmit={handleCreateReport} className="space-y-3 text-xs">
                <div>
                  <label htmlFor="new-vessel" className="block font-bold mb-1">
                    Kapal
                  </label>
                  <select
                    id="new-vessel"
                    value={newVesselId}
                    onChange={(e) => setNewVesselId(e.target.value)}
                    className="w-full h-[42px] py-1.5 px-3 leading-normal rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm"
                  >
                    {vessels.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="new-fuel" className="block font-bold mb-1">
                      Modal Solar (Rp)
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
                    <label htmlFor="new-tax-paid" className="block font-bold mb-1">
                      Pajak Disetor (Rp)
                    </label>
                    <input
                      id="new-tax-paid"
                      type="number"
                      value={newReportedTax}
                      onChange={(e) => setNewReportedTax(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="new-main-kg" className="block font-bold mb-1">
                      Tangkapan Utama (kg)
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
                    <label htmlFor="new-consign-kg" className="block font-bold mb-1">
                      Tangkapan Titipan (kg)
                    </label>
                    <input
                      id="new-consign-kg"
                      type="number"
                      value={newConsignKg}
                      onChange={(e) => setNewConsignKg(e.target.value)}
                      className="w-full min-h-[40px] px-2.5 rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] font-mono"
                    />
                  </div>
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
                    className="min-h-[40px] px-4 rounded-full border border-[var(--ocean-border)] font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-5 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white font-bold"
                  >
                    Simpan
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
