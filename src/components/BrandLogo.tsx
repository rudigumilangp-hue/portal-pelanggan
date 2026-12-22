import React, { useState, useEffect } from "react";
import HyperboostLogo from "./HyperboostLogo";

interface BrandLogoProps {
  logoUrl?: string;
  siteName?: string;
  height?: number;
  variant?: "color" | "light";
  className?: string;
}

export default function BrandLogo({
  logoUrl,
  siteName = "HYPERBOOST",
  height = 38,
  variant = "color",
  className = "",
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const trimmed = (logoUrl || "").trim();
  const isSafeUrl =
    trimmed.startsWith("/api/public/logo") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://");

  if (!trimmed || !isSafeUrl || imgFailed) {
    return <HyperboostLogo height={height} variant={variant} className={className} />;
  }

  return (
    <img
      src={trimmed}
      alt={siteName}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      style={{ height: `${height}px` }}
      className={`w-auto max-w-[200px] object-contain select-none shrink-0 ${className}`}
    />
  );
}
