"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OceanicLogo } from "@/components/oceanic-logo";
import {
  ClearanceSealIcon,
  CloseIcon,
  LedgerTaxIcon,
  MenuIcon,
  MoonIcon,
  RadarIcon,
  SosBeaconIcon,
  SunIcon,
} from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import { formatCoords } from "@/lib/simulation-data";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    session,
    logoutAdmin,
    loginAdmin,
    theme,
    toggleTheme,
    sosAlerts,
    catchReports,
    clearances,
  } = useOceanic();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  const activeSos = sosAlerts.filter((a) => a.state === "aktif");
  const pendingReports = catchReports.filter(
    (r) => r.verificationStatus !== "terverifikasi"
  ).length;
  const pendingClearances = clearances.filter((c) => !c.eCertificate.issued).length;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    {
      href: "/dashboard",
      label: "Live Radar & SOS",
      icon: RadarIcon,
      badgeCount: activeSos.length > 0 ? activeSos.length : undefined,
      isDanger: true,
    },
    {
      href: "/dashboard/keuangan",
      label: "Keuangan & Pajak",
      icon: LedgerTaxIcon,
      badgeCount: pendingReports > 0 ? pendingReports : undefined,
      isDanger: false,
    },
    {
      href: "/dashboard/kelayakan",
      label: "Kesiapan Melaut",
      icon: ClearanceSealIcon,
      badgeCount: pendingClearances > 0 ? pendingClearances : undefined,
      isDanger: false,
    },
  ];

  if (hydrated && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--ocean-bg)]">
        <div className="max-w-md w-full rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-7 shadow-[var(--ocean-shadow)] space-y-5 text-center animate-ocean-enter">
          <div className="flex justify-center">
            <OceanicLogo size="md" subtitle="Portal Admin Perusahaan" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[var(--ocean-navy)]">
              Sesi Admin Belum Aktif
            </h1>
            <p className="text-sm text-[var(--ocean-text-muted)]">
              Masuk sebagai Admin Perusahaan untuk mengakses dasbor operasional.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              href="/login"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full bg-[#1F2F6B] hover:bg-[#172352] text-white text-sm font-bold px-5"
            >
              Ke Halaman Masuk
            </Link>
            <button
              type="button"
              onClick={() =>
                loginAdmin({
                  email: "admin@oceanicsails.id",
                  name: "Raka Pradipta",
                  harborBranch: "PPS Muara Baru, Jakarta",
                })
              }
              className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] text-sm font-semibold px-4"
            >
              Masuk Simulasi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex print:block print:min-h-0 bg-[var(--ocean-bg)] text-[var(--ocean-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1F2F6B] focus:text-white focus:font-semibold"
      >
        Lewati ke konten utama
      </a>

      {/* Sidebar Desktop */}
      <aside
        aria-label="Navigasi utama admin"
        className={`hidden lg:flex print:hidden flex-col shrink-0 border-r border-[var(--ocean-border)] bg-[var(--ocean-surface)] ocean-ease transition-[width] duration-300 ${
          collapsed ? "w-[88px]" : "w-[252px]"
        }`}
      >
        <div
          className={`border-b border-[var(--ocean-border)] flex items-center ${
            collapsed
              ? "flex-col justify-center gap-2 py-3 px-2"
              : "h-16 px-4 justify-between gap-2"
          }`}
        >
          <Link
            href="/dashboard"
            aria-label="Beranda Dasbor Oceanic Sails"
            className="min-w-0"
          >
            <OceanicLogo
              size="sm"
              showWordmark={!collapsed}
              subtitle={collapsed ? undefined : "Admin Perusahaan"}
            />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas menu" : "Ciutkan menu"}
            className="min-w-[36px] min-h-[36px] rounded-lg border border-[var(--ocean-border)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center justify-center text-xs font-bold text-[var(--ocean-navy)] shrink-0"
          >
            <span
              className={`inline-block ocean-spring transition-transform duration-300 ${
                collapsed ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            >
              «
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative min-h-[46px] px-3 py-2.5 rounded-xl flex items-center gap-3 ocean-ease transition-all ${
                      isActive
                        ? "bg-[#1F2F6B] text-white shadow-sm"
                        : "text-[var(--ocean-text)] hover:bg-[var(--ocean-surface-hover)]"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                  >
                    {isActive && !collapsed && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#F5C52B]"
                      />
                    )}
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? "text-white" : "text-[var(--ocean-teal)]"
                      }`}
                    />
                    {!collapsed && (
                      <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold truncate">
                          {item.label}
                        </span>
                        {item.badgeCount !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                              item.isDanger
                                ? "bg-[#DC2626] text-white"
                                : isActive
                                ? "bg-white/20 text-white"
                                : "bg-[var(--ocean-blue-soft)] text-[var(--ocean-blue)]"
                            }`}
                          >
                            {item.badgeCount}
                          </span>
                        )}
                      </div>
                    )}
                    {collapsed && item.badgeCount !== undefined && (
                      <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 border-t border-[var(--ocean-border)] space-y-2">
          {!collapsed && (
            <div className="px-3 py-2.5 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
              <p className="text-xs font-bold text-[var(--ocean-navy)] truncate">
                {session?.name || "Admin Simulasi"}
              </p>
              <p className="text-[11px] text-[var(--ocean-text-muted)] truncate">
                {session?.harborBranch || "PPS Muara Baru"}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              router.push("/login");
            }}
            className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--ocean-border)] hover:bg-[var(--ocean-danger-bg)] hover:text-[var(--ocean-danger)] hover:border-[var(--ocean-danger-border)] text-xs font-bold text-[var(--ocean-text)] ocean-ease transition-colors"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* Drawer Navigasi Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden print:hidden bg-slate-950/55 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileOpen(false);
              mobileTriggerRef.current?.focus();
            }
          }}
        >
          <div className="w-[270px] max-w-[85vw] h-full bg-[var(--ocean-surface)] border-r border-[var(--ocean-border)] flex flex-col p-4 animate-ocean-enter">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--ocean-border)]">
              <OceanicLogo size="sm" subtitle="Admin Perusahaan" />
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => {
                  setMobileOpen(false);
                  mobileTriggerRef.current?.focus();
                }}
                className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--ocean-border)] inline-flex items-center justify-center"
              >
                <CloseIcon />
              </button>
            </div>
            <nav className="flex-1 py-4 overflow-y-auto">
              <ul className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={`min-h-[46px] px-3 py-2.5 rounded-xl flex items-center gap-3 ${
                          isActive
                            ? "bg-[#1F2F6B] text-white"
                            : "hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-text)]"
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-bold flex-1">
                          {item.label}
                        </span>
                        {item.badgeCount !== undefined && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#DC2626] text-white">
                            {item.badgeCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                router.push("/login");
              }}
              className="min-h-[44px] rounded-xl border border-[var(--ocean-border)] font-bold text-sm text-[var(--ocean-danger)]"
            >
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Area Konten */}
      <div className="flex-1 min-w-0 flex flex-col print:block">
        <header className="sticky top-0 z-30 print:hidden border-b border-[var(--ocean-border)] bg-[var(--ocean-surface)]/95 backdrop-blur-sm">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden min-h-[42px] px-3 rounded-xl border border-[var(--ocean-border)] bg-[var(--ocean-surface)] inline-flex items-center gap-2 text-sm font-semibold"
              >
                <MenuIcon />
                <span>Menu</span>
              </button>

              <p className="text-sm font-semibold text-[var(--ocean-navy)] truncate">
                {session?.companyName || "PT Oceanic Sails Nusantara"}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--ocean-teal-soft)] text-[var(--ocean-teal)] text-xs font-semibold">
                Simulasi Web
              </span>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "light"
                    ? "Pindah ke Mode Malam"
                    : "Pindah ke Mode Siang"
                }
                className="min-h-[40px] px-3 rounded-lg border border-[var(--ocean-border)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-1.5 text-xs font-semibold"
              >
                {theme === "light" ? <MoonIcon /> : <SunIcon />}
                <span className="hidden sm:inline">
                  {theme === "light" ? "Malam" : "Siang"}
                </span>
              </button>
            </div>
          </div>

          {/* Pita Peringatan SOS Aktif */}
          {activeSos.length > 0 && (
            <div
              role="alert"
              aria-live="assertive"
              className="border-t border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <SosBeaconIcon className="w-4 h-4 shrink-0" />
                <p className="text-xs sm:text-sm font-bold truncate">
                  SOS Aktif: {activeSos[0].vesselName} ({formatCoords(activeSos[0].lat, activeSos[0].lng)})
                </p>
              </div>
              <Link
                href={`/dashboard?focus=${activeSos[0].vesselId}`}
                className="min-h-[34px] px-3.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold inline-flex items-center shrink-0"
              >
                Lihat di Radar
              </Link>
            </div>
          )}
        </header>

        <main
          id="main-content"
          className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0 max-w-[1440px] print:max-w-none w-full mx-auto"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
