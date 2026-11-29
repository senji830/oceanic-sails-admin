"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import {
  applyWeatherScenario,
  INITIAL_CATCH_REPORTS,
  INITIAL_CLEARANCES,
  INITIAL_FLUTTER_LOGS,
  INITIAL_SOS_ALERTS,
  INITIAL_VESSELS,
} from "@/lib/simulation-data";
import type {
  CatchReport,
  FlutterSyncEvent,
  PreDepartureClearance,
  SosAlert,
  TechnicalItemStatus,
  Vessel,
  WeatherScenario,
} from "@/lib/types";

export interface AdminSession {
  email: string;
  name: string;
  role: string;
  companyName: string;
  harborBranch: string;
  signedInAt: string;
}

interface OceanicContextValue {
  hydrated: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  session: AdminSession | null;
  loginAdmin: (payload: {
    email: string;
    name?: string;
    harborBranch: string;
  }) => void;
  logoutAdmin: () => void;
  vessels: Vessel[];
  weatherScenario: WeatherScenario;
  setWeatherScenario: (scenario: WeatherScenario) => void;
  nudgeFleetTelemetry: () => void;
  sosAlerts: SosAlert[];
  triggerSimulatedSos: (vesselId?: string, reason?: string) => SosAlert;
  acknowledgeSos: (alertId: string, note: string) => void;
  resolveSos: (alertId: string) => void;
  catchReports: CatchReport[];
  addCatchReport: (report: CatchReport) => void;
  verifyCatchReport: (reportId: string, note?: string) => void;
  flagCatchDiscrepancy: (reportId: string, note: string) => void;
  updateCatchReportValues: (
    reportId: string,
    updates: Partial<
      Pick<
        CatchReport,
        "capital" | "companySharePercent" | "reportedTaxPaid" | "items"
      >
    >
  ) => void;
  clearances: PreDepartureClearance[];
  toggleCrewPresence: (clearanceId: string, crewId: string) => void;
  updateClearanceLogistics: (
    clearanceId: string,
    logistics: PreDepartureClearance["logistics"]
  ) => void;
  updateTechnicalCheck: (
    clearanceId: string,
    checkId: string,
    status: TechnicalItemStatus,
    inspectorNote: string
  ) => void;
  signCaptainDigital: (clearanceId: string, signatureStroke: string) => void;
  verifyPortAdmin: (
    clearanceId: string,
    status: "disetujui" | "revisi",
    note: string
  ) => void;
  issueECertificate: (clearanceId: string) => void;
  flutterLogs: FlutterSyncEvent[];
  pushFlutterSimulationEvent: (
    module: FlutterSyncEvent["module"],
    customSummary?: string
  ) => void;
  resetSimulation: () => void;
}

const OceanicContext = createContext<OceanicContextValue | null>(null);

const STORAGE_KEY = "oceanic_sails_sim_v1";

interface PersistedState {
  session: AdminSession | null;
  weatherScenario: WeatherScenario;
  vessels: Vessel[];
  sosAlerts: SosAlert[];
  catchReports: CatchReport[];
  clearances: PreDepartureClearance[];
  flutterLogs: FlutterSyncEvent[];
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  session: null,
  weatherScenario: "normal",
  vessels: INITIAL_VESSELS,
  sosAlerts: INITIAL_SOS_ALERTS,
  catchReports: INITIAL_CATCH_REPORTS,
  clearances: INITIAL_CLEARANCES,
  flutterLogs: INITIAL_FLUTTER_LOGS,
};

let memoryState: PersistedState | null = null;
const storeListeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of storeListeners) {
    listener();
  }
}

