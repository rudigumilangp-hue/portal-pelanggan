import React from "react";

interface HyperboostLogoProps {
  className?: string;
  height?: number;
  variant?: "color" | "light";
  showText?: boolean;
}

export default function HyperboostLogo({
  className = "",
  height = 38,
  variant = "color",
  showText = true,
}: HyperboostLogoProps) {
  const width = showText ? Math.round(height * 3.88) : height;
  const viewBox = showText ? "0 0 350 90" : "250 5 90 80";
  const hyperColor = variant === "light" ? "#FFFFFF" : "#1D4ED8";
  const boostColor = variant === "light" ? "#FDBA74" : "#F97316";
  const waveColor = variant === "light" ? "#7DD3FC" : "#0EA5E9";
  const waveInnerColor = variant === "light" ? "#BAE6FD" : "#2563EB";
  const bodyStroke = variant === "light" ? "#FFFFFF" : "#F97316";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      height={height}
      width={width}
      className={`select-none shrink-0 ${className}`}
      aria-label="HYPERBOOST Logo"
    >
      {showText && (
        <text
          x="6"
          y="63"
          fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="50"
          letterSpacing="-0.04em"
        >
          <tspan fill={hyperColor}>hyper</tspan>
          <tspan fill={boostColor}>boost</tspan>
        </text>
      )}

      <g transform={showText ? "translate(256, 3)" : "translate(250, 5)"}>
        <path
          d="M 12 40 A 35 35 0 0 1 78 40"
          fill="none"
          stroke={waveColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 23 48 A 22 22 0 0 1 67 48"
          fill="none"
          stroke={waveInnerColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 34 56 C 39 52, 51 52, 56 56"
          fill="none"
          stroke={waveColor}
          strokeWidth="5"
          strokeLinecap="round"
        />

        <g transform="translate(45, 42)">
          <path d="M -4 14 L 0 25 L 4 14 Z" fill="#F97316" />
          <path d="M -2 14 L 0 20 L 2 14 Z" fill="#FDE047" />
          <path d="M -6 5 L -10 12 C -10 14, -8 15, -6 14 L -5 10 Z" fill="#F97316" />
          <path d="M 6 5 L 10 12 C 10 14, 8 15, 6 14 L 5 10 Z" fill="#F97316" />
          <path
            d="M -6 5 C -6 -5, -4 -16, 0 -22 C 4 -16, 6 -5, 6 5 L 5 14 L -5 14 Z"
            fill="#FFFFFF"
            stroke={bodyStroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M -4.8 -9 C -2.8 -16, 2.8 -16, 4.8 -9 L 0 -21.5 Z" fill="#EA580C" />
          <circle cx="0" cy="-1.5" r="3" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1" />
          <rect x="-4" y="12" width="8" height="2" fill="#94A3B8" rx="0.5" />
        </g>
      </g>
    </svg>
  );
}
