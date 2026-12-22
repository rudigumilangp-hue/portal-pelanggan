import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  LocateFixed,
  MapPin,
  Trash2,
  X,
  FileText,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import {
  Branch,
  formatRupiah,
  getPackagePriceForBranch,
  InternetPackage,
  SiteSettings,
} from "../types";

interface RegistrationPageProps {
  settings: SiteSettings;
  branches: Branch[];
  packages: InternetPackage[];
  initialBranchId?: string;
  initialPackageId?: string;
  onBack: () => void;
}

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

export default function RegistrationPage({
  settings,
  branches,
  packages,
  initialBranchId,
  initialPackageId,
  onBack,
}: RegistrationPageProps) {
  const [fullName, setFullName] = useState("");
  const [nik, setNik] = useState("");
  const [ktpPhoto, setKtpPhoto] = useState("");
  const [ktpName, setKtpName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [branchId, setBranchId] = useState(initialBranchId || branches[0]?.id || "");
  const [address, setAddress] = useState("");
  const [frontHousePhoto, setFrontHousePhoto] = useState("");
  const [frontHouseName, setFrontHouseName] = useState("");
  const [coordinates, setCoordinates] = useState("");
  const [packageId, setPackageId] = useState(initialPackageId || "");
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [showTermsModal, setShowTermsModal] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    referenceCode: string;
    branchName: string;
    packageName: string;
    totalPrice: number;
  } | null>(null);

  const availablePackages = packages
    .filter((pkg) => pkg.isActive && branchId && getPackagePriceForBranch(pkg, branchId).isAvailable)
    .sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (!branchId && branches.length > 0) {
      setBranchId(branches[0].id);
    }
  }, [branches, branchId]);

  useEffect(() => {
    if (availablePackages.length === 0) {
      setPackageId("");
      return;
    }
    if (!availablePackages.some((p) => p.id === packageId)) {
      setPackageId(availablePackages[0].id);
    }
  }, [branchId, availablePackages.length]);

  const selectedPackage = availablePackages.find((p) => p.id === packageId);
  const selectedPricing =
    selectedPackage && branchId
      ? getPackagePriceForBranch(selectedPackage, branchId)
      : null;

  const coordMatch = coordinates.match(
    /(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/
  );
  const mapsPreviewUrl = coordMatch
    ? `https://www.google.com/maps?q=${encodeURIComponent(
        `${coordMatch[1]},${coordMatch[2]}`
      )}`
    : null;

  const handlePhotoChange = async (
    file: File | undefined,
    kind: "ktp" | "house"
  ) => {
    if (!file) return;
    setErrorMsg(null);
    if (!ALLOWED_MIME.includes(file.type)) {
      setErrorMsg("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrorMsg("Ukuran foto maksimal 5 MB.");
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (kind === "ktp") {
        setKtpPhoto(dataUrl);
        setKtpName(file.name);
      } else {
        setFrontHousePhoto(dataUrl);
        setFrontHouseName(file.name);
      }
    } catch {
      setErrorMsg("Gagal memuat file foto.");
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Perangkat Anda tidak mendukung deteksi lokasi otomatis. Masukkan koordinat secara manual.");
      return;
    }
    setErrorMsg(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(7);
        const lng = pos.coords.longitude.toFixed(7);
        setCoordinates(`${lat}, ${lng}`);
        setLocating(false);
      },
      () => {
        setErrorMsg("Tidak dapat mengambil lokasi GPS. Pastikan izin lokasi diaktifkan atau ketik koordinat secara manual.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!ktpPhoto) {
      setErrorMsg("Mohon unggah lampiran foto KTP.");
      return;
    }
    if (!frontHousePhoto) {
      setErrorMsg("Mohon unggah lampiran foto tampak depan rumah.");
      return;
    }
    if (!agreedTerms) {
      setErrorMsg("Mohon centang persetujuan Syarat dan Ketentuan terlebih dahulu.");
      return;
    }
    if (!packageId) {
      setErrorMsg("Pilih paket internet yang tersedia pada cabang yang dipilih.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          nik,
          ktpPhoto,
          email,
          whatsapp,
          branchId,
          address,
          frontHousePhoto,
          coordinates,
          packageId,
          agreedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal mengirim formulir pendaftaran.");
        return;
      }
      setSuccessInfo({
        referenceCode: data.referenceCode,
        branchName: data.branchName,
        packageName: data.packageName,
        totalPrice: data.totalPrice,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrorMsg("Terjadi kendala koneksi ke server. Silakan coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Curved Blue Header Strip */}
      <div className="relative bg-gradient-to-br from-[#0B2261] via-[#1D4ED8] to-[#0284C7] pb-20 pt-6 overflow-hidden">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </button>
          <BrandLogo
            logoUrl={settings.logoUrl}
            siteName={settings.siteName}
            height={30}
            variant="light"
          />
        </div>

        <div className="max-w-4xl mx-auto px-5 sm:px-8 mt-8 text-white">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Formulir Pendaftaran Pemasangan Baru
          </h1>
          <p className="mt-2.5 text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Lengkapi data di bawah ini dengan benar. Formulir akan langsung dikirim
            ke tim admin {settings.siteName} untuk proses verifikasi dan survei lokasi.
          </p>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-[46px] block"
        >
          <path
            d="M0,44 C360,88 920,-10 1440,42 L1440,80 L0,80 Z"
            fill="#F8FAFC"
          />
        </svg>
      </div>

      <main className="max-w-4xl mx-auto px-5 sm:px-8 -mt-10 pb-20 relative z-10">
        {successInfo ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-8 sm:p-12 shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-slate-100 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Pendaftaran Berhasil Terkirim
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
              Terima kasih telah mendaftar. Tim admin cabang{" "}
              <span className="font-semibold text-slate-900">
                {successInfo.branchName}
              </span>{" "}
              akan segera meninjau berkas serta koordinat lokasi Anda dan menghubungi
              melalui WhatsApp.
            </p>

            <div className="mt-8 max-w-md mx-auto rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
                <span className="text-slate-500">Kode Referensi</span>
                <span className="font-mono font-bold text-blue-700">
                  {successInfo.referenceCode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
                <span className="text-slate-500">Cabang Layanan</span>
                <span className="font-semibold text-slate-900">
                  {successInfo.branchName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
                <span className="text-slate-500">Paket Pilihan</span>
                <span className="font-semibold text-slate-900">
                  {successInfo.packageName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500">Estimasi Total / Bulan</span>
                <span className="font-bold text-orange-600 tabular-nums">
                  {formatRupiah(successInfo.totalPrice)}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="px-7 py-3 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Kembali ke Beranda
              </button>
            </div>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-slate-100 space-y-8"
          >
            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Section 1: Data Identitas */}
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                1. Data Identitas Calon Pelanggan
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Pastikan nama dan NIK sesuai dengan dokumen KTP yang masih berlaku.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap (Sesuai KTP) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Nomor Induk Kependudukan (NIK) *
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={16}
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))}
                    placeholder="16 digit angka NIK"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono tabular-nums text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Alamat Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Nomor Telepon (WhatsApp) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-mono tabular-nums text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                  />
                </div>
              </div>

              {/* Upload Foto KTP */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Lampiran Foto KTP *
                </label>
                {ktpPhoto ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50">
                    <img
                      src={ktpPhoto}
                      alt="Pratinjau foto KTP"
                      className="w-full sm:w-44 h-28 object-cover rounded-xl border border-slate-200 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        {ktpName || "Foto KTP terunggah"}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Pastikan seluruh teks dan foto pada KTP terbaca dengan jelas.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setKtpPhoto("");
                          setKtpName("");
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 size={14} />
                        Hapus & Ganti Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/40 transition-colors cursor-pointer text-center">
                    <ImagePlus size={26} className="text-blue-600 mb-2" />
                    <span className="text-sm font-semibold text-slate-700">
                      Klik untuk unggah Foto KTP
                    </span>
                    <span className="text-xs text-slate-500 mt-1">
                      Format JPG, PNG, atau WEBP · Maksimal 5 MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handlePhotoChange(e.target.files?.[0], "ktp")}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Section 2: Area, Paket & Lokasi */}
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                2. Area Pemasangan &amp; Pilihan Paket
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Pilihan paket dan harga akan menyesuaikan secara otomatis dengan cabang yang dipilih.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Pilih Area Pemasangan (Cabang) *
                  </label>
                  <select
                    required
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    disabled={branches.length === 0}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all cursor-pointer disabled:opacity-60"
                  >
                    {branches.length === 0 ? (
                      <option value="">Belum ada cabang tersedia</option>
                    ) : (
                      branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Pilihan Paket *
                  </label>
                  <select
                    required
                    value={packageId}
                    onChange={(e) => setPackageId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all cursor-pointer"
                  >
                    {availablePackages.length === 0 ? (
                      <option value="">Tidak ada paket tersedia</option>
                    ) : (
                      availablePackages.map((pkg) => {
                        const priceInfo = getPackagePriceForBranch(pkg, branchId);
                        return (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} ({pkg.speed}) — {formatRupiah(priceInfo.price)} / bln
                          </option>
                        );
                      })
                    )}
                  </select>
                </div>
              </div>

              {/* Selected package price summary */}
              {selectedPackage && selectedPricing && (
                <div className="mt-4 rounded-2xl bg-blue-50/70 border border-blue-100 p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
                  <div>
                    <div className="font-bold text-blue-900">
                      Paket {selectedPackage.name} · {selectedPackage.speed}
                    </div>
                    <div className="text-xs text-blue-700 mt-0.5 tabular-nums">
                      Harga dasar {formatRupiah(selectedPricing.price)} + PPN{" "}
                      {selectedPricing.ppnPercent}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-blue-700">Total Estimasi / Bulan</div>
                    <div className="text-lg font-extrabold text-orange-600 tabular-nums">
                      {formatRupiah(selectedPricing.totalPrice)}
                    </div>
                  </div>
                </div>
              )}

              {/* Alamat Lengkap */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Alamat Lengkap Pemasangan *
                </label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, blok, RT/RW, kelurahan, kecamatan, dan patokan terdekat"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                />
              </div>

              {/* Upload Foto Tampak Depan Rumah */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Lampiran Foto Tampak Depan Rumah / Lokasi *
                </label>
                {frontHousePhoto ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50">
                    <img
                      src={frontHousePhoto}
                      alt="Pratinjau foto tampak depan rumah"
                      className="w-full sm:w-44 h-28 object-cover rounded-xl border border-slate-200 bg-white"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        {frontHouseName || "Foto tampak depan rumah terunggah"}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Foto ini memudahkan tim teknisi saat melakukan survei dan penarikan kabel.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFrontHousePhoto("");
                          setFrontHouseName("");
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 size={14} />
                        Hapus & Ganti Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-orange-400 bg-slate-50 hover:bg-orange-50/40 transition-colors cursor-pointer text-center">
                    <ImagePlus size={26} className="text-orange-500 mb-2" />
                    <span className="text-sm font-semibold text-slate-700">
                      Klik untuk unggah Foto Tampak Depan Rumah
                    </span>
                    <span className="text-xs text-slate-500 mt-1">
                      Format JPG, PNG, atau WEBP · Maksimal 5 MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handlePhotoChange(e.target.files?.[0], "house")}
                    />
                  </label>
                )}
              </div>

              {/* Titik Koordinat Google Maps */}
              <div className="mt-5">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Titik Koordinat Lokasi (Google Maps) *
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <MapPin
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      value={coordinates}
                      onChange={(e) => setCoordinates(e.target.value)}
                      placeholder="Contoh: -6.948231, 107.684512"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm font-mono tabular-nums text-slate-900 outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleDetectLocation}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LocateFixed size={16} />
                    {locating ? "Mencari Lokasi..." : "Ambil Lokasi Saya"}
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Masukkan format latitude, longitude atau gunakan tombol GPS agar admin dapat membuka titik lokasi di Google Maps.
                  </span>
                  {mapsPreviewUrl && (
                    <a
                      href={mapsPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-orange-600"
                    >
                      Cek di Google Maps
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100" />

            {/* Section 3: Syarat & Ketentuan */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                />
                <span className="text-sm text-slate-700 leading-relaxed">
                  Saya menyatakan seluruh data yang diisi adalah benar dan telah membaca
                  serta menyetujui{" "}
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(true)}
                    className="font-bold text-blue-700 hover:text-orange-600 underline underline-offset-2 cursor-pointer"
                  >
                    Syarat dan Ketentuan
                  </button>{" "}
                  yang berlaku di {settings.siteName}.
                </span>
              </label>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onBack}
                className="sm:w-1/3 py-3.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="sm:w-2/3 py-3.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-60 text-white text-sm font-bold shadow-[0_12px_26px_rgba(249,115,22,0.3)] transition-all cursor-pointer"
              >
                {submitting ? "Mengirim Pendaftaran..." : "Kirim Formulir Pendaftaran"}
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Terms & Conditions Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowTermsModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText size={20} className="text-blue-700" />
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Syarat dan Ketentuan {settings.siteName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(false)}
                  aria-label="Tutup"
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {settings.termsAndConditions}
              </div>
              <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                <button
                  type="button"
                  onClick={() => {
                    setAgreedTerms(true);
                    setShowTermsModal(false);
                  }}
                  className="px-6 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
                >
                  Saya Mengerti &amp; Setuju
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
