import { readDatabase } from "./dbService";
import type { Branch, InternetPackage, SiteSettings } from "./types";

export function stripPrivateSiteSettings(settings: SiteSettings): SiteSettings {
  const {
    registrationWaEnabled: _enabled,
    registrationWaAdminNumbers: _nums,
    registrationWaDeviceId: _dev,
    registrationWaTemplate: _tpl,
    ...publicFields
  } = settings;
  return publicFields as SiteSettings;
}

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  storage: "local";
}> {
  const db = readDatabase();
  return { settings: db.siteSettings, storage: "local" };
}

export async function listBranches(): Promise<{
  branches: Branch[];
  storage: "local";
}> {
  const db = readDatabase();
  return {
    branches: [...db.branches].sort((a, b) => a.order - b.order),
    storage: "local",
  };
}

export async function listPackages(): Promise<{
  packages: InternetPackage[];
  storage: "local";
}> {
  const db = readDatabase();
  return {
    packages: [...db.packages].sort((a, b) => a.order - b.order),
    storage: "local",
  };
}

export async function getPublicSiteData(): Promise<{
  settings: SiteSettings;
  branches: Branch[];
  packages: InternetPackage[];
  storage: "local";
}> {
  const db = readDatabase();
  return {
    settings: stripPrivateSiteSettings(db.siteSettings),
    branches: db.branches
      .filter((b) => b.isActive)
      .sort((a, b) => a.order - b.order),
    packages: db.packages
      .filter((p) => p.isActive)
      .sort((a, b) => a.order - b.order),
    storage: "local",
  };
}
