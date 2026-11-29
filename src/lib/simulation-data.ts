import type {
  CatchReport,
  FlutterSyncEvent,
  PreDepartureClearance,
  SosAlert,
  Vessel,
  WeatherScenario,
} from "./types";

export const INITIAL_VESSELS: Vessel[] = [
  {
    id: "v-samudra-04",
    name: "KM Samudra Nusantara 04",
    registrationNo: "GT.48/No.1842/Ba",
    callSign: "YDB4804",
    gt: 48,
    captain: "Capt. Hendra Wijaya",
    crewCount: 14,
    status: "berlayar",
    wppZone: "WPP-NRI 712 (Laut Jawa)",
    homePort: "Pelabuhan Muara Baru, Jakarta",
    destinationPort: "Pelabuhan Tegalsari",
    lat: -5.4218,
    lng: 109.1842,
    chartX: 390,
    chartY: 318,
    trail: [
      { x: 325, y: 365 },
      { x: 348, y: 349 },
      { x: 372, y: 332 },
      { x: 390, y: 318 },
    ],
    headingDeg: 62,
    speedKnots: 9.4,
    fuelPercent: 74,
    iceHoldPercent: 68,
    lastTelemetryAt: "2026-11-28T20:06:00+07:00",
    weather: {
      windKnots: 12,
      windDirection: "Timur Laut",
      waveMeters: 1.1,
      visibilityKm: 14,
      seaTempC: 29,
      conditionLabel: "Cerah Berawan",
      zoneStatus: "aman",
      advisory: "Aman untuk operasi tangkap purse seine dan penarikan jaring.",
    },
  },
  {
    id: "v-bahari-02",
    name: "KM Bahari Sentosa 02",
    registrationNo: "GT.65/No.2190/Bc",
    callSign: "YDB6502",
    gt: 65,
    captain: "Capt. Ridwan Mansyur",
    crewCount: 18,
    status: "darurat_sos",
    wppZone: "WPP-NRI 573 (Samudra Hindia Selatan)",
    homePort: "Pelabuhan Benoa, Bali",
    destinationPort: "Pelabuhan Benoa, Bali",
    lat: -9.3145,
    lng: 114.8421,
    chartX: 545,
    chartY: 470,
    trail: [
      { x: 515, y: 425 },
      { x: 528, y: 444 },
      { x: 538, y: 460 },
      { x: 545, y: 470 },
    ],
    headingDeg: 194,
    speedKnots: 1.2,
    fuelPercent: 42,
    iceHoldPercent: 81,
    lastTelemetryAt: "2026-11-28T20:08:40+07:00",
    weather: {
      windKnots: 27,
      windDirection: "Tenggara",
      waveMeters: 3.1,
      visibilityKm: 4.5,
      seaTempC: 26,
      conditionLabel: "Angin Kencang & Alun Tinggi",
      zoneStatus: "bahaya",
      advisory: "Waspada gelombang tinggi >2.5m di selatan Bali. Prioritaskan penarikan ke zona lindung.",
    },
  },
  {
    id: "v-sails-07",
    name: "KM Sails Perdana 07",
    registrationNo: "GT.52/No.3017/Bd",
    callSign: "YDB5207",
    gt: 52,
    captain: "Capt. Amiruddin Latief",
    crewCount: 15,
    status: "berlayar",
    wppZone: "WPP-NRI 715 (Laut Maluku - Banda)",
    homePort: "PPS Bitung, Sulawesi Utara",
    destinationPort: "PPS Bitung, Sulawesi Utara",
    lat: -1.8412,
    lng: 126.412,
    chartX: 785,
    chartY: 255,
    trail: [
      { x: 742, y: 215 },
      { x: 758, y: 230 },
      { x: 774, y: 245 },
      { x: 785, y: 255 },
    ],
    headingDeg: 138,
    speedKnots: 10.6,
    fuelPercent: 86,
    iceHoldPercent: 90,
    lastTelemetryAt: "2026-11-28T20:07:15+07:00",
    weather: {
      windKnots: 14,
      windDirection: "Utara",
      waveMeters: 1.3,
      visibilityKm: 16,
      seaTempC: 30,
      conditionLabel: "Laut Tenang",
      zoneStatus: "aman",
      advisory: "Kondisi perairan stabil untuk armada longline tuna.",
    },
  },
  {
    id: "v-mina-09",
    name: "KM Mina Kencana 09",
    registrationNo: "GT.38/No.1445/Ba",
    callSign: "YDB3809",
    gt: 38,
    captain: "Capt. Bagus Pratama",
    crewCount: 12,
    status: "siap_berangkat",
    wppZone: "WPP-NRI 711 (Selat Karimata)",
    homePort: "Pelabuhan Muara Baru, Jakarta",
    destinationPort: "Pelabuhan Pontianak",
    lat: -5.9881,
    lng: 106.7982,
    chartX: 304,
    chartY: 368,
    trail: [{ x: 304, y: 368 }],
    headingDeg: 28,
    speedKnots: 0,
    fuelPercent: 98,
    iceHoldPercent: 100,
    lastTelemetryAt: "2026-11-28T20:05:00+07:00",
    weather: {
      windKnots: 11,
      windDirection: "Barat Laut",
      waveMeters: 0.8,
      visibilityKm: 15,
      seaTempC: 29,
      conditionLabel: "Cerah di Dermaga",
      zoneStatus: "aman",
      advisory: "Menunggu penerbitan E-Sertifikasi Melaut sebelum lepas sandar.",
    },
  },
  {
    id: "v-cakra-11",
    name: "KM Cakra Samudra 11",
    registrationNo: "GT.58/No.2704/Be",
    callSign: "YDB5811",
    gt: 58,
    captain: "Capt. Fajar Setyawan",
    crewCount: 16,
    status: "berlayar",
    wppZone: "WPP-NRI 713 (Selat Makassar)",
    homePort: "Pelabuhan Paotere, Makassar",
    destinationPort: "Pelabuhan Paotere, Makassar",
    lat: -4.1124,
    lng: 118.6041,
    chartX: 608,
    chartY: 295,
    trail: [
      { x: 632, y: 332 },
      { x: 625, y: 318 },
      { x: 616, y: 304 },
      { x: 608, y: 295 },
    ],
    headingDeg: 335,
    speedKnots: 8.8,
    fuelPercent: 61,
    iceHoldPercent: 54,
    lastTelemetryAt: "2026-11-28T20:07:50+07:00",
    weather: {
      windKnots: 19,
      windDirection: "Barat",
      waveMeters: 1.9,
      visibilityKm: 9,
      seaTempC: 28,
      conditionLabel: "Hujan Ringan & Angin Sedang",
      zoneStatus: "waspada",
      advisory: "Kecepatan angin meningkat menjelang tengah malam; pertahankan haluan stabil.",
    },
  },
];