function readClientSnapshot(): PersistedState {
  if (memoryState) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      memoryState = {
        session: parsed.session ?? null,
        weatherScenario: parsed.weatherScenario ?? "normal",
        vessels:
          Array.isArray(parsed.vessels) && parsed.vessels.length > 0
            ? parsed.vessels
            : INITIAL_VESSELS,
        sosAlerts: Array.isArray(parsed.sosAlerts)
          ? parsed.sosAlerts
          : INITIAL_SOS_ALERTS,
        catchReports:
          Array.isArray(parsed.catchReports) && parsed.catchReports.length > 0
            ? parsed.catchReports
            : INITIAL_CATCH_REPORTS,
        clearances:
          Array.isArray(parsed.clearances) && parsed.clearances.length > 0
            ? parsed.clearances
            : INITIAL_CLEARANCES,
        flutterLogs: Array.isArray(parsed.flutterLogs)
          ? parsed.flutterLogs
          : INITIAL_FLUTTER_LOGS,
      };
      return memoryState;
    }
  } catch {
    // Abaikan storage korup
  }
  memoryState = DEFAULT_PERSISTED_STATE;
  return memoryState;
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED_STATE;
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      memoryState = null;
      notifyListeners();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  const prev = readClientSnapshot();
  const next = updater(prev);
  memoryState = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Abaikan batas kuota storage
  }
  notifyListeners();
}

const themeListeners = new Set<() => void>();

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getThemeServerSnapshot(): "light" | "dark" {
  return "light";
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

function subscribeNoop() {
  return () => {};
}

function nowTimeWib(): string {
  const d = new Date();
  return (
    d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }) + " WIB"
  );
}

