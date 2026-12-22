import React, { useState, useEffect, useCallback } from "react";
import { AlertCircle } from "lucide-react";
import LandingPage from "./components/LandingPage";
import RegistrationPage from "./components/RegistrationPage";
import HyperboostLogo from "./components/HyperboostLogo";
import { Branch, InternetPackage, SiteSettings } from "./types";

type Screen = "landing" | "register";

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    window.location.hash === "#/daftar" ? "register" : "landing"
  );

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [packages, setPackages] = useState<InternetPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Registration pre-selection
  const [regBranchId, setRegBranchId] = useState<string | undefined>(undefined);
  const [regPackageId, setRegPackageId] = useState<string | undefined>(undefined);

  const fetchPublicSite = useCallback(async () => {
    try {
      const res = await fetch("/api/public/site", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Gagal memuat konfigurasi website.");
      }
      const data = await res.json();
      setSettings(data.settings);
      setBranches(data.branches || []);
      setPackages(data.packages || []);
      setError(null);
    } catch {
      setError("Tidak dapat terhubung ke server HYPERBOOST.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicSite();

    const handleSyncOnFocus = () => {
      if (document.visibilityState === "visible") {
        void fetchPublicSite();
      }
    };
    window.addEventListener("focus", handleSyncOnFocus);
    document.addEventListener("visibilitychange", handleSyncOnFocus);
    return () => {
      window.removeEventListener("focus", handleSyncOnFocus);
      document.removeEventListener("visibilitychange", handleSyncOnFocus);
    };
  }, [fetchPublicSite]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === "#/daftar") {
        setScreen("register");
      } else {
        setScreen("landing");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openLanding = () => {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setScreen("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openRegister = (branchId?: string, packageId?: string) => {
    setRegBranchId(branchId);
    setRegPackageId(packageId);
    setScreen("register");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <HyperboostLogo height={44} />
        <p className="text-sm text-slate-500">Memuat layanan HYPERBOOST...</p>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-sm w-full text-center shadow-lg">
          <AlertCircle size={40} className="text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-extrabold text-slate-900">Gagal Memuat Website</h2>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            {error || "Terjadi kendala saat menghubungi server."}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchPublicSite();
            }}
            className="w-full py-2.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  if (screen === "register") {
    return (
      <RegistrationPage
        settings={settings}
        branches={branches}
        packages={packages}
        initialBranchId={regBranchId}
        initialPackageId={regPackageId}
        onBack={openLanding}
      />
    );
  }

  return (
    <LandingPage
      settings={settings}
      branches={branches}
      packages={packages}
      onStartRegister={openRegister}
    />
  );
}