export const INITIAL_SOS_ALERTS: SosAlert[] = [
  {
    id: "sos-20261128-01",
    vesselId: "v-bahari-02",
    vesselName: "KM Bahari Sentosa 02",
    captain: "Capt. Ridwan Mansyur",
    lat: -9.3145,
    lng: 114.8421,
    chartX: 545,
    chartY: 470,
    triggeredAt: "2026-11-28T20:08:40+07:00",
    reason: "Mesin induk kehilangan daya di tengah gelombang 3.1m selatan Bali",
    severity: "kritis",
    state: "aktif",
    crewOnBoard: 18,
    batteryPercent: 34,
    source: "Flutter Captain App",
  },
];

export const INITIAL_CATCH_REPORTS: CatchReport[] = [
  {
    id: "cr-trip-091",
    tripCode: "TRP-2026-11-091",
    vesselId: "v-samudra-04",
    vesselName: "KM Samudra Nusantara 04",
    captain: "Capt. Hendra Wijaya",
    wppZone: "WPP-NRI 712",
    landingPort: "PPS Muara Baru",
    submittedAt: "2026-11-28T16:40:00+07:00",
    submittedVia: "Flutter Nahkoda",
    capital: {
      fuelCost: 34500000,
      iceAndPreservationCost: 6200000,
      foodAndFreshWaterCost: 4800000,
      portAndRetributionFee: 2100000,
    },
    items: [
      {
        id: "ci-1",
        species: "Tuna Sirip Kuning (Grade A)",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 2450,
        pricePerKg: 54000,
      },
      {
        id: "ci-2",
        species: "Cakalang Segar",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 1820,
        pricePerKg: 26000,
      },
      {
        id: "ci-3",
        species: "Cumi Pancing (Titipan ABK)",
        category: "titipan",
        ownerLabel: "Titipan Awak Kapal",
        weightKg: 410,
        pricePerKg: 48000,
      },
    ],
    companySharePercent: 60,
    pnbpTaxRatePercent: 5,
    pphTaxRatePercent: 2.5,
    reportedTaxPaid: 13471500,
    verificationStatus: "menunggu",
  },
  {
    id: "cr-trip-089",
    tripCode: "TRP-2026-11-089",
    vesselId: "v-sails-07",
    vesselName: "KM Sails Perdana 07",
    captain: "Capt. Amiruddin Latief",
    wppZone: "WPP-NRI 715",
    landingPort: "PPS Bitung",
    submittedAt: "2026-11-27T14:15:00+07:00",
    submittedVia: "Flutter Nahkoda",
    capital: {
      fuelCost: 42000000,
      iceAndPreservationCost: 7500000,
      foodAndFreshWaterCost: 5900000,
      portAndRetributionFee: 2600000,
    },
    items: [
      {
        id: "ci-4",
        species: "Tuna Mata Besar (Export)",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 3100,
        pricePerKg: 62000,
      },
      {
        id: "ci-5",
        species: "Tongkol Komo",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 1650,
        pricePerKg: 21000,
      },
      {
        id: "ci-6",
        species: "Kakap Merah (Titipan Mitra)",
        category: "titipan",
        ownerLabel: "Titipan Mitra Pelabuhan",
        weightKg: 520,
        pricePerKg: 68000,
      },
    ],
    companySharePercent: 60,
    pnbpTaxRatePercent: 5,
    pphTaxRatePercent: 2.5,
    reportedTaxPaid: 15100000,
    verificationStatus: "selisih_audit",
    auditNote: "Setoran pajak tercatat lebih rendah dari kalkulasi otomatis PNBP + PPh. Perlu rekonsiliasi nota lelang.",
  },
  {
    id: "cr-trip-087",
    tripCode: "TRP-2026-11-087",
    vesselId: "v-cakra-11",
    vesselName: "KM Cakra Samudra 11",
    captain: "Capt. Fajar Setyawan",
    wppZone: "WPP-NRI 713",
    landingPort: "Pelabuhan Paotere",
    submittedAt: "2026-11-25T11:30:00+07:00",
    submittedVia: "Flutter Nahkoda",
    capital: {
      fuelCost: 29800000,
      iceAndPreservationCost: 5100000,
      foodAndFreshWaterCost: 4300000,
      portAndRetributionFee: 1900000,
    },
    items: [
      {
        id: "ci-7",
        species: "Tenggiri Papan",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 1940,
        pricePerKg: 49000,
      },
      {
        id: "ci-8",
        species: "Kembung Banjar",
        category: "utama",
        ownerLabel: "Perusahaan",
        weightKg: 2200,
        pricePerKg: 24000,
      },
    ],
    companySharePercent: 58,
    pnbpTaxRatePercent: 5,
    pphTaxRatePercent: 2.5,
    reportedTaxPaid: 11089500,
    verificationStatus: "terverifikasi",
    auditNote: "Sesuai dengan berita acara penimbangan TPI dan faktur pajak elektronik.",
  },
];

