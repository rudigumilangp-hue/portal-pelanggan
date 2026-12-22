import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  AdminRole,
  AdminUserPublic,
  AdminUserRecord,
  AuthSession,
  Branch,
  InternetPackage,
  Registration,
  SiteSettings,
} from "./types";

const DB_FILE = path.join(process.cwd(), "db.json");
export const UPLOADS_DIR = path.join(process.cwd(), "uploads");
export const REGISTRATIONS_UPLOAD_DIR = path.join(UPLOADS_DIR, "registrations");
export const BRANDING_UPLOAD_DIR = path.join(UPLOADS_DIR, "branding");

export interface DatabaseSchema {
  schemaVersion: number;
  admins: AdminUserRecord[];
  branches: Branch[];
  packages: InternetPackage[];
  siteSettings: SiteSettings;
  registrations: Registration[];
  sessions: AuthSession[];
}

export function ensureUploadDirs(): void {
  fs.mkdirSync(REGISTRATIONS_UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(BRANDING_UPLOAD_DIR, { recursive: true });
}

export function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const stored = Buffer.from(hash, "hex");
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function toPublicAdmin(record: AdminUserRecord): AdminUserPublic {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    createdAt: record.createdAt,
  };
}

export const DEFAULT_BRANCHES: Branch[] = [];

export const DEFAULT_PACKAGES: InternetPackage[] = [];

