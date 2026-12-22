import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";
import {
  BRANDING_UPLOAD_DIR,
  ensureUploadDirs,
  readDatabase,
  REGISTRATIONS_UPLOAD_DIR,
} from "./src/dbService";
import {
  recordRegistrationWaStatus,
  saveNewRegistration,
  sendRegistrationWaNotification,
} from "./src/registrationService";
import {
  getPublicSiteData,
  getSiteSettings,
  listBranches,
  listPackages,
} from "./src/websiteStore";
import { getPackagePriceForBranch, Registration } from "./src/types";

dotenv.config();

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function resolveInside(baseDir: string, fileName: string): string | null {
  if (!fileName || fileName.includes("/") || fileName.includes("\\") || fileName.includes("..")) {
    return null;
  }
  const base = path.resolve(baseDir);
  const resolved = path.resolve(base, fileName);
  if (!resolved.startsWith(base + path.sep)) {
    return null;
  }
  return resolved;
}

function detectImageType(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: ".png" };
  }
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }
  return null;
}

function parseDataUrlImage(
  dataUrl: string,
  maxBytes: number
): { buffer: Buffer; mime: string; ext: string } | { error: string } {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return { error: "Format lampiran gambar tidak valid. Gunakan PNG, JPG, atau WEBP." };
  }
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return { error: "Hanya file gambar JPG, PNG, atau WEBP yang diperbolehkan." };
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    return { error: "File gambar kosong." };
  }
  if (buffer.length > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return { error: `Ukuran file gambar melebihi batas maksimal ${maxMb} MB.` };
  }
  const detected = detectImageType(buffer);
  if (!detected) {
    return { error: "Isi file tidak cocok dengan format gambar JPG, PNG, atau WEBP." };
  }
  return { buffer, mime: detected.mime, ext: detected.ext };
}

function parseCoordinates(raw: string, latInput?: unknown, lngInput?: unknown): {
  latitude: number | null;
  longitude: number | null;
  raw: string;
} {
  const numLat = typeof latInput === "number" ? latInput : Number(latInput);
  const numLng = typeof lngInput === "number" ? lngInput : Number(lngInput);
  if (
    Number.isFinite(numLat) &&
    Number.isFinite(numLng) &&
    Math.abs(numLat) <= 90 &&
    Math.abs(numLng) <= 180
  ) {
    return {
      latitude: Number(numLat.toFixed(7)),
      longitude: Number(numLng.toFixed(7)),
      raw: `${Number(numLat.toFixed(7))}, ${Number(numLng.toFixed(7))}`,
    };
  }

  const cleaned = String(raw || "").trim();
  const match = cleaned.match(/(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (match) {
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        latitude: Number(lat.toFixed(7)),
        longitude: Number(lng.toFixed(7)),
        raw: `${Number(lat.toFixed(7))}, ${Number(lng.toFixed(7))}`,
      };
    }
  }
  return { latitude: null, longitude: null, raw: cleaned };
}