export function OceanicProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const state = useSyncExternalStore(
    subscribeStore,
    readClientSnapshot,
    getServerSnapshot
  );

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("theme", next);
      document.cookie = `theme=${encodeURIComponent(next)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Abaikan kegagalan storage
    }
    for (const listener of themeListeners) listener();
  };

  const loginAdmin = ({
    email,
    name,
    harborBranch,
  }: {
    email: string;
    name?: string;
    harborBranch: string;
  }) => {
    updateStore((prev) => ({
      ...prev,
      session: {
        email,
        name: name || "Raka Pradipta",
        role: "Admin Perusahaan Perikanan",
        companyName: "PT Oceanic Sails Nusantara",
        harborBranch,
        signedInAt: new Date().toISOString(),
      },
    }));
  };

  const logoutAdmin = () => {
    updateStore((prev) => ({ ...prev, session: null }));
  };

  const withAppendedLog = (
    prev: PersistedState,
    event: Omit<FlutterSyncEvent, "id" | "timestamp">
  ): FlutterSyncEvent[] => [
    {
      ...event,
      id: `fl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowTimeWib(),
    },
    ...prev.flutterLogs.slice(0, 19),
  ];

  const setWeatherScenario = (scenario: WeatherScenario) => {
    updateStore((prev) => ({
      ...prev,
      weatherScenario: scenario,
      vessels: applyWeatherScenario(prev.vessels, scenario),
      flutterLogs: withAppendedLog(prev, {
        direction: "WEB -> FLUTTER",
        endpoint: "WS /stream/maritime-weather",
        module: "radar",
        summary: `Broadcast pembaruan skenario cuaca maritim (${scenario.toUpperCase()}) ke aplikasi nahkoda`,
        payloadJson: JSON.stringify(
          { scenario, updated_at: new Date().toISOString() },
          null,
          2
        ),
      }),
    }));
  };

  const nudgeFleetTelemetry = () => {
    updateStore((prev) => ({
      ...prev,
      vessels: prev.vessels.map((v, idx) => {
        if (v.status === "siap_berangkat" || v.status === "sandar") return v;
        const dx = idx % 2 === 0 ? 6 : -4;
        const dy = idx === 1 ? 3 : -5;
        const nx = Math.max(80, Math.min(920, v.chartX + dx));
        const ny = Math.max(80, Math.min(520, v.chartY + dy));
        return {
          ...v,
          chartX: nx,
          chartY: ny,
          lat: Number((v.lat + dy * -0.008).toFixed(4)),
          lng: Number((v.lng + dx * 0.012).toFixed(4)),
          trail: [...v.trail.slice(-5), { x: nx, y: ny }],
          lastTelemetryAt: new Date().toISOString(),
        };
      }),
      flutterLogs: withAppendedLog(prev, {
        direction: "FLUTTER -> WEB",
        endpoint: "PUT /api/v1/telemetry/coordinates",
        module: "radar",
        summary: "Sinkronisasi koordinat GPS terbaru dari seluruh armada berlayar",
        payloadJson: JSON.stringify(
          { event: "TELEMETRY_PING", synced_at: new Date().toISOString() },
          null,
          2
        ),
      }),
    }));
  };

  const triggerSimulatedSos = (vesselId?: string, reason?: string): SosAlert => {
    const snap = readClientSnapshot();
    const target =
      snap.vessels.find((v) => v.id === vesselId) ??
      snap.vessels.find((v) => v.status === "berlayar") ??
      snap.vessels[0];

    const newAlert: SosAlert = {
      id: `sos-${Date.now()}`,
      vesselId: target.id,
      vesselName: target.name,
      captain: target.captain,
      lat: target.lat,
      lng: target.lng,
      chartX: target.chartX,
      chartY: target.chartY,
      triggeredAt: new Date().toISOString(),
      reason:
        reason ||
        "Sinyal SOS darurat dari tombol panik aplikasi Flutter Nahkoda (kebocoran ruang mesin)",
      severity: "kritis",
      state: "aktif",
      crewOnBoard: target.crewCount,
      batteryPercent: 48,
      source: "Flutter Captain App",
    };

    updateStore((prev) => ({
      ...prev,
      sosAlerts: [newAlert, ...prev.sosAlerts],
      vessels: prev.vessels.map((v) =>
        v.id === target.id
          ? { ...v, status: "darurat_sos", speedKnots: 0.8 }
          : v
      ),
      flutterLogs: withAppendedLog(prev, {
        direction: "FLUTTER -> WEB",
        endpoint: "POST /api/v1/sos/dispatch",
        module: "sos",
        summary: `SOS DARURAT diterima dari ${target.name} (${target.lat.toFixed(3)}, ${target.lng.toFixed(3)})`,
        payloadJson: JSON.stringify(newAlert, null, 2),
      }),
    }));

    return newAlert;
  };

  const acknowledgeSos = (alertId: string, note: string) => {
    updateStore((prev) => ({
      ...prev,
      sosAlerts: prev.sosAlerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              state: "ditangani",
              responseNote:
                note ||
                "Tim SAR dan kapal pendamping terdekat sedang menuju lokasi.",
            }
          : a
      ),
      flutterLogs: withAppendedLog(prev, {
        direction: "WEB -> FLUTTER",
        endpoint: "PATCH /api/v1/sos/acknowledge",
        module: "sos",
        summary: `Admin merespons sinyal SOS ${alertId}: ${note}`,
        payloadJson: JSON.stringify(
          { alert_id: alertId, state: "ditangani", note },
          null,
          2
        ),
      }),
    }));
  };

  const resolveSos = (alertId: string) => {
    updateStore((prev) => {
      const found = prev.sosAlerts.find((a) => a.id === alertId);
      return {
        ...prev,
        sosAlerts: prev.sosAlerts.map((a) =>
          a.id === alertId ? { ...a, state: "selesai" } : a
        ),
        vessels: found
          ? prev.vessels.map((v) =>
              v.id === found.vesselId && v.status === "darurat_sos"
                ? { ...v, status: "berlayar", speedKnots: 7.5 }
                : v
            )
          : prev.vessels,
      };
    });
  };

  const addCatchReport = (report: CatchReport) => {
    updateStore((prev) => ({
      ...prev,
      catchReports: [report, ...prev.catchReports],
      flutterLogs: withAppendedLog(prev, {
        direction:
          report.submittedVia === "Flutter Nahkoda"
            ? "FLUTTER -> WEB"
            : "WEB -> FLUTTER",
        endpoint: "POST /api/v1/catch-reports",
        module: "keuangan",
        summary: `Laporan tangkapan ${report.tripCode} (${report.vesselName}) masuk antrean rekapitulasi`,
        payloadJson: JSON.stringify(
          {
            trip_code: report.tripCode,
            vessel: report.vesselName,
            items_count: report.items.length,
          },
          null,
          2
        ),
      }),
    }));
  };

  const verifyCatchReport = (reportId: string, note?: string) => {
    updateStore((prev) => ({
      ...prev,
      catchReports: prev.catchReports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              verificationStatus: "terverifikasi",
              auditNote:
                note ||
                "Terverifikasi oleh Admin Perusahaan. Perhitungan modal, titipan, dan pajak sesuai.",
            }
          : r
      ),
    }));
  };

  const flagCatchDiscrepancy = (reportId: string, note: string) => {
    updateStore((prev) => ({
      ...prev,
      catchReports: prev.catchReports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              verificationStatus: "selisih_audit",
              auditNote: note,
            }
          : r
      ),
    }));
  };

  const updateCatchReportValues = (
    reportId: string,
    updates: Partial<
      Pick<
        CatchReport,
        "capital" | "companySharePercent" | "reportedTaxPaid" | "items"
      >
    >
  ) => {
    updateStore((prev) => ({
      ...prev,
      catchReports: prev.catchReports.map((r) =>
        r.id === reportId ? { ...r, ...updates } : r
      ),
    }));
  };

  const toggleCrewPresence = (clearanceId: string, crewId: string) => {
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId
          ? {
              ...c,
              crew: c.crew.map((m) =>
                m.id === crewId ? { ...m, present: !m.present } : m
              ),
            }
          : c
      ),
    }));
  };

  const updateClearanceLogistics = (
    clearanceId: string,
    logistics: PreDepartureClearance["logistics"]
  ) => {
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId ? { ...c, logistics } : c
      ),
    }));
  };

  const updateTechnicalCheck = (
    clearanceId: string,
    checkId: string,
    status: TechnicalItemStatus,
    inspectorNote: string
  ) => {
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId
          ? {
              ...c,
              technicalChecks: c.technicalChecks.map((t) =>
                t.id === checkId ? { ...t, status, inspectorNote } : t
              ),
            }
          : c
      ),
    }));
  };

  const signCaptainDigital = (clearanceId: string, signatureStroke: string) => {
    const tokenHash = `OS-SIG-${Math.random()
      .toString(16)
      .slice(2, 10)
      .toUpperCase()}`;
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId
          ? {
              ...c,
              captainSignature: {
                ...c.captainSignature,
                signed: true,
                signedAt: new Date().toISOString(),
                signatureStroke,
                tokenHash,
              },
            }
          : c
      ),
      flutterLogs: withAppendedLog(prev, {
        direction: "FLUTTER -> WEB",
        endpoint: "POST /api/v1/pre-departure/captain-sign",
        module: "kelayakan",
        summary: `Pengesahan digital nahkoda diterima (${tokenHash})`,
        payloadJson: JSON.stringify(
          { clearance_id: clearanceId, token_hash: tokenHash },
          null,
          2
        ),
      }),
    }));
  };

  const verifyPortAdmin = (
    clearanceId: string,
    status: "disetujui" | "revisi",
    note: string
  ) => {
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId
          ? {
              ...c,
              portAdminVerification: {
                status,
                adminName: prev.session?.name || "Admin Perusahaan & Pelabuhan",
                verifiedAt: new Date().toISOString(),
                note,
              },
            }
          : c
      ),
    }));
  };

  const issueECertificate = (clearanceId: string) => {
    const certNo = `E-SLK/OS/2026/11/${String(
      Math.floor(10000 + Math.random() * 89999)
    )}`;
    const issuedAt = new Date().toISOString();
    const validUntil = new Date(Date.now() + 14 * 86400000).toISOString();
    updateStore((prev) => ({
      ...prev,
      clearances: prev.clearances.map((c) =>
        c.id === clearanceId
          ? {
              ...c,
              eCertificate: {
                issued: true,
                certificateNo: certNo,
                issuedAt,
                validUntil,
              },
            }
          : c
      ),
      flutterLogs: withAppendedLog(prev, {
        direction: "WEB -> FLUTTER",
        endpoint: "POST /api/v1/pre-departure/e-certificate",
        module: "kelayakan",
        summary: `E-Sertifikasi Melaut ${certNo} diterbitkan dan dikirim ke perangkat Nahkoda`,
        payloadJson: JSON.stringify(
          {
            clearance_id: clearanceId,
            certificate_no: certNo,
            issued_at: issuedAt,
          },
          null,
          2
        ),
      }),
    }));
  };

  const pushFlutterSimulationEvent = (
    module: FlutterSyncEvent["module"],
    customSummary?: string
  ) => {
    if (module === "sos") {
      triggerSimulatedSos(
        "v-samudra-04",
        customSummary ||
          "Uji sinyal SOS dari aplikasi Flutter Nahkoda: gangguan kemudi di WPP 712"
      );
      return;
    }
    if (module === "radar") {
      nudgeFleetTelemetry();
      return;
    }
    if (module === "keuangan") {
      const code = `TRP-2026-11-${Math.floor(100 + Math.random() * 899)}`;
      addCatchReport({
        id: `cr-${Date.now()}`,
        tripCode: code,
        vesselId: "v-mina-09",
        vesselName: "KM Mina Kencana 09",
        captain: "Capt. Bagus Pratama",
        wppZone: "WPP-NRI 711",
        landingPort: "PPS Muara Baru",
        submittedAt: new Date().toISOString(),
        submittedVia: "Flutter Nahkoda",
        capital: {
          fuelCost: 28500000,
          iceAndPreservationCost: 5200000,
          foodAndFreshWaterCost: 4100000,
          portAndRetributionFee: 1850000,
        },
        items: [
          {
            id: `ci-${Date.now()}-1`,
            species: "Kakap Merah Segar",
            category: "utama",
            ownerLabel: "Perusahaan",
            weightKg: 1450,
            pricePerKg: 64000,
          },
          {
            id: `ci-${Date.now()}-2`,
            species: "Kerapu Sunu (Titipan ABK)",
            category: "titipan",
            ownerLabel: "Titipan Awak Kapal",
            weightKg: 210,
            pricePerKg: 82000,
          },
        ],
        companySharePercent: 60,
        pnbpTaxRatePercent: 5,
        pphTaxRatePercent: 2.5,
        reportedTaxPaid: 6960000,
        verificationStatus: "menunggu",
      });
      return;
    }
    if (module === "kelayakan") {
      signCaptainDigital(
        state.clearances[0]?.id || "clr-mina-09",
        "TTD Digital Capt. Bagus (Flutter App)"
      );
    }
  };

  const resetSimulation = () => {
    updateStore((prev) => ({
      ...DEFAULT_PERSISTED_STATE,
      session: prev.session,
    }));
  };

  return (
    <OceanicContext.Provider
      value={{
        hydrated,
        theme,
        toggleTheme,
        session: state.session,
        loginAdmin,
        logoutAdmin,
        vessels: state.vessels,
        weatherScenario: state.weatherScenario,
        setWeatherScenario,
        nudgeFleetTelemetry,
        sosAlerts: state.sosAlerts,
        triggerSimulatedSos,
        acknowledgeSos,
        resolveSos,
        catchReports: state.catchReports,
        addCatchReport,
        verifyCatchReport,
        flagCatchDiscrepancy,
        updateCatchReportValues,
        clearances: state.clearances,
        toggleCrewPresence,
        updateClearanceLogistics,
        updateTechnicalCheck,
        signCaptainDigital,
        verifyPortAdmin,
        issueECertificate,
        flutterLogs: state.flutterLogs,
        pushFlutterSimulationEvent,
        resetSimulation,
      }}
    >
      {children}
    </OceanicContext.Provider>
  );
}

export function useOceanic() {
  const ctx = useContext(OceanicContext);
  if (!ctx) {
    throw new Error("useOceanic harus digunakan di dalam OceanicProvider");
  }
  return ctx;
}
