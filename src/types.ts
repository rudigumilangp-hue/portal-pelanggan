export type AdminRole = "superadmin" | "admin";

export type RegistrationStatus =
  | "new"
  | "contacted"
  | "survey"
  | "installed"
  | "rejected";

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: string;
}

export interface AdminUserRecord extends AdminUserPublic {
  passwordHash: string;
  passwordSalt: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  coverageArea: string;
  description: string;
  address: string;
  phone: string;
  isActive: boolean;
  order: number;
}

export interface BranchPackagePrice {
  branchId: string;
  price: number;
  ppnPercent: number;
  isAvailable: boolean;
}

export interface InternetPackage {
  id: string;
  name: string;
  speed: string;
  speedBoost?: string;
  description: string;
  features: string[];
  badge?: string;
  basePrice: number;
  basePpnPercent: number;
  isActive: boolean;
  order: number;
  branchPrices: BranchPackagePrice[];
}

export interface PaymentLink {
  id: string;
  label: string;
  url: string;
  description: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  icon: "users" | "map" | "gauge";
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: "zap" | "shield" | "headphones" | "wifi";
}

export interface HowItWorksStep {
  id: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  logoUpdatedAt?: string;

  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;

  aboutTitle: string;
  aboutDescription: string;
  stats: StatItem[];

  featuresTitle: string;
  featuresDescription: string;
  features: FeatureItem[];

  howItWorksTitle: string;
  howItWorksSubtitle: string;
  howItWorksSteps: HowItWorksStep[];

  coverageTitle: string;
  coverageDescription: string;

  pricingTitle: string;
  pricingDescription: string;

  paymentBannerTitle: string;
  paymentBannerDescription: string;
  paymentLinks: PaymentLink[];

  contactTitle: string;
  contactDescription: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  operationalHours: string;

  termsAndConditions: string;

  registrationWaEnabled?: boolean;
  registrationWaAdminNumbers?: string;
  registrationWaDeviceId?: string;
  registrationWaTemplate?: string;
}

export interface Registration {
  id: string;
  referenceCode: string;
  fullName: string;
  nik: string;
  ktpPhotoFile: string;
  ktpPhotoMime: string;
  email: string;
  whatsapp: string;
  branchId: string;
  branchName: string;
  address: string;
  frontHousePhotoFile: string;
  frontHousePhotoMime: string;
  latitude: number | null;
  longitude: number | null;
  coordinatesRaw: string;
  packageId: string;
  packageName: string;
  packageSpeed: string;
  priceSnapshot: number;
  ppnPercentSnapshot: number;
  totalPriceSnapshot: number;
  agreedTerms: boolean;
  status: RegistrationStatus;
  adminNotes: string;
  waNotifiedAt?: string | null;
  waNotifyStatus?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  branches: Branch[];
  packages: InternetPackage[];
}

export interface AuthSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export function getPackagePriceForBranch(
  pkg: InternetPackage,
  branchId: string
): { price: number; ppnPercent: number; totalPrice: number; isAvailable: boolean } {
  const override = pkg.branchPrices.find((bp) => bp.branchId === branchId);
  const price = override ? override.price : pkg.basePrice;
  const ppnPercent = override ? override.ppnPercent : pkg.basePpnPercent;
  const isAvailable = override ? override.isAvailable : true;
  const totalPrice = Math.round(price + (price * ppnPercent) / 100);
  return { price, ppnPercent, totalPrice, isAvailable };
}

export function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}