const LEGACY_DEFAULT_BRANCH_IDS = new Set(["branch-riung-bandung", "branch-garut"]);
const LEGACY_DEFAULT_PACKAGE_IDS = new Set(["pkg-silver", "pkg-gold", "pkg-platinum"]);

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: "HYPERBOOST",
  tagline: "Internet Fiber Optik Cepat & Stabil",
  logoUrl: "",

  heroTitle: "Internet Fiber Optik Stabil untuk Rumah & Usaha Anda",
  heroSubtitle:
    "Nikmati koneksi tanpa batas FUP dengan harga transparan sesuai cabang layanan. Pendaftaran online praktis, survei cepat, dan tim teknisi lokal yang siap membantu.",
  heroCtaPrimary: "Daftar Sekarang",
  heroCtaSecondary: "Lihat Paket Internet",

  aboutTitle: "Tentang HYPERBOOST",
  aboutDescription:
    "Kami membangun jaringan fiber optik yang andal dengan fokus pada kestabilan koneksi, transparansi harga per wilayah, serta pelayanan pelanggan yang mudah dihubungi.",
  stats: [
    { id: "stat-1", value: "2.400+", label: "Pelanggan Aktif", icon: "users" },
    { id: "stat-2", value: "Fiber Optik", label: "Jaringan Stabil", icon: "map" },
    { id: "stat-3", value: "99,5%", label: "Target Uptime", icon: "gauge" },
  ],

  featuresTitle: "Keunggulan Layanan Kami",
  featuresDescription:
    "Setiap sambungan dirancang untuk mendukung aktivitas kerja, belajar, dan hiburan keluarga tanpa hambatan kuota maupun biaya tersembunyi.",
  features: [
    {
      id: "feat-1",
      title: "Tanpa Batas FUP",
      description:
        "Gunakan internet sepuasnya sepanjang bulan tanpa penurunan kecepatan akibat batas pemakaian.",
      icon: "zap",
    },
    {
      id: "feat-2",
      title: "Koneksi Fiber Stabil",
      description:
        "Distribusi kabel fiber optik langsung ke lokasi pelanggan untuk menjaga kualitas sinyal dan latensi.",
      icon: "wifi",
    },
    {
      id: "feat-3",
      title: "Harga Transparan",
      description:
        "Tarif paket ditampilkan jelas sesuai cabang pemasangan beserta rincian pajak PPN yang berlaku.",
      icon: "shield",
    },
    {
      id: "feat-4",
      title: "Teknisi Lokal Siaga",
      description:
        "Penanganan pemasangan dan pemeliharaan dilakukan langsung oleh tim cabang di sekitar area Anda.",
      icon: "headphones",
    },
  ],

  howItWorksTitle: "Alur Pemasangan Mudah",
  howItWorksSubtitle:
    "Cukup tiga langkah sederhana untuk mendapatkan koneksi fiber optik HYPERBOOST di lokasi Anda.",
  howItWorksSteps: [
    {
      id: "step-1",
      title: "Pilih Cabang & Paket Internet",
      description:
        "Tentukan area pemasangan terdekat untuk melihat pilihan paket dan harga resmi yang berlaku di cabang tersebut.",
    },
    {
      id: "step-2",
      title: "Lengkapi Formulir & Titik Lokasi",
      description:
        "Isi data diri sesuai KTP, unggah foto identitas serta tampak depan rumah, lalu sertakan titik koordinat agar survei lebih akurat.",
    },
    {
      id: "step-3",
      title: "Survei & Aktivasi Pemasangan",
      description:
        "Tim admin kami akan memverifikasi data dan menghubungi Anda via WhatsApp untuk menjadwalkan instalasi.",
    },
  ],

  coverageTitle: "Area Coverage",
  coverageDescription:
    "Pilih cabang untuk memeriksa ketersediaan jaringan dan langsung melihat daftar paket yang berlaku di wilayah Anda.",

  pricingTitle: "Pilihan Paket Internet",
  pricingDescription:
    "Harga paket menyesuaikan dengan wilayah cabang yang dipilih. Semua paket sudah termasuk dukungan pemeliharaan jaringan.",

  paymentBannerTitle: "Pembayaran Online Cepat & Praktis",
  paymentBannerDescription:
    "Bayar tagihan bulanan Anda kapan saja melalui dua portal pembayaran resmi HYPERBOOST di bawah ini.",
  paymentLinks: [
    {
      id: "pay-1",
      label: "bayarwifi.com",
      url: "https://bayarwifi.com/",
      description: "Portal pembayaran instan tagihan internet",
    },
    {
      id: "pay-2",
      label: "Radius Billing Payment",
      url: "https://hyperboost.radiusbilling.com/payment/dashboard",
      description: "Dashboard pembayaran resmi HYPERBOOST",
    },
  ],

  contactTitle: "Hubungi Kami",
  contactDescription:
    "Butuh informasi cakupan area atau konsultasi paket sebelum mendaftar? Tim kami siap membantu Anda.",
  phone: "0851-5772-4292",
  whatsapp: "6285157724292",
  email: "info@hyperboost.id",
  address: "Jl. Riung Bandung Raya Blok A4 No. 12, Rancasari, Kota Bandung",
  operationalHours: "Senin – Sabtu, 08.00 – 17.00 WIB",

  termsAndConditions: [
    "1. Pendaftaran layanan internet HYPERBOOST berlaku untuk lokasi yang masuk dalam jangkauan jaringan fiber optik (Area Coverage) cabang terkait.",
    "2. Calon pelanggan wajib mengisi data diri secara benar sesuai KTP yang masih berlaku, melampirkan foto KTP yang jelas, foto tampak depan lokasi pemasangan, serta titik koordinat akurat.",
    "3. Pengiriman formulir pendaftaran bersifat pengajuan pemasangan baru. Tim admin akan melakukan verifikasi data dan survei ketersediaan port ODP sebelum jadwal instalasi dikonfirmasi.",
    "4. Biaya langganan bulanan mengikuti tarif paket cabang yang dipilih ditambah PPN sesuai ketentuan yang berlaku.",
    "5. Perangkat modem/ONT yang dipinjamkan selama masa berlangganan merupakan milik HYPERBOOST dan wajib dijaga dengan baik.",
    "6. Dengan menyetujui syarat dan ketentuan ini, calon pelanggan memberikan izin kepada tim HYPERBOOST untuk memproses data pendaftaran dan menghubungi melalui WhatsApp atau email yang tercantum.",
  ].join("\n\n"),

  registrationWaEnabled: true,
  registrationWaAdminNumbers: "6285157724292",
  registrationWaDeviceId: "",
  registrationWaTemplate: [
    "🔔 *PENDAFTARAN PELANGGAN BARU — HYPERBOOST*",
    "━━━━━━━━━━━━━━━━━━━━━━",
    "🆔 *Kode Ref:* {{kode_ref}}",
    "👤 *Nama:* {{nama}}",
    "🪪 *NIK:* {{nik}}",
    "📱 *WhatsApp:* {{whatsapp}}",
    "📧 *Email:* {{email}}",
    "━━━━━━━━━━━━━━━━━━━━━━",
    "🏢 *Cabang:* {{cabang}}",
    "📦 *Paket:* {{paket}} ({{kecepatan}})",
    "💰 *Harga Paket:* {{harga}}",
    "🧾 *PPN:* {{ppn}}",
    "💵 *Total/Bulan:* *{{total}}*",
    "━━━━━━━━━━━━━━━━━━━━━━",
    "📍 *Alamat:* {{alamat}}",
    "🛰️ *Koordinat:* {{koordinat}}",
    "🗺️ *Google Maps:* {{maps_url}}",
    "🕒 *Waktu Daftar:* {{waktu}}",
    "━━━━━━━━━━━━━━━━━━━━━━",
    "_Data pendaftaran telah tersimpan di sistem HYPERBOOST._",
  ].join("\n"),
};

function createFreshDatabase(): DatabaseSchema {
  const admins: AdminUserRecord[] = [];
  return {
    schemaVersion: 3,
    admins,
    branches: [],
    packages: [],
    siteSettings: DEFAULT_SITE_SETTINGS,
    registrations: [],
    sessions: [],
  };
}

