export type WeatherScenario = "normal" | "monsoon" | "storm_south";

export type SafeZoneStatus = "aman" | "waspada" | "bahaya";

export type VesselStatus = "berlayar" | "siap_berangkat" | "sandar" | "darurat_sos";

export interface MaritimeWeather {
  windKnots: number;
  windDirection: string;
  waveMeters: number;
  visibilityKm: number;
  seaTempC: number;
  conditionLabel: string;
  zoneStatus: SafeZoneStatus;
  advisory: string;
}

export interface Vessel {
  id: string;
  name: string;
  registrationNo: string;
  callSign: string;
  gt: number;
  captain: string;
  crewCount: number;
  status: VesselStatus;
  wppZone: string;
  homePort: string;
  destinationPort: string;
  lat: number;
  lng: number;
  /** Normalized radar coordinates on our Nusantara sea chart (0..1000 x 0..600) */
  chartX: number;
  chartY: number;
  trail: Array<{ x: number; y: number }>;
  headingDeg: number;
  speedKnots: number;
  fuelPercent: number;
  iceHoldPercent: number;
  lastTelemetryAt: string;
  weather: MaritimeWeather;
}

export type SosSeverity = "kritis" | "siaga";
export type SosState = "aktif" | "ditangani" | "selesai";

export interface SosAlert {
  id: string;
  vesselId: string;
  vesselName: string;
  captain: string;
  lat: number;
  lng: number;
  chartX: number;
  chartY: number;
  triggeredAt: string;
  reason: string;
  severity: SosSeverity;
  state: SosState;
  crewOnBoard: number;
  batteryPercent: number;
  responseNote?: string;
  source: "Flutter Captain App" | "AIS Beacon" | "Simulasi Admin";
}

export interface CatchLineItem {
  id: string;
  species: string;
  category: "utama" | "titipan";
  ownerLabel: string;
  weightKg: number;
  pricePerKg: number;
}

export interface OperationalCapital {
  fuelCost: number;
  iceAndPreservationCost: number;
  foodAndFreshWaterCost: number;
  portAndRetributionFee: number;
}

export interface CatchReport {
  id: string;
  tripCode: string;
  vesselId: string;
  vesselName: string;
  captain: string;
  wppZone: string;
  landingPort: string;
  submittedAt: string;
  submittedVia: "Flutter Nahkoda" | "Input Admin";
  capital: OperationalCapital;
  items: CatchLineItem[];
  companySharePercent: number;
  pnbpTaxRatePercent: number;
  pphTaxRatePercent: number;
  reportedTaxPaid: number;
  verificationStatus: "menunggu" | "terverifikasi" | "selisih_audit";
  auditNote?: string;
}

export type TechnicalItemStatus = "laik" | "perhatian" | "tidak_laik";

export interface CrewMemberCheck {
  id: string;
  name: string;
  role: string;
  certNo: string;
  present: boolean;
}

export interface TechnicalCheckItem {
  id: string;
  category: "mesin" | "keselamatan" | "komunikasi" | "navigasi";
  label: string;
  detail: string;
  status: TechnicalItemStatus;
  inspectorNote: string;
}

export interface PreDepartureClearance {
  id: string;
  vesselId: string;
  vesselName: string;
  registrationNo: string;
  gt: number;
  voyageCode: string;
  routePlan: string;
  departurePort: string;
  targetZone: string;
  durationDays: number;
  plannedDeparture: string;
  plannedReturn: string;
  crew: CrewMemberCheck[];
  logistics: {
    fuelLiters: number;
    fuelRequiredLiters: number;
    fuelCostRp: number;
    iceBlocks: number;
    iceRequiredBlocks: number;
    preservationCostRp: number;
    freshWaterLiters: number;
    consumptionCostRp: number;
  };
  technicalChecks: TechnicalCheckItem[];
  captainSignature: {
    signed: boolean;
    captainName: string;
    signedAt?: string;
    signatureStroke?: string;
    tokenHash?: string;
  };
  portAdminVerification: {
    status: "menunggu" | "disetujui" | "revisi";
    adminName: string;
    verifiedAt?: string;
    note?: string;
  };
  eCertificate: {
    issued: boolean;
    certificateNo?: string;
    issuedAt?: string;
    validUntil?: string;
  };
}

export interface FlutterSyncEvent {
  id: string;
  timestamp: string;
  direction: "FLUTTER -> WEB" | "WEB -> FLUTTER";
  endpoint: string;
  module: "radar" | "sos" | "keuangan" | "kelayakan";
  summary: string;
  payloadJson: string;
}
