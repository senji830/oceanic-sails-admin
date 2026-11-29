"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OceanicLogo } from "@/components/oceanic-logo";
import {
  ClearanceSealIcon,
  CloseIcon,
  FlutterSyncIcon,
  LedgerTaxIcon,
  MenuIcon,
  MoonIcon,
  RadarIcon,
  SosBeaconIcon,
  SunIcon,
} from "@/components/icons";
import { useOceanic } from "@/context/oceanic-context";
import { formatCoords } from "@/lib/simulation-data";
import type { WeatherScenario } from "@/lib/types";

interface NavGroup {
  groupLabel: string;
  items: Array<{
    href: string;
    label: string;
    shortDesc: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }>;
}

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
    weatherScenario,
    setWeatherScenario,
    sosAlerts,
    catchReports,
    clearances,
    resetSimulation,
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

  const navGroups: NavGroup[] = [
    {
      groupLabel: "Operasi Laut",
      items: [
        {
          href: "/dashboard",
          label: "Live Radar & SOS",
          shortDesc: "Koordinat, cuaca, darurat",
          icon: RadarIcon,
          badgeCount: activeSos.length > 0 ? activeSos.length : undefined,
        },
        {
          href: "/dashboard/kelayakan",
          label: "Kesiapan Melaut",
          shortDesc: "Verifikasi 5 tahap & izin",
          icon: ClearanceSealIcon,
          badgeCount: pendingClearances > 0 ? pendingClearances : undefined,
        },
      ],
    },
    {
      groupLabel: "Keuangan & Flutter",
      items: [
        {
          href: "/dashboard/keuangan",
          label: "Rekapitulasi & Pajak",
          shortDesc: "Modal, utama vs titipan",
          icon: LedgerTaxIcon,
          badgeCount: pendingReports > 0 ? pendingReports : undefined,
        },
        {
          href: "/dashboard/flutter-sync",
          label: "Simulasi Flutter",
          shortDesc: "Kontrak API & dorong event",
          icon: FlutterSyncIcon,
        },
      ],
    },
  ];

  // Gerbang autentikasi simulasi untuk akses dasbor
  if (hydrated && !session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--ocean-bg)]">
        <div className="max-w-md w-full rounded-2xl bg-[var(--ocean-surface)] border border-[var(--ocean-border)] p-7 shadow-[var(--ocean-shadow)] space-y-5 text-center animate-ocean-enter">
          <div className="flex justify-center">
            <OceanicLogo size="md" subtitle="Sesi Admin Diperlukan" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[var(--ocean-navy)]">
              Sesi Admin Belum Aktif
            </h1>
            <p className="text-sm text-[var(--ocean-text-muted)]">
              Masuk sebagai Admin Perusahaan untuk membuka Live Radar, Rekapitulasi Pajak, dan Verifikasi Melaut.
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
                  harborBranch: "PPS Muara Baru, Jakarta (Pusat)",
                })
              }
              className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface-alt)] hover:bg-[var(--ocean-surface-hover)] text-[var(--ocean-navy)] text-sm font-semibold px-4"
            >
              Masuk Simulasi Cepat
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
          collapsed ? "w-[88px]" : "w-[272px]"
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
              subtitle={collapsed ? undefined : "Kendali Armada"}
            />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas menu samping" : "Ciutkan menu samping"}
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

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1.5">
              {!collapsed && (
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ocean-text-muted)]">
                  {group.groupLabel}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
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
                        className={`relative min-h-[46px] px-3 py-2 rounded-xl flex items-center gap-3 ocean-ease transition-all ${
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
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold truncate">
                                {item.label}
                              </span>
                              {item.badgeCount !== undefined && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                                    item.href === "/dashboard"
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
                            <p
                              className={`text-[11px] truncate ${
                                isActive
                                  ? "text-white/80"
                                  : "text-[var(--ocean-text-muted)]"
                              }`}
                            >
                              {item.shortDesc}
                            </p>
                          </div>
                        )}
                        {collapsed && item.badgeCount !== undefined && (
                          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--ocean-border)] space-y-2">
          {!collapsed && (
            <div className="p-3 rounded-xl bg-[var(--ocean-surface-alt)] border border-[var(--ocean-border)]">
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
            className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--ocean-border)] hover:bg-[var(--ocean-danger-bg)] hover:text-[var(--ocean-danger)] hover:border-[var(--ocean-danger-border)] text-xs font-bold text-[var(--ocean-text)] ocean-ease transition-colors"
          >
            {collapsed ? "Keluar" : "Keluar Sesi Admin"}
          </button>
        </div>
      </aside>

      {/* Drawer Navigasi Mobile/Tablet */}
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
          <div className="w-[290px] max-w-[85vw] h-full bg-[var(--ocean-surface)] border-r border-[var(--ocean-border)] flex flex-col p-4 animate-ocean-enter">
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
            <nav className="flex-1 py-4 space-y-5 overflow-y-auto">
              {navGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-1.5">
                  <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ocean-text-muted)]">
                    {group.groupLabel}
                  </p>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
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
                </div>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                router.push("/login");
              }}
              className="min-h-[44px] rounded-xl border border-[var(--ocean-border)] font-bold text-sm text-[var(--ocean-danger)]"
            >
              Keluar Sesi Admin
            </button>
          </div>
        </div>
      )}

      {/* Area Utama */}
      <div className="flex-1 min-w-0 flex flex-col print:block">
        <header className="sticky top-0 z-30 print:hidden border-b border-[var(--ocean-border)] bg-[var(--ocean-surface)]/95 backdrop-blur-sm">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden min-h-[44px] px-3 rounded-xl border border-[var(--ocean-border)] bg-[var(--ocean-surface)] inline-flex items-center gap-2 text-sm font-semibold"
              >
                <MenuIcon />
                <span>Menu</span>
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--ocean-teal-soft)] text-[var(--ocean-teal)] text-[11px] font-bold">
                    Mode Simulasi
                  </span>
                  <span className="hidden sm:inline text-xs text-[var(--ocean-text-muted)] truncate">
                    Siap Integrasi Flutter
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Kontrol skenario cuaca maritim global */}
              <div className="hidden md:flex items-center gap-2">
                <label
                  htmlFor="global-weather-select"
                  className="text-xs font-semibold text-[var(--ocean-text-muted)]"
                >
                  Simulasi Cuaca:
                </label>
                <select
                  id="global-weather-select"
                  value={weatherScenario}
                  onChange={(e) =>
                    setWeatherScenario(e.target.value as WeatherScenario)
                  }
                  className="h-[38px] py-1 px-2.5 leading-normal rounded-lg border border-[var(--ocean-border-strong)] bg-[var(--ocean-surface)] text-xs font-semibold text-[var(--ocean-text)]"
                >
                  <option value="normal">Normal Nusantara</option>
                  <option value="monsoon">Angin Muson Kuat</option>
                  <option value="storm_south">Badai Siklon Selatan</option>
                </select>
              </div>

              <button
                type="button"
                onClick={resetSimulation}
                className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-3 rounded-lg border border-[var(--ocean-border)] hover:bg-[var(--ocean-surface-hover)] text-xs font-semibold text-[var(--ocean-text)] ocean-ease transition-colors"
              >
                Reset Simulasi
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "light"
                    ? "Pindah ke Mode Jaga Malam"
                    : "Pindah ke Mode Siang"
                }
                className="min-h-[40px] min-w-[40px] px-3 rounded-lg border border-[var(--ocean-border)] hover:bg-[var(--ocean-surface-hover)] inline-flex items-center gap-1.5 text-xs font-semibold"
              >
                {theme === "light" ? <MoonIcon /> : <SunIcon />}
                <span className="hidden xl:inline">
                  {theme === "light" ? "Malam" : "Siang"}
                </span>
              </button>
            </div>
          </div>

          {/* Pita Peringatan Dini SOS Global */}
          {activeSos.length > 0 && (
            <div
              role="alert"
              aria-live="assertive"
              className="border-t border-[var(--ocean-danger-border)] bg-[var(--ocean-danger-bg)] text-[var(--ocean-danger)] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <SosBeaconIcon className="w-5 h-5 shrink-0" />
                <p className="text-xs sm:text-sm font-bold truncate">
                  PERINGATAN DINI SOS ({activeSos.length} Aktif):{" "}
                  <span className="font-semibold">
                    {activeSos[0].vesselName} ({formatCoords(activeSos[0].lat, activeSos[0].lng)})
                  </span>{" "}
                  <span className="hidden md:inline font-normal">
                    : {activeSos[0].reason}
                  </span>
                </p>
              </div>
              <Link
                href={`/dashboard?focus=${activeSos[0].vesselId}`}
                className="min-h-[36px] px-3.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold inline-flex items-center shrink-0"
              >
                Lacak & Tangani di Radar
              </Link>
            </div>
          )}
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0 max-w-[1440px] print:max-w-none w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
