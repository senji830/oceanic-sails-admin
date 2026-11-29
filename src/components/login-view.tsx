"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { OceanicLogo } from "@/components/oceanic-logo";
import {
  ClearanceSealIcon,
  CloseIcon,
  FlutterSyncIcon,
  LedgerTaxIcon,
  MoonIcon,
  RadarIcon,
  SosBeaconIcon,
  SunIcon,
} from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";

const HARBOR_OPTIONS = [
  "PPS Muara Baru, Jakarta (Pusat)",
  "Pelabuhan Benoa, Bali",
  "PPS Bitung, Sulawesi Utara",
  "Pelabuhan Paotere, Makassar",
];

export function LoginView() {
  const router = useRouter();
  const { hydrated, session, loginAdmin, theme, toggleTheme, sosAlerts, vessels } =
    useOceanic();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [harborBranch, setHarborBranch] = useState(HARBOR_OPTIONS[0]);
  const [rememberSession, setRememberSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [helpOpen, setHelpOpen] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const helpBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (hydrated && session) {
      router.replace("/dashboard");
    }
  }, [hydrated, session, router]);

  useEffect(() => {
    if (!helpOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHelpOpen(false);
        helpBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [helpOpen]);

  const activeSosCount = sosAlerts.filter((a) => a.state === "aktif").length;

  function validateAndSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string; form?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email admin perusahaan wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Format email tidak valid (contoh: admin@oceanicsails.id).";
    }

    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    } else if (password.length < 6) {
      nextErrors.password = "Kata sandi minimal 6 karakter.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    window.setTimeout(() => {
      loginAdmin({
        email: trimmedEmail,
        name:
          trimmedEmail === "admin@oceanicsails.id"
            ? "Raka Pradipta"
            : trimmedEmail.split("@")[0],
        harborBranch,
      });
      router.push("/dashboard");
    }, 320);
  }

  function fillDemoCredentials() {
    setEmail("admin@oceanicsails.id");
    setPassword("oceanic2026");
    setErrors({});
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--ocean-bg)] text-[var(--ocean-text)]">
      {/* Header selaras dengan aplikasi mobile Oceanic Sails */}
      <header className="w-full border-b border-[var(--ocean-border)] bg-[var(--ocean-surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <OceanicLogo size="md" subtitle="Portal Web Admin Perusahaan" />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              ref={helpBtnRef}
              type="button"
              onClick={() => setHelpOpen(true)}
              className="min-h-[44px] px-4 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] text-sm font-medium text-[var(--ocean-text)] ocean-ease transition-colors"
            >
              Panduan Simulasi
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Aktifkan Mode Jaga Malam (gelap)"
                  : "Aktifkan Mode Siang (terang)"
              }
              className="min-h-[44px] px-3.5 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-2 text-sm font-medium text-[var(--ocean-text)] ocean-ease transition-colors"
            >
              {theme === "light" ? <MoonIcon /> : <SunIcon />}
              <span className="hidden sm:inline">
                {theme === "light" ? "Mode Malam" : "Mode Siang"}
              </span>
            </button>

            <span className="hidden md:inline-flex items-center px-3 py-1.5 rounded-full border border-[var(--ocean-border)] text-xs font-semibold text-[var(--ocean-text-muted)]">
              ID
            </span>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
      >
        {/* Kolom Kiri: Konteks Operasional & Pratinjau Modul */}
        <section className="lg:col-span-7 space-y-6 animate-ocean-enter">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[var(--ocean-teal)]">
              Simulasi Web Admin Terhubung Proyek Flutter
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ocean-navy)] leading-[1.18]">
              Kendali Armada, Pajak Perikanan, dan Kelayakan Melaut dalam Satu Layar
            </h1>
            <p className="text-base text-[var(--ocean-text-muted)] max-w-2xl leading-relaxed">
              Dirancang untuk Admin Perusahaan memantau koordinat kapal secara langsung, menerima sinyal darurat SOS dari aplikasi nahkoda, memisahkan tangkapan utama dan titipan tanpa selisih pajak, serta menerbitkan E-Sertifikasi melaut.
            </p>
          </div>

          {/* Grid fitur utama selaras dengan kotak Fitur Utama di mobile */}
          <div className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-5 sm:p-6 shadow-[var(--ocean-shadow)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[var(--ocean-navy)]">
                Modul Aktif dalam Simulasi Web
              </h2>
              <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)] font-medium">
                {vessels.length} Kapal Simulasi | {activeSosCount} SOS Aktif
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] flex items-start gap-3.5">
                <span className="p-2.5 rounded-xl bg-[var(--ocean-surface)] text-[var(--ocean-navy)] border border-[var(--ocean-border)] shrink-0">
                  <RadarIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ocean-text)]">
                    Live Radar & Cuaca Maritim
                  </h3>
                  <p className="text-xs text-[var(--ocean-text-muted)] mt-1 leading-relaxed">
                    Lacak posisi kapal, haluan, dan status zona aman perairan Nusantara.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] flex items-start gap-3.5">
                <span className="p-2.5 rounded-xl bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] border border-[var(--ocean-danger-border)] shrink-0">
                  <SosBeaconIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ocean-text)]">
                    Peringatan Dini SOS
                  </h3>
                  <p className="text-xs text-[var(--ocean-text-muted)] mt-1 leading-relaxed">
                    Terima koordinat darurat terakhir seketika dan koordinasikan tim SAR.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] flex items-start gap-3.5">
                <span className="p-2.5 rounded-xl bg-[var(--ocean-surface)] text-[var(--ocean-teal)] border border-[var(--ocean-border)] shrink-0">
                  <LedgerTaxIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ocean-text)]">
                    Modal, Bagi Hasil & Pajak
                  </h3>
                  <p className="text-xs text-[var(--ocean-text-muted)] mt-1 leading-relaxed">
                    Pisahkan tangkapan utama dan titipan serta deteksi selisih setor pajak.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)] flex items-start gap-3.5">
                <span className="p-2.5 rounded-xl bg-[var(--ocean-surface)] text-[var(--ocean-blue)] border border-[var(--ocean-border)] shrink-0">
                  <ClearanceSealIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ocean-text)]">
                    Verifikasi Kesiapan Melaut
                  </h3>
                  <p className="text-xs text-[var(--ocean-text-muted)] mt-1 leading-relaxed">
                    Audit awak, logistik, keselamatan, TTD nahkoda, dan E-Sertifikasi.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--ocean-border)] flex items-center gap-3 text-xs text-[var(--ocean-text-muted)]">
              <FlutterSyncIcon className="w-4 h-4 text-[var(--ocean-teal)] shrink-0" />
              <span>
                Data operasional pada portal ini memakai state simulasi interaktif yang disiapkan untuk integrasi API dengan aplikasi Flutter Nahkoda.
              </span>
            </div>
          </div>
        </section>

        {/* Kolom Kanan: Kartu Masuk Admin Perusahaan */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 sm:p-8 shadow-[var(--ocean-shadow)]">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-bold text-[var(--ocean-navy)]">
                  Masuk Admin Perusahaan
                </h2>
                <p className="text-sm text-[var(--ocean-text-muted)] mt-1">
                  Otorisasi akses pusat kendali armada Oceanic Sails
                </p>
              </div>
              <OceanicLogo size="sm" showWordmark={false} />
            </div>

            <form onSubmit={validateAndSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-[var(--ocean-text)] mb-1.5"
                >
                  Email Admin Perusahaan
                </label>
                <input
                  ref={emailRef}
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@oceanicsails.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "admin-email-error" : undefined}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)]/70 focus:border-[var(--ocean-blue)]"
                />
                {errors.email && (
                  <p
                    id="admin-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[var(--ocean-danger)]"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-semibold text-[var(--ocean-text)]"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-xs font-semibold text-[var(--ocean-blue)] hover:underline py-1 px-1"
                  >
                    {showPassword ? "Sembunyikan" : "Tampilkan"}
                  </button>
                </div>
                <input
                  ref={passwordRef}
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "admin-password-error" : undefined
                  }
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-[var(--ocean-text)] placeholder:text-[var(--ocean-text-muted)]/70 focus:border-[var(--ocean-blue)]"
                />
                {errors.password && (
                  <p
                    id="admin-password-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[var(--ocean-danger)]"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="harbor-branch"
                  className="block text-sm font-semibold text-[var(--ocean-text)] mb-1.5"
                >
                  Wilayah Pelabuhan Operasional
                </label>
                <select
                  id="harbor-branch"
                  value={harborBranch}
                  onChange={(e) => setHarborBranch(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-[var(--ocean-text)]"
                >
                  {HARBOR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm text-[var(--ocean-text-muted)] min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="w-4 h-4 accent-[#1F2F6B] rounded"
                  />
                  <span>Simpan sesi simulasi di peramban</span>
                </label>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-full bg-[#1F2F6B] hover:bg-[#172352] active:scale-[0.99] text-white font-bold text-sm tracking-wide ocean-ease transition-all disabled:opacity-60"
                >
                  {submitting ? "Memverifikasi Sesi..." : "Masuk ke Dasbor Admin"}
                </button>

                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="w-full min-h-[44px] rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] font-semibold text-xs sm:text-sm ocean-ease transition-colors"
                >
                  Isi Akun Simulasi Admin (admin@oceanicsails.id)
                </button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t border-[var(--ocean-border)] text-xs text-[var(--ocean-text-muted)] space-y-1">
              <p className="font-semibold text-[var(--ocean-text)]">
                Informasi Akses Simulasi
              </p>
              <p>
                Gunakan tombol pengisian cepat atau masukkan email valid dan kata sandi minimal 6 karakter untuk menguji seluruh alur dasbor.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Dialog Panduan Simulasi */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setHelpOpen(false);
              helpBtnRef.current?.focus();
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 shadow-2xl animate-ocean-enter">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2
                  id="help-dialog-title"
                  className="text-lg font-bold text-[var(--ocean-navy)]"
                >
                  Panduan Simulasi Oceanic Sails Admin
                </h2>
                <p className="text-xs text-[var(--ocean-text-muted)] mt-0.5">
                  Arsitektur web admin sebelum dihubungkan ke aplikasi Flutter
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup panduan"
                onClick={() => {
                  setHelpOpen(false);
                  helpBtnRef.current?.focus();
                }}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[var(--ocean-border)] hover:bg-[var(--ocean-surface-hover)]"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[var(--ocean-text)] leading-relaxed">
              <p>
                1. Klik <strong>Isi Akun Simulasi Admin</strong> lalu tekan{" "}
                <strong>Masuk ke Dasbor Admin</strong> untuk membuka pusat kendali.
              </p>
              <p>
                2. Di menu <strong>Live Radar & SOS</strong>, Anda dapat menekan titik kapal pada peta radar, mengubah skenario cuaca maritim, atau memicu sinyal SOS simulasi untuk melihat alur tanggap darurat.
              </p>
              <p>
                3. Di menu <strong>Rekapitulasi & Pajak</strong>, seluruh rincian modal operasional, pemisahan tangkapan utama vs titipan, bagi hasil, dan deteksi kebocoran pajak dihitung otomatis.
              </p>
              <p>
                4. Di menu <strong>Kesiapan Melaut</strong>, verifikasi 5 tahap termasuk tanda tangan digital nahkoda dan penerbitan E-Sertifikasi Melaut.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setHelpOpen(false);
                  helpBtnRef.current?.focus();
                }}
                className="min-h-[44px] px-5 rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-sm font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
