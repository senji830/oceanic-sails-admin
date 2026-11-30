"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { OceanicLogo } from "@/components/oceanic-logo";
import { MoonIcon, SunIcon } from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";

const HARBOR_OPTIONS = [
  "PPS Muara Baru, Jakarta",
  "Pelabuhan Benoa, Bali",
  "PPS Bitung, Sulawesi Utara",
  "Pelabuhan Paotere, Makassar",
];

export function LoginView() {
  const router = useRouter();
  const { hydrated, session, loginAdmin, theme, toggleTheme } = useOceanic();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [harborBranch, setHarborBranch] = useState(HARBOR_OPTIONS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hydrated && session) {
      router.replace("/dashboard");
    }
  }, [hydrated, session, router]);

  function validateAndSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email admin wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Format email tidak valid.";
    }

    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    } else if (password.length < 6) {
      nextErrors.password = "Kata sandi minimal 6 karakter.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.password) passwordRef.current?.focus();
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
    }, 250);
  }

  function fillDemoCredentials() {
    setEmail("admin@oceanicsails.id");
    setPassword("oceanic2026");
    setErrors({});
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--ocean-bg)] text-[var(--ocean-text)]">
      <header className="w-full border-b border-[var(--ocean-border)] bg-[var(--ocean-surface)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <OceanicLogo size="md" subtitle="Portal Admin Perusahaan" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Aktifkan Mode Malam" : "Aktifkan Mode Siang"
            }
            className="min-h-[40px] px-3.5 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-2 text-xs font-semibold text-[var(--ocean-text)] ocean-ease transition-colors"
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
            <span>{theme === "light" ? "Mode Malam" : "Mode Siang"}</span>
          </button>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
      >
        {/* Sisi Kiri: Identitas Singkat */}
        <section className="lg:col-span-6 space-y-6 animate-ocean-enter">
          <OceanicLogo size="lg" subtitle="PT Oceanic Sails Nusantara" />

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ocean-navy)] leading-tight">
              Pusat Kendali Armada & Keuangan Maritim
            </h1>
            <p className="text-sm sm:text-base text-[var(--ocean-text-muted)] leading-relaxed max-w-lg">
              Satu portal untuk memantau koordinat kapal dan peringatan SOS, menghitung modal operasional serta pajak tanpa kebocoran, dan menerbitkan izin kesiapan melaut.
            </p>
          </div>

          <ul className="space-y-2.5 text-sm text-[var(--ocean-text)] pt-2">
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#036EF8]" aria-hidden="true" />
              <span>Radar posisi kapal & prakiraan cuaca maritim</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
              <span>Notifikasi darurat SOS beserta lokasi terakhir kapal</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#3499A6]" aria-hidden="true" />
              <span>Rekap modal, tangkapan utama vs titipan, dan E-Sertifikasi</span>
            </li>
          </ul>
        </section>

        {/* Sisi Kanan: Form Masuk Admin */}
        <section className="lg:col-span-6 lg:max-w-md lg:ml-auto w-full">
          <div className="rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-6 sm:p-8 shadow-[var(--ocean-shadow)]">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[var(--ocean-navy)]">
                Masuk Admin
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ocean-text-muted)] mt-1">
                Masuk menggunakan akun Admin Perusahaan Oceanic Sails.
              </p>
            </div>

            <form onSubmit={validateAndSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-[var(--ocean-text)] mb-1.5"
                >
                  Email Admin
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
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm text-[var(--ocean-text)] focus:border-[var(--ocean-blue)]"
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
                    className="text-xs font-semibold text-[var(--ocean-blue)] hover:underline"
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
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm text-[var(--ocean-text)] focus:border-[var(--ocean-blue)]"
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
                  Pelabuhan Operasional
                </label>
                <select
                  id="harbor-branch"
                  value={harborBranch}
                  onChange={(e) => setHarborBranch(e.target.value)}
                  className="w-full h-[44px] py-1.5 px-3.5 leading-normal rounded-xl border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-sm text-[var(--ocean-text)]"
                >
                  {HARBOR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-full bg-[#1F2F6B] hover:bg-[#172352] active:scale-[0.99] text-white font-bold text-sm ocean-ease transition-all disabled:opacity-60"
                >
                  {submitting ? "Memproses..." : "Masuk"}
                </button>

                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="w-full min-h-[42px] rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] font-semibold text-xs ocean-ease transition-colors"
                >
                  Isi Akun Demo Simulasi
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