async function startServer() {
  ensureUploadDirs();
  readDatabase();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  app.set("trust proxy", true);
  app.use(express.json({ limit: "20mb" }));

  // ============================================
  // PUBLIC WEBSITE ROUTES (/)
  // ============================================

  app.get("/api/public/site", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const data = await getPublicSiteData();
      res.json({
        success: true,
        settings: data.settings,
        branches: data.branches,
        packages: data.packages,
        storage: data.storage,
      });
    } catch {
      res.status(500).json({ success: false, error: "Gagal memuat data website." });
    }
  });

  app.get("/api/public/logo", (_req, res) => {
    try {
      ensureUploadDirs();
      const files = fs.readdirSync(BRANDING_UPLOAD_DIR).filter((f) => f.startsWith("site-logo."));
      if (files.length === 0) {
        res.status(404).end();
        return;
      }
      const target = resolveInside(BRANDING_UPLOAD_DIR, files[0]);
      if (!target || !fs.existsSync(target)) {
        res.status(404).end();
        return;
      }
      const buf = fs.readFileSync(target);
      const detected = detectImageType(buf);
      if (!detected) {
        res.status(404).end();
        return;
      }
      res.setHeader("Content-Type", detected.mime);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "no-cache");
      res.send(buf);
    } catch {
      res.status(500).end();
    }
  });

  app.post("/api/public/register", async (req, res) => {
    try {
      const [{ settings: siteSettings }, { branches }, { packages }] = await Promise.all([
        getSiteSettings(),
        listBranches(),
        listPackages(),
      ]);
      const {
        fullName,
        nik,
        ktpPhoto,
        email,
        whatsapp,
        branchId,
        address,
        frontHousePhoto,
        coordinates,
        latitude,
        longitude,
        packageId,
        agreedTerms,
      } = req.body || {};

      const cleanName = String(fullName || "").trim();
      const cleanNik = String(nik || "").replace(/\D/g, "");
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanWhatsapp = String(whatsapp || "").trim();
      const cleanBranchId = String(branchId || "").trim();
      const cleanAddress = String(address || "").trim();
      const cleanPackageId = String(packageId || "").trim();

      if (!cleanName || cleanName.length < 3) {
        res.status(400).json({ success: false, error: "Nama lengkap sesuai KTP wajib diisi." });
        return;
      }
      if (!/^\d{16}$/.test(cleanNik)) {
        res.status(400).json({ success: false, error: "NIK harus terdiri dari tepat 16 digit angka." });
        return;
      }
      if (!isValidEmail(cleanEmail)) {
        res.status(400).json({ success: false, error: "Format alamat email tidak valid." });
        return;
      }
      if (cleanWhatsapp.replace(/\D/g, "").length < 9) {
        res.status(400).json({ success: false, error: "Nomor telepon WhatsApp tidak valid." });
        return;
      }
      if (!cleanAddress || cleanAddress.length < 8) {
        res.status(400).json({ success: false, error: "Alamat lengkap pemasangan wajib diisi." });
        return;
      }
      if (agreedTerms !== true) {
        res.status(400).json({
          success: false,
          error: "Anda wajib menyetujui Syarat dan Ketentuan untuk melanjutkan pendaftaran.",
        });
        return;
      }

      const branch = branches.find((b) => b.id === cleanBranchId && b.isActive);
      if (!branch) {
        res.status(400).json({ success: false, error: "Cabang pemasangan tidak ditemukan atau tidak aktif." });
        return;
      }

      const pkg = packages.find((p) => p.id === cleanPackageId && p.isActive);
      if (!pkg) {
        res.status(400).json({ success: false, error: "Paket internet tidak ditemukan." });
        return;
      }

      const pricing = getPackagePriceForBranch(pkg, branch.id);
      if (!pricing.isAvailable) {
        res.status(400).json({
          success: false,
          error: `Paket ${pkg.name} saat ini tidak tersedia untuk cabang ${branch.name}.`,
        });
        return;
      }

      const parsedCoords = parseCoordinates(String(coordinates || ""), latitude, longitude);
      if (parsedCoords.latitude === null || parsedCoords.longitude === null) {
        res.status(400).json({
          success: false,
          error:
            "Titik koordinat lokasi wajib diisi dengan format latitude, longitude yang valid (contoh: -6.948231, 107.684512).",
        });
        return;
      }

      const ktpParsed = parseDataUrlImage(ktpPhoto, 5 * 1024 * 1024);
      if ("error" in ktpParsed) {
        res.status(400).json({ success: false, error: `Foto KTP: ${ktpParsed.error}` });
        return;
      }

      const houseParsed = parseDataUrlImage(frontHousePhoto, 5 * 1024 * 1024);
      if ("error" in houseParsed) {
        res.status(400).json({ success: false, error: `Foto tampak depan rumah: ${houseParsed.error}` });
        return;
      }

      ensureUploadDirs();
      const ktpFile = `ktp-${crypto.randomUUID()}${ktpParsed.ext}`;
      const houseFile = `house-${crypto.randomUUID()}${houseParsed.ext}`;
      const ktpPath = resolveInside(REGISTRATIONS_UPLOAD_DIR, ktpFile);
      const housePath = resolveInside(REGISTRATIONS_UPLOAD_DIR, houseFile);
      if (!ktpPath || !housePath) {
        res.status(500).json({ success: false, error: "Gagal menyiapkan penyimpanan lampiran." });
        return;
      }

      fs.writeFileSync(ktpPath, ktpParsed.buffer);
      fs.writeFileSync(housePath, houseParsed.buffer);

      const now = new Date().toISOString();
      const refNum = Math.floor(1000 + Math.random() * 9000);
      const referenceCode = `HB-${branch.code || "REG"}-${Date.now().toString().slice(-5)}${refNum}`;

      const registration: Registration = {
        id: `reg-${crypto.randomUUID()}`,
        referenceCode,
        fullName: cleanName,
        nik: cleanNik,
        ktpPhotoFile: ktpFile,
        ktpPhotoMime: ktpParsed.mime,
        email: cleanEmail,
        whatsapp: cleanWhatsapp,
        branchId: branch.id,
        branchName: branch.name,
        address: cleanAddress,
        frontHousePhotoFile: houseFile,
        frontHousePhotoMime: houseParsed.mime,
        latitude: parsedCoords.latitude,
        longitude: parsedCoords.longitude,
        coordinatesRaw: parsedCoords.raw,
        packageId: pkg.id,
        packageName: pkg.name,
        packageSpeed: pkg.speed,
        priceSnapshot: pricing.price,
        ppnPercentSnapshot: pricing.ppnPercent,
        totalPriceSnapshot: pricing.totalPrice,
        agreedTerms: true,
        status: "new",
        adminNotes: "",
        createdAt: now,
        updatedAt: now,
      };

      await saveNewRegistration(registration);

      // Fire-and-forget WhatsApp alert via Kirimi API if configured in .env
      void sendRegistrationWaNotification(siteSettings, registration)
        .then((waRes) =>
          recordRegistrationWaStatus(registration.id, waRes.statusText, waRes.ok)
        )
        .catch(() =>
          recordRegistrationWaStatus(registration.id, "failed", false)
        );

      res.status(201).json({
        success: true,
        message: "Formulir pendaftaran berhasil dikirim ke tim HYPERBOOST.",
        referenceCode: registration.referenceCode,
        branchName: registration.branchName,
        packageName: `${registration.packageName} (${registration.packageSpeed})`,
        totalPrice: registration.totalPriceSnapshot,
      });
    } catch {
      res.status(500).json({ success: false, error: "Terjadi kesalahan saat menyimpan pendaftaran." });
    }
  });

  app.use("/api", (_req: Request, res: Response) => {
    res.status(404).json({ success: false, error: "Endpoint API website tidak ditemukan." });
  });

  // ============================================
  // VITE / STATIC SERVING
  // ============================================

  const isCompiledProdBundle = typeof __filename === "string" && __filename.endsWith(".cjs");
  if (process.env.NODE_ENV !== "production" && !isCompiledProdBundle) {
    const { createServer: createViteServer } = await import("vite");
    const disableHmr = process.env.DISABLE_HMR === "true";

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { port: 24678 },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HYPERBOOST server running on port ${PORT}`);
  });
}

startServer();