export const INITIAL_CLEARANCES: PreDepartureClearance[] = [
  {
    id: "clr-mina-09",
    vesselId: "v-mina-09",
    vesselName: "KM Mina Kencana 09",
    registrationNo: "GT.38/No.1445/Ba",
    gt: 38,
    voyageCode: "VOY-2026-1129-A",
    routePlan: "Muara Baru -> Perairan Selat Karimata (WPP 711) -> Pontianak",
    departurePort: "Pelabuhan Muara Baru, Jakarta",
    targetZone: "WPP-NRI 711",
    durationDays: 12,
    plannedDeparture: "2026-11-29 05:30 WIB",
    plannedReturn: "2026-12-11 16:00 WIB",
    crew: [
      { id: "c1", name: "Capt. Bagus Pratama", role: "Nahkoda", certNo: "ANKAPIN-II/2024/081", present: true },
      { id: "c2", name: "Deni Kurniawan", role: "Kepala Kamar Mesin (KKM)", certNo: "ATKAPIN-II/2023/119", present: true },
      { id: "c3", name: "Syahroni", role: "Mualim I / Navigasi", certNo: "BST-2024/4421", present: true },
      { id: "c4", name: "Ilham Maulana", role: "Operator Radio & AIS", certNo: "ORU-2025/0912", present: true },
      { id: "c5", name: "8 Awak ABK Terdaftar", role: "Awak Penangkap", certNo: "BST-Kumpulan (8/8)", present: true },
    ],
    logistics: {
      fuelLiters: 8400,
      fuelRequiredLiters: 7800,
      fuelCostRp: 57120000,
      iceBlocks: 240,
      iceRequiredBlocks: 220,
      preservationCostRp: 8400000,
      freshWaterLiters: 4500,
      consumptionCostRp: 6200000,
    },
    technicalChecks: [
      {
        id: "t1",
        category: "mesin",
        label: "Kondisi Mesin Induk & Kelistrikan",
        detail: "Diesel Mitsubishi 6D22, generator cadangan 30 kVA, panel aki 24V",
        status: "laik",
        inspectorNote: "Oli, pendingin air laut, dan alternator dalam batas normal.",
      },
      {
        id: "t2",
        category: "keselamatan",
        label: "Alat Keselamatan Jiwa & Pemadam",
        detail: "18 Life Jacket SOLAS, 2 Inflatable Liferaft, 1 EPIRB 406MHz, 4 APAR",
        status: "laik",
        inspectorNote: "Masa aktif sertifikat liferaft berlaku hingga Mei 2027.",
      },
      {
        id: "t3",
        category: "komunikasi",
        label: "Perangkat Komunikasi Maritim",
        detail: "Radio VHF DSC Channel 16, Radio SSB, Telepon Satelit Darurat",
        status: "laik",
        inspectorNote: "Uji panggil ke Stasiun Radio Pantai Muara Baru berhasil.",
      },
      {
        id: "t4",
        category: "navigasi",
        label: "Instrumen Navigasi & Pelacakan",
        detail: "GPS Chartplotter, Radar X-Band, AIS Class B, Kompas Magnetik",
        status: "laik",
        inspectorNote: "Transponder sinkron dengan dasbor Oceanic Sails.",
      },
    ],
    captainSignature: {
      signed: false,
      captainName: "Capt. Bagus Pratama",
    },
    portAdminVerification: {
      status: "menunggu",
      adminName: "Raka Pradipta (Admin Perusahaan)",
    },
    eCertificate: {
      issued: false,
    },
  },
  {
    id: "clr-samudra-04",
    vesselId: "v-samudra-04",
    vesselName: "KM Samudra Nusantara 04",
    registrationNo: "GT.48/No.1842/Ba",
    gt: 48,
    voyageCode: "VOY-2026-1124-B",
    routePlan: "Muara Baru -> Perairan Laut Jawa (WPP 712) -> Tegalsari",
    departurePort: "Pelabuhan Muara Baru, Jakarta",
    targetZone: "WPP-NRI 712",
    durationDays: 14,
    plannedDeparture: "2026-11-24 04:00 WIB",
    plannedReturn: "2026-12-08 15:00 WIB",
    crew: [
      { id: "c6", name: "Capt. Hendra Wijaya", role: "Nahkoda", certNo: "ANKAPIN-I/2023/044", present: true },
      { id: "c7", name: "Wahyu Hidayat", role: "KKM", certNo: "ATKAPIN-I/2024/078", present: true },
      { id: "c8", name: "12 Awak ABK Terdaftar", role: "Awak Penangkap", certNo: "BST-Kumpulan (12/12)", present: true },
    ],
    logistics: {
      fuelLiters: 9600,
      fuelRequiredLiters: 9000,
      fuelCostRp: 65280000,
      iceBlocks: 310,
      iceRequiredBlocks: 300,
      preservationCostRp: 10850000,
      freshWaterLiters: 5200,
      consumptionCostRp: 7400000,
    },
    technicalChecks: [
      {
        id: "t5",
        category: "mesin",
        label: "Kondisi Mesin Induk & Kelistrikan",
        detail: "Yanmar 6CH-HTE, panel distribusi daya palka",
        status: "laik",
        inspectorNote: "Lolos pemeriksaan sebelum berlayar.",
      },
      {
        id: "t6",
        category: "keselamatan",
        label: "Alat Keselamatan Jiwa & Pemadam",
        detail: "20 Life Jacket, 2 Liferaft, 1 EPIRB, Flare aktif",
        status: "laik",
        inspectorNote: "Lengkap dan tersegel resmi.",
      },
      {
        id: "t7",
        category: "komunikasi",
        label: "Perangkat Komunikasi Maritim",
        detail: "VHF Ch 16, Satphone, Aplikasi Flutter Pelapor",
        status: "laik",
        inspectorNote: "Terhubung aktif.",
      },
      {
        id: "t8",
        category: "navigasi",
        label: "Instrumen Navigasi & Pelacakan",
        detail: "AIS, Radar, Echo Sounder, GPS Plotter",
        status: "laik",
        inspectorNote: "Kalibrasi GPS terverifikasi.",
      },
    ],
    captainSignature: {
      signed: true,
      captainName: "Capt. Hendra Wijaya",
      signedAt: "2026-11-24T03:22:00+07:00",
      tokenHash: "OS-SIG-8F42A19C",
    },
    portAdminVerification: {
      status: "disetujui",
      adminName: "Syahbandar & Admin Perusahaan",
      verifiedAt: "2026-11-24T03:45:00+07:00",
      note: "Seluruh kelayakan teknis dan logistik terpenuhi.",
    },
    eCertificate: {
      issued: true,
      certificateNo: "E-SLK/OS/2026/11/00482",
      issuedAt: "2026-11-24T03:46:00+07:00",
      validUntil: "2026-12-09T23:59:00+07:00",
    },
  },
];

