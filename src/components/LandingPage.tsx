import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  Gauge,
  Headphones,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
  Wifi,
  X,
  Zap,
  Clock,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import {
  HeroNetworkVisual,
  StepFormVisual,
  StepInstallVisual,
  StepSelectVisual,
} from "./Illustrations";
import {
  Branch,
  formatRupiah,
  getPackagePriceForBranch,
  InternetPackage,
  SiteSettings,
} from "../types";

interface LandingPageProps {
  settings: SiteSettings;
  branches: Branch[];
  packages: InternetPackage[];
  onStartRegister: (branchId?: string, packageId?: string) => void;
}

const STAT_ICONS = {
  users: Users,
  map: MapPin,
  gauge: Gauge,
};

const FEATURE_ICONS = {
  zap: Zap,
  wifi: Wifi,
  shield: ShieldCheck,
  headphones: Headphones,
};

const STEP_VISUALS = [StepSelectVisual, StepFormVisual, StepInstallVisual];

function isSafeExternalUrl(url: string): boolean {
  return url.startsWith("https://") || url.startsWith("http://");
}

export default function LandingPage({
  settings,
  branches,
  packages,
  onStartRegister,
}: LandingPageProps) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || "");
  const [paymentMenuOpen, setPaymentMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (branches.length > 0 && !branches.some((b) => b.id === selectedBranchId)) {
      setSelectedBranchId(branches[0].id);
    }
  }, [branches, selectedBranchId]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPaymentMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const selectedBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];
  const visiblePackages = selectedBranch
    ? packages
        .filter((pkg) => pkg.isActive && getPackagePriceForBranch(pkg, selectedBranch.id).isAvailable)
        .sort((a, b) => a.order - b.order)
    : [];

  const paymentLinks = settings.paymentLinks.filter((l) => isSafeExternalUrl(l.url));
  const cleanWa = settings.whatsapp.replace(/\D/g, "");
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Halo ${settings.siteName}, saya ingin bertanya mengenai layanan internet fiber optik.`
      )}`
    : "#hubungi-kami";

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    setPaymentMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      {/* ==================== TOP NAVBAR ==================== */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-[0_6px_28px_rgba(15,23,42,0.08)] py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
          {/* Brand Zone */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded-lg"
            aria-label={settings.siteName}
          >
            <BrandLogo
              logoUrl={settings.logoUrl}
              siteName={settings.siteName}
              height={34}
              variant={scrolled ? "color" : "light"}
            />
          </a>

          {/* Primary Nav Zone (Exact 4 items requested) */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold">
            <button
              type="button"
              onClick={() => scrollToSection("paket-internet")}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors relative py-1 ${
                scrolled
                  ? "text-slate-700 hover:text-blue-700"
                  : "text-white/90 hover:text-white"
              }`}
            >
              Paket Internet
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setPaymentMenuOpen((v) => !v)}
                aria-expanded={paymentMenuOpen}
                className={`whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 transition-colors py-1 ${
                  scrolled
                    ? "text-slate-700 hover:text-blue-700"
                    : "text-white/90 hover:text-white"
                }`}
              >
                Pembayaran Online
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-150 ${
                    paymentMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {paymentMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 mt-3 w-72 bg-white rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.16)] border border-slate-100 p-2 z-50"
                  >
                    {paymentLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setPaymentMenuOpen(false)}
                        className="flex items-start justify-between gap-3 p-3 rounded-xl hover:bg-blue-50/70 transition-colors group"
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {link.label}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                            {link.description}
                          </div>
                        </div>
                        <ExternalLink
                          size={15}
                          className="text-orange-500 shrink-0 mt-0.5"
                        />
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection("area-coverage")}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                scrolled
                  ? "text-slate-700 hover:text-blue-700"
                  : "text-white/90 hover:text-white"
              }`}
            >
              Area Coverage
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("hubungi-kami")}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 ${
                scrolled
                  ? "text-slate-700 hover:text-blue-700"
                  : "text-white/90 hover:text-white"
              }`}
            >
              Hubungi Kami
            </button>
          </nav>

          {/* Primary Action Zone */}
          <div className="hidden lg:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onStartRegister(selectedBranch?.id)}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold shadow-[0_8px_20px_rgba(249,115,22,0.32)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daftar Sekarang
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className={`lg:hidden p-2 rounded-xl transition-colors cursor-pointer ${
              scrolled
                ? "text-slate-800 hover:bg-slate-100"
                : "text-white hover:bg-white/10"
            }`}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden mt-3 mx-4 rounded-2xl bg-white shadow-[0_20px_48px_rgba(15,23,42,0.18)] border border-slate-100 p-4 space-y-1"
            >
              <button
                type="button"
                onClick={() => scrollToSection("paket-internet")}
                className="w-full text-left px-3 py-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
              >
                Paket Internet
              </button>

              <div className="px-3 py-2">
                <div className="text-xs font-bold text-slate-400 mb-2">
                  Pembayaran Online
                </div>
                <div className="space-y-1.5">
                  {paymentLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      <span>{link.label}</span>
                      <ExternalLink size={14} className="text-orange-500" />
                    </a>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollToSection("area-coverage")}
                className="w-full text-left px-3 py-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
              >
                Area Coverage
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("hubungi-kami")}
                className="w-full text-left px-3 py-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-blue-50 hover:text-blue-700"
              >
                Hubungi Kami
              </button>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onStartRegister(selectedBranch?.id);
                  }}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-bold shadow-md"
                >
                  Daftar Sekarang
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==================== HERO SECTION ==================== */}
      <section
        id="beranda"
        className="relative overflow-hidden bg-gradient-to-br from-[#0B2261] via-[#1D4ED8] to-[#0284C7] pt-32 pb-28 sm:pt-36 sm:pb-36 lg:pt-40 lg:pb-44"
      >
        {/* Soft geometric background shapes echoing the reference */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-orange-500/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-20 left-8 w-24 h-24 rounded-full border-2 border-white/15 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-28 left-6 w-20 h-20 hb-dot-grid text-white/15 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute bottom-36 right-12 w-24 h-24 hb-dot-grid text-orange-300/25 pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-white"
          >
            <h1 className="text-[clamp(2.2rem,4.2vw,3.55rem)] font-extrabold leading-[1.1] tracking-tight text-balance">
              {settings.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-blue-100 leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onStartRegister(selectedBranch?.id)}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold shadow-[0_12px_28px_rgba(249,115,22,0.38)] transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                {settings.heroCtaPrimary}
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("paket-internet")}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/40 hover:border-white hover:bg-white/10 text-white text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                {settings.heroCtaSecondary}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <HeroNetworkVisual />
          </motion.div>
        </div>

        {/* Organic bottom curved wave transition into crisp white */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 130"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-[76px] sm:h-[112px] block"
        >
          <path
            d="M0,68 C220,130 430,8 730,68 C1020,126 1240,22 1440,54 L1440,130 L0,130 Z"
            fill="#FFFFFF"
          />
        </svg>
      </section>

      {/* ==================== ABOUT & HIGHLIGHTS SECTION ==================== */}
      <section className="relative bg-white py-20 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden md:block absolute top-14 right-14 w-16 h-16 rounded-full border-[3px] border-orange-100 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute bottom-10 left-10 w-24 h-24 hb-dot-grid text-blue-100 pointer-events-none"
        />

        <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              {settings.aboutTitle}
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {settings.aboutDescription}
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {settings.stats.map((stat, idx) => {
              const Icon = STAT_ICONS[stat.icon] || Users;
              const isOrange = idx % 2 === 0;
              return (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                      isOrange
                        ? "bg-orange-50 text-orange-600"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <Icon size={26} />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-12">
            <button
              type="button"
              onClick={() => scrollToSection("paket-internet")}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold shadow-[0_10px_24px_rgba(249,115,22,0.28)] transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              Cek Harga Paket Cabang
            </button>
          </div>
        </div>
      </section>

      {/* ==================== FEATURES BAND (2x2 WHITE CARDS + CURVED BLUE) ==================== */}
      <section className="relative bg-gradient-to-br from-[#0F2A6B] via-[#1D4ED8] to-[#0EA5E9] py-20 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-0 left-0 bottom-0 w-[56%] bg-white/10 rounded-r-[180px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute bottom-8 right-10 w-24 h-24 hb-dot-grid text-white/15 pointer-events-none"
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* 2x2 White Feature Cards on Left (matching reference composition) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {settings.features.slice(0, 4).map((feature, idx) => {
              const Icon = FEATURE_ICONS[feature.icon] || Zap;
              const isOrange = idx === 0 || idx === 3;
              return (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="bg-white rounded-2xl p-6 shadow-[0_14px_34px_rgba(11,34,97,0.16)] transition-transform duration-200 hover:-translate-y-1"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
                      isOrange
                        ? "bg-orange-50 text-orange-600"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Copy on Right */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 text-white"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-balance">
              {settings.featuresTitle}
            </h2>
            <p className="mt-4 text-base text-blue-100 leading-relaxed">
              {settings.featuresDescription}
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => scrollToSection("hubungi-kami")}
                className="px-7 py-3 rounded-full border border-white/60 hover:bg-white hover:text-blue-800 text-white text-sm font-bold transition-all duration-150 cursor-pointer"
              >
                Hubungi Kami
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS (ZIG-ZAG ROWS) ==================== */}
      <section className="relative bg-white py-20 sm:py-24 overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              {settings.howItWorksTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {settings.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-16 space-y-20">
            {settings.howItWorksSteps.slice(0, 3).map((step, idx) => {
              const Visual = STEP_VISUALS[idx] || StepSelectVisual;
              const reversed = idx % 2 === 1;
              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16 items-center"
                >
                  <div
                    className={`md:col-span-6 ${
                      reversed ? "md:order-2" : "md:order-1"
                    }`}
                  >
                    <Visual />
                  </div>
                  <div
                    className={`md:col-span-6 ${
                      reversed ? "md:order-1" : "md:order-2"
                    }`}
                  >
                    <span className="text-sm font-bold text-orange-600 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-lg">
                      {step.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onStartRegister(selectedBranch?.id)}
                      className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      Mulai Daftar
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== AREA COVERAGE SECTION ==================== */}
      <section
        id="area-coverage"
        className="relative bg-slate-50 py-20 sm:py-24 scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              {settings.coverageTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {settings.coverageDescription}
            </p>
          </div>

          {branches.length === 0 ? (
            <div className="mt-12 text-center py-14 px-6 rounded-2xl bg-white border border-slate-200">
              <MapPin size={32} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-semibold">
                Belum ada cabang layanan yang diatur.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Silakan hubungi tim kami melalui WhatsApp atau telepon untuk informasi cabang dan area coverage terbaru.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch) => {
                const branchPkgCount = packages.filter(
                  (p) => p.isActive && getPackagePriceForBranch(p, branch.id).isAvailable
                ).length;
                return (
                  <div
                    key={branch.id}
                    className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(29,78,216,0.1)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                          <MapPin size={22} />
                        </div>
                        <span className="text-xs font-mono font-semibold text-slate-400">
                          {branch.code}
                        </span>
                      </div>

                      <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                        Cabang {branch.name}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {branch.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-900">Wilayah: </span>
                          {branch.coverageArea || "Hubungi tim untuk detail kelurahan"}
                        </div>
                        {branch.address && (
                          <div className="text-xs text-slate-500">{branch.address}</div>
                        )}
                        <div className="text-xs font-semibold text-orange-600 tabular-nums pt-1">
                          {branchPkgCount} paket tersedia
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBranchId(branch.id);
                          scrollToSection("paket-internet");
                        }}
                        className="flex-1 py-2.5 px-4 rounded-full bg-blue-50 hover:bg-blue-700 text-blue-700 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Lihat Paket
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartRegister(branch.id)}
                        className="flex-1 py-2.5 px-4 rounded-full bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Daftar di Cabang Ini
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ==================== PAKET INTERNET SECTION ==================== */}
      <section
        id="paket-internet"
        className="relative bg-white py-20 sm:py-24 scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
              {settings.pricingTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {settings.pricingDescription}
            </p>
          </div>

          {/* Interactive Branch Selector Tabs */}
          {branches.length > 0 && (
            <div className="mt-10 flex justify-center">
              <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
                {branches.map((branch) => {
                  const active = selectedBranch?.id === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setSelectedBranchId(branch.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                        active
                          ? "bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {branch.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Packages Grid for Selected Branch */}
          {visiblePackages.length === 0 ? (
            <div className="mt-12 text-center py-14 px-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-slate-600 font-semibold">
                {branches.length === 0
                  ? "Belum ada cabang dan paket internet yang diatur."
                  : `Belum ada paket yang aktif untuk cabang ${selectedBranch?.name || "ini"}.`}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Silakan hubungi tim kami melalui WhatsApp atau telepon untuk informasi pilihan paket internet terbaru.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
              {visiblePackages.map((pkg) => {
                const pricing = getPackagePriceForBranch(pkg, selectedBranch.id);
                const isFeatured = Boolean(pkg.badge);
                return (
                  <motion.div
                    key={`${selectedBranch.id}-${pkg.id}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                    className={`rounded-3xl p-8 flex flex-col justify-between transition-all duration-200 ${
                      isFeatured
                        ? "bg-gradient-to-b from-[#0F2A6B] to-[#1D4ED8] text-white shadow-[0_24px_54px_rgba(29,78,216,0.28)]"
                        : "bg-white text-slate-900 border border-slate-200 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.09)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span
                          className={
                            isFeatured ? "text-orange-300" : "text-orange-600"
                          }
                        >
                          {pkg.badge || `Cabang ${selectedBranch.name}`}
                        </span>
                        {pkg.speedBoost && (
                          <span
                            className={
                              isFeatured ? "text-blue-200" : "text-slate-400"
                            }
                          >
                            {pkg.speedBoost}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
                        {pkg.name}
                      </h3>
                      <div
                        className={`mt-1 text-lg font-bold tabular-nums ${
                          isFeatured ? "text-sky-200" : "text-blue-700"
                        }`}
                      >
                        {pkg.speed}
                      </div>

                      <div className="mt-6 pb-6 border-b border-current/10">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                            {formatRupiah(pricing.price)}
                          </span>
                          <span
                            className={`text-sm font-medium ${
                              isFeatured ? "text-blue-200" : "text-slate-500"
                            }`}
                          >
                            / bulan
                          </span>
                        </div>
                        <div
                          className={`mt-1.5 text-xs tabular-nums ${
                            isFeatured ? "text-blue-200" : "text-slate-500"
                          }`}
                        >
                          Belum termasuk PPN {pricing.ppnPercent}% · Total{" "}
                          <span className="font-semibold">
                            {formatRupiah(pricing.totalPrice)}
                          </span>
                        </div>
                      </div>

                      <p
                        className={`mt-5 text-sm leading-relaxed ${
                          isFeatured ? "text-blue-100" : "text-slate-600"
                        }`}
                      >
                        {pkg.description}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {pkg.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm">
                            <Check
                              size={16}
                              className={`shrink-0 mt-0.5 ${
                                isFeatured ? "text-orange-300" : "text-orange-500"
                              }`}
                            />
                            <span
                              className={
                                isFeatured ? "text-white/95" : "text-slate-700"
                              }
                            >
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => onStartRegister(selectedBranch.id, pkg.id)}
                        className={`w-full py-3.5 rounded-full text-sm font-bold transition-all duration-150 cursor-pointer ${
                          isFeatured
                            ? "bg-orange-500 hover:bg-orange-400 text-white shadow-[0_10px_24px_rgba(249,115,22,0.35)]"
                            : "bg-blue-700 hover:bg-blue-800 text-white"
                        }`}
                      >
                        Pilih Paket {pkg.name}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ==================== PEMBAYARAN ONLINE BANNER ==================== */}
      <section className="relative bg-gradient-to-r from-[#0F2A6B] via-[#1D4ED8] to-[#EA580C] py-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-6 left-10 w-20 h-20 hb-dot-grid text-white/15 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute bottom-6 right-10 w-20 h-20 hb-dot-grid text-white/15 pointer-events-none"
        />

        <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            {settings.paymentBannerTitle}
          </h2>
          <p className="mt-3 text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
            {settings.paymentBannerDescription}
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            {paymentLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full border-2 border-white/80 hover:bg-white hover:text-blue-800 text-white text-sm font-bold transition-all duration-150"
              >
                <span>{link.label}</span>
                <ExternalLink size={16} />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HUBUNGI KAMI & CURVED WAVE FOOTER ==================== */}
      <footer
        id="hubungi-kami"
        className="relative bg-white pt-16 scroll-mt-16 overflow-hidden"
      >
        <div className="relative bg-gradient-to-br from-[#0B2261] via-[#1D4ED8] to-[#0284C7] text-white pt-24 pb-10">
          {/* Sweeping orange-tinted top wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="absolute -top-1 left-0 right-0 w-full h-[64px] sm:h-[96px] block"
          >
            <path
              d="M0,0 L1440,0 L1440,42 C1160,120 960,10 660,72 C360,130 160,24 0,68 Z"
              fill="#FFFFFF"
            />
            <path
              d="M0,74 C210,18 460,128 740,62 C1020,0 1230,96 1440,40 L1440,56 C1230,110 1020,14 740,78 C460,142 210,32 0,88 Z"
              fill="#F97316"
              opacity="0.85"
            />
          </svg>

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Contact Information */}
              <div className="lg:col-span-7">
                <BrandLogo
                  logoUrl={settings.logoUrl}
                  siteName={settings.siteName}
                  height={38}
                  variant="light"
                />
                <h2 className="mt-6 text-3xl font-extrabold tracking-tight">
                  {settings.contactTitle}
                </h2>
                <p className="mt-3 text-blue-100 leading-relaxed max-w-lg">
                  {settings.contactDescription}
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-white">Alamat Kantor</div>
                      <div className="text-blue-100 mt-0.5 leading-relaxed">
                        {settings.address}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Phone size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-white">Telepon / WhatsApp</div>
                      <div className="text-blue-100 mt-0.5 tabular-nums">
                        {settings.phone}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-white">Email Resmi</div>
                      <div className="text-blue-100 mt-0.5">{settings.email}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <div className="font-bold text-white">Jam Operasional</div>
                      <div className="text-blue-100 mt-0.5">
                        {settings.operationalHours}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean CTA Card */}
              <div className="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-7 sm:p-8 shadow-[0_24px_60px_rgba(8,29,88,0.28)]">
                <h3 className="text-xl font-extrabold text-slate-900">
                  Siap Terhubung Lebih Cepat?
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Ajukan pemasangan baru langsung melalui formulir online atau
                  konsultasikan ketersediaan jaringan dengan tim kami.
                </p>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => onStartRegister(selectedBranch?.id)}
                    className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white text-sm font-bold shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    Daftar Sekarang
                    <ArrowRight size={16} />
                  </button>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-full border border-slate-200 hover:border-blue-600 hover:text-blue-700 text-slate-800 text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={17} className="text-orange-500" />
                    Chat via WhatsApp
                  </a>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-500 mb-2.5">
                    Pembayaran Online
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold">
                    {paymentLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-700 hover:text-orange-600 transition-colors"
                      >
                        {link.label}
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Copyright Bar */}
            <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-blue-100">
              <div>
                © {new Date().getFullYear()} {settings.siteName}. Hak cipta dilindungi.
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