export function readDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const fresh = createFreshDatabase();
      writeDatabase(fresh);
      return fresh;
    }

    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;

    // Upgrade older schema cleanly: strip legacy hardcoded default branches & packages once
    const isUpgradingFromV2 = parsed.schemaVersion === 2;
    if (parsed.schemaVersion !== 2 && parsed.schemaVersion !== 3) {
      const fresh = createFreshDatabase();
      writeDatabase(fresh);
      return fresh;
    }

    const now = Date.now();
    const validSessions = Array.isArray(parsed.sessions)
      ? parsed.sessions.filter((s) => new Date(s.expiresAt).getTime() > now)
      : [];

    const rawBranches = Array.isArray(parsed.branches) ? parsed.branches : [];
    const rawPackages = Array.isArray(parsed.packages) ? parsed.packages : [];

    const branches = isUpgradingFromV2
      ? rawBranches.filter((b) => !LEGACY_DEFAULT_BRANCH_IDS.has(b.id))
      : rawBranches;
    const packages = isUpgradingFromV2
      ? rawPackages.filter((p) => !LEGACY_DEFAULT_PACKAGE_IDS.has(p.id))
      : rawPackages;

    const db: DatabaseSchema = {
      schemaVersion: 3,
      admins: Array.isArray(parsed.admins) ? parsed.admins : [],
      branches,
      packages,
      siteSettings: {
        ...DEFAULT_SITE_SETTINGS,
        ...(parsed.siteSettings || {}),
        paymentLinks:
          parsed.siteSettings?.paymentLinks?.length
            ? parsed.siteSettings.paymentLinks
            : DEFAULT_SITE_SETTINGS.paymentLinks,
        stats:
          parsed.siteSettings?.stats?.length
            ? parsed.siteSettings.stats
            : DEFAULT_SITE_SETTINGS.stats,
        features:
          parsed.siteSettings?.features?.length
            ? parsed.siteSettings.features
            : DEFAULT_SITE_SETTINGS.features,
        howItWorksSteps:
          parsed.siteSettings?.howItWorksSteps?.length
            ? parsed.siteSettings.howItWorksSteps
            : DEFAULT_SITE_SETTINGS.howItWorksSteps,
        registrationWaEnabled:
          parsed.siteSettings?.registrationWaEnabled !== undefined
            ? Boolean(parsed.siteSettings.registrationWaEnabled)
            : DEFAULT_SITE_SETTINGS.registrationWaEnabled,
        registrationWaAdminNumbers:
          parsed.siteSettings?.registrationWaAdminNumbers !== undefined
            ? parsed.siteSettings.registrationWaAdminNumbers
            : DEFAULT_SITE_SETTINGS.registrationWaAdminNumbers,
        registrationWaDeviceId:
          parsed.siteSettings?.registrationWaDeviceId !== undefined
            ? parsed.siteSettings.registrationWaDeviceId
            : DEFAULT_SITE_SETTINGS.registrationWaDeviceId,
        registrationWaTemplate:
          parsed.siteSettings?.registrationWaTemplate &&
          parsed.siteSettings.registrationWaTemplate.trim().length > 0
            ? parsed.siteSettings.registrationWaTemplate
            : DEFAULT_SITE_SETTINGS.registrationWaTemplate,
      },
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      sessions: validSessions,
    };

    if (isUpgradingFromV2) {
      writeDatabase(db);
    }

    return db;
  } catch (err) {
    console.error("Error reading database file, using clean defaults", err);
    return createFreshDatabase();
  }
}

export function writeDatabase(data: DatabaseSchema): void {
  const tempPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempPath, DB_FILE);
}

export function createSession(db: DatabaseSchema, userId: string): string {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days

  db.sessions = db.sessions.filter(
    (s) => new Date(s.expiresAt).getTime() > now.getTime()
  );
  db.sessions.push({
    tokenHash,
    userId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });
  return rawToken;
}

export function getEnvSuperadminConfig(): { email: string; password: string } | null {
  const password = (process.env.SUPERADMIN_PASSWORD || "").trim();
  const email = (process.env.SUPERADMIN_EMAIL || "rudigumilangp@gmail.com")
    .trim()
    .toLowerCase();
  if (!password) return null;
  return { email, password };
}

export function hasSuperadmin(db: DatabaseSchema): boolean {
  return db.admins.some((a) => a.role === "superadmin");
}

export function upsertEnvSuperadminIfNeeded(db: DatabaseSchema): AdminUserRecord | null {
  const envCfg = getEnvSuperadminConfig();
  if (!envCfg) return null;
  const existing = db.admins.find(
    (a) => a.email.toLowerCase() === envCfg.email && a.role === "superadmin"
  );
  if (existing) return existing;

  const { hash, salt } = hashPassword(envCfg.password);
  const record: AdminUserRecord = {
    id: `admin-env-${crypto.randomUUID().slice(0, 8)}`,
    name: "Superadmin",
    email: envCfg.email,
    role: "superadmin",
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
  };
  db.admins.push(record);
  writeDatabase(db);
  return record;
}

export function isAllowedRole(role: string): role is AdminRole {
  return role === "superadmin" || role === "admin";
}