export const INITIAL_FLUTTER_LOGS: FlutterSyncEvent[] = [
  {
    id: "fl-01",
    timestamp: "20:08:40 WIB",
    direction: "FLUTTER -> WEB",
    endpoint: "POST /api/v1/sos/dispatch",
    module: "sos",
    summary: "KM Bahari Sentosa 02 mengirim sinyal darurat SOS (Mesin induk mati di selatan Bali)",
    payloadJson: JSON.stringify(
      {
        vessel_id: "v-bahari-02",
        lat: -9.3145,
        lng: 114.8421,
        battery_pct: 34,
        reason: "ENGINE_FAILURE_HIGH_SWELL",
      },
      null,
      2
    ),
  },
  {
    id: "fl-02",
    timestamp: "20:07:50 WIB",
    direction: "FLUTTER -> WEB",
    endpoint: "PUT /api/v1/telemetry/coordinates",
    module: "radar",
    summary: "Pembaruan koordinat AIS & cuaca dari 4 kapal aktif di perairan Indonesia",
    payloadJson: JSON.stringify(
      {
        active_vessels: 4,
        weather_source: "BMKG_MARITIM_SIM",
        sync_interval_sec: 15,
      },
      null,
      2
    ),
  },
  {
    id: "fl-03",
    timestamp: "16:40:12 WIB",
    direction: "FLUTTER -> WEB",
    endpoint: "POST /api/v1/catch-reports",
    module: "keuangan",
    summary: "Capt. Hendra Wijaya mengunggah log tangkapan TRP-2026-11-091 (Utama + Titipan)",
    payloadJson: JSON.stringify(
      {
        trip_code: "TRP-2026-11-091",
        main_catch_kg: 4270,
        consignment_kg: 410,
        status: "PENDING_ADMIN_VERIFY",
      },
      null,
      2
    ),
  },
];

export interface TripFinancialSummary {
  totalCapital: number;
  grossMainRevenue: number;
  grossConsignmentRevenue: number;
  totalMainWeightKg: number;
  totalConsignmentWeightKg: number;
  netDistributableMain: number;
  companyShareAmount: number;
  crewShareAmount: number;
  consignmentAdminFee: number;
  consignmentPayoutOwner: number;
  calculatedPnbpTax: number;
  calculatedPphTax: number;
  totalCalculatedTax: number;
  taxDiscrepancy: number;
  hasTaxLeakRisk: boolean;
}

/**
 * Menghitung rekapitulasi modal, pemisahan tangkapan utama vs titipan,
 * bagi hasil bersih, serta deteksi potensi selisih/kebocoran pajak perikanan.
 */
export function calculateTripFinancials(report: CatchReport): TripFinancialSummary {
  const totalCapital =
    report.capital.fuelCost +
    report.capital.iceAndPreservationCost +
    report.capital.foodAndFreshWaterCost +
    report.capital.portAndRetributionFee;

  let grossMainRevenue = 0;
  let grossConsignmentRevenue = 0;
  let totalMainWeightKg = 0;
  let totalConsignmentWeightKg = 0;

  for (const item of report.items) {
    const subtotal = item.weightKg * item.pricePerKg;
    if (item.category === "utama") {
      grossMainRevenue += subtotal;
      totalMainWeightKg += item.weightKg;
    } else {
      grossConsignmentRevenue += subtotal;
      totalConsignmentWeightKg += item.weightKg;
    }
  }

  // Tangkapan utama menanggung modal operasional perusahaan sebelum pembagian hasil bersih
  const netDistributableMain = Math.max(0, grossMainRevenue - totalCapital);
  const companyShareAmount = Math.round(
    (netDistributableMain * report.companySharePercent) / 100
  );
  const crewShareAmount = netDistributableMain - companyShareAmount;

  // Tangkapan titipan dipisahkan total dari modal kapal: 5% biaya jasa palka/pengawetan, 95% hak penitip
  const consignmentAdminFee = Math.round(grossConsignmentRevenue * 0.05);
  const consignmentPayoutOwner = grossConsignmentRevenue - consignmentAdminFee;

  // Pajak perikanan dihitung transparan dari omzet bruto tangkapan utama agar tidak terjadi penyusutan basis pajak
  const calculatedPnbpTax = Math.round(
    (grossMainRevenue * report.pnbpTaxRatePercent) / 100
  );
  const calculatedPphTax = Math.round(
    (grossMainRevenue * report.pphTaxRatePercent) / 100
  );
  const totalCalculatedTax = calculatedPnbpTax + calculatedPphTax;
  const taxDiscrepancy = totalCalculatedTax - report.reportedTaxPaid;
  const hasTaxLeakRisk = Math.abs(taxDiscrepancy) > 50000;

  return {
    totalCapital,
    grossMainRevenue,
    grossConsignmentRevenue,
    totalMainWeightKg,
    totalConsignmentWeightKg,
    netDistributableMain,
    companyShareAmount,
    crewShareAmount,
    consignmentAdminFee,
    consignmentPayoutOwner,
    calculatedPnbpTax,
    calculatedPphTax,
    totalCalculatedTax,
    taxDiscrepancy,
    hasTaxLeakRisk,
  };
}

export function applyWeatherScenario(
  vessels: Vessel[],
  scenario: WeatherScenario
): Vessel[] {
  return vessels.map((v) => {
    if (scenario === "normal") {
      const base = INITIAL_VESSELS.find((b) => b.id === v.id);
      return base ? { ...v, weather: { ...base.weather } } : v;
    }
    if (scenario === "monsoon") {
      const isSouthOrOpen = v.id === "v-bahari-02" || v.id === "v-cakra-11";
      return {
        ...v,
        weather: {
          windKnots: isSouthOrOpen ? 28 : 21,
          windDirection: "Barat Daya",
          waveMeters: isSouthOrOpen ? 3.2 : 2.1,
          visibilityKm: isSouthOrOpen ? 4 : 8,
          seaTempC: 27,
          conditionLabel: isSouthOrOpen
            ? "Muson Barat Kuat & Gelombang Tinggi"
            : "Angin Muson Sedang",
          zoneStatus: isSouthOrOpen ? "bahaya" : "waspada",
          advisory: isSouthOrOpen
            ? "Peringatan Dini BMKG Maritim: Tunda operasi di perairan terbuka."
            : "Kurangi kecepatan jelajah dan pantau radar berkala.",
        },
      };
    }
    // storm_south
    const inSouthernBelt = v.chartY > 360 || v.id === "v-mina-09";
    return {
      ...v,
      weather: {
        windKnots: inSouthernBelt ? 33 : 16,
        windDirection: "Selatan",
        waveMeters: inSouthernBelt ? 3.8 : 1.4,
        visibilityKm: inSouthernBelt ? 3 : 12,
        seaTempC: 25,
        conditionLabel: inSouthernBelt
          ? "Badai Siklon Selatan & Hujan Lebat"
          : "Berawan Tebal",
        zoneStatus: inSouthernBelt ? "bahaya" : "aman",
        advisory: inSouthernBelt
          ? "ZONA MERAH: Seluruh kapal dilarang melintas atau berangkat menuju jalur selatan."
          : "Koridor utara dan timur masih dalam batas aman operasi.",
      },
    };
  });
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCoords(lat: number, lng: number): string {
  const latDir = lat < 0 ? "LS" : "LU";
  const lngDir = lng >= 0 ? "BT" : "BB";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}
