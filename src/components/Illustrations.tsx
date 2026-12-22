import React from "react";

export function HeroNetworkVisual() {
  return (
    <svg
      viewBox="0 0 540 420"
      className="w-full h-auto max-w-[520px] mx-auto drop-shadow-[0_24px_48px_rgba(8,29,88,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hbCardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <linearGradient id="hbOrangeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="hbBlueGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>

      {/* Ambient isometric platform ellipse */}
      <ellipse cx="270" cy="348" rx="205" ry="44" fill="#0B2361" opacity="0.45" />
      <ellipse cx="270" cy="340" rx="168" ry="30" fill="#1E40AF" opacity="0.35" />

      {/* Decorative orbit rings */}
      <ellipse
        cx="275"
        cy="210"
        rx="215"
        ry="118"
        fill="none"
        stroke="#93C5FD"
        strokeWidth="1.5"
        strokeDasharray="6 8"
        opacity="0.4"
        transform="rotate(-12 275 210)"
      />

      {/* Back floating card: Branch Coverage Map */}
      <g transform="translate(52, 92) rotate(-6)">
        <rect x="0" y="0" width="176" height="122" rx="18" fill="url(#hbCardGrad)" />
        <rect x="16" y="18" width="66" height="8" rx="4" fill="#CBD5E1" />
        <rect x="16" y="34" width="44" height="6" rx="3" fill="#E2E8F0" />
        <path
          d="M 22 92 Q 58 60, 96 82 T 156 58"
          fill="none"
          stroke="#2563EB"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="52" cy="74" r="6" fill="#F97316" />
        <circle cx="110" cy="78" r="5" fill="#2563EB" />
        <circle cx="148" cy="60" r="6" fill="#0EA5E9" />
      </g>

      {/* Main centered glass-white dashboard panel */}
      <g transform="translate(158, 52)">
        <rect x="0" y="0" width="256" height="252" rx="26" fill="url(#hbCardGrad)" />
        {/* Header strip */}
        <rect x="22" y="24" width="112" height="12" rx="6" fill="#0F172A" opacity="0.88" />
        <rect x="22" y="44" width="76" height="7" rx="3.5" fill="#94A3B8" />
        <rect x="194" y="22" width="40" height="40" rx="12" fill="url(#hbOrangeGrad)" />
        {/* Wifi arcs inside icon */}
        <path
          d="M 205 46 A 12 12 0 0 1 223 46"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 209 50 A 6 6 0 0 1 219 50"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="214" cy="54" r="1.8" fill="#FFFFFF" />

        {/* Signal speed bar chart */}
        <rect x="22" y="76" width="212" height="96" rx="16" fill="#EFF6FF" />
        <rect x="42" y="132" width="22" height="26" rx="6" fill="#93C5FD" />
        <rect x="74" y="116" width="22" height="42" rx="6" fill="#60A5FA" />
        <rect x="106" y="102" width="22" height="56" rx="6" fill="#2563EB" />
        <rect x="138" y="92" width="22" height="66" rx="6" fill="#0EA5E9" />
        <rect x="170" y="88" width="22" height="70" rx="6" fill="url(#hbOrangeGrad)" />

        {/* Package comparison rows */}
        <rect x="22" y="188" width="212" height="20" rx="8" fill="#F8FAFC" />
        <rect x="32" y="195" width="68" height="6" rx="3" fill="#334155" />
        <rect x="176" y="194" width="46" height="8" rx="4" fill="#DBEAFE" />

        <rect x="22" y="216" width="212" height="20" rx="8" fill="#F8FAFC" />
        <rect x="32" y="223" width="84" height="6" rx="3" fill="#334155" />
        <rect x="166" y="222" width="56" height="8" rx="4" fill="#FFEDD5" />
      </g>

      {/* Right floating card: Registration Approved */}
      <g transform="translate(332, 188) rotate(5)">
        <rect x="0" y="0" width="166" height="106" rx="18" fill="url(#hbCardGrad)" />
        <circle cx="34" cy="34" r="16" fill="url(#hbBlueGrad)" />
        <path
          d="M 27 34 L 32 39 L 42 28"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="60" y="24" width="84" height="9" rx="4.5" fill="#0F172A" opacity="0.85" />
        <rect x="60" y="40" width="58" height="6" rx="3" fill="#94A3B8" />
        <rect x="18" y="68" width="130" height="20" rx="10" fill="url(#hbOrangeGrad)" />
        <rect x="52" y="75" width="62" height="6" rx="3" fill="#FFFFFF" opacity="0.92" />
      </g>

      {/* Floating node: Pin Coordinate */}
      <g transform="translate(88, 240)">
        <circle cx="28" cy="28" r="28" fill="#FFFFFF" />
        <circle cx="28" cy="28" r="21" fill="#FFF7ED" />
        <path
          d="M 28 15 C 22 15, 18 19.5, 18 25 C 18 32, 28 41, 28 41 C 28 41, 38 32, 38 25 C 38 19.5, 34 15, 28 15 Z"
          fill="#F97316"
        />
        <circle cx="28" cy="25" r="4" fill="#FFFFFF" />
      </g>

      {/* Small geometric accents */}
      <circle cx="446" cy="76" r="10" fill="#FB923C" opacity="0.9" />
      <circle cx="426" cy="112" r="5" fill="#7DD3FC" />
      <circle cx="122" cy="64" r="6" fill="#FDBA74" opacity="0.85" />
    </svg>
  );
}

export function StepSelectVisual() {
  return (
    <svg viewBox="0 0 380 280" className="w-full max-w-[340px] h-auto mx-auto" aria-hidden="true">
      <circle cx="190" cy="144" r="110" fill="#EFF6FF" />
      <circle cx="268" cy="78" r="26" fill="#FFEDD5" />
      <circle cx="102" cy="212" r="16" fill="#DBEAFE" />

      {/* Browser card */}
      <rect x="64" y="48" width="248" height="178" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="86" y="70" width="96" height="10" rx="5" fill="#1D4ED8" />
      <rect x="86" y="88" width="60" height="6" rx="3" fill="#CBD5E1" />

      {/* Branch segmented selector */}
      <rect x="86" y="108" width="204" height="28" rx="14" fill="#F1F5F9" />
      <rect x="90" y="112" width="96" height="20" rx="10" fill="#1D4ED8" />
      <rect x="114" y="119" width="48" height="6" rx="3" fill="#FFFFFF" />
      <rect x="214" y="119" width="48" height="6" rx="3" fill="#94A3B8" />

      {/* Mini plan columns */}
      <rect x="86" y="150" width="62" height="58" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="96" y="162" width="32" height="6" rx="3" fill="#64748B" />
      <rect x="96" y="176" width="42" height="10" rx="4" fill="#DBEAFE" />

      <rect x="157" y="146" width="62" height="64" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="1.5" />
      <rect x="167" y="160" width="34" height="6" rx="3" fill="#EA580C" />
      <rect x="167" y="174" width="42" height="10" rx="4" fill="#F97316" />

      <rect x="228" y="150" width="62" height="58" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="238" y="162" width="32" height="6" rx="3" fill="#64748B" />
      <rect x="238" y="176" width="42" height="10" rx="4" fill="#DBEAFE" />
    </svg>
  );
}

export function StepFormVisual() {
  return (
    <svg viewBox="0 0 380 280" className="w-full max-w-[340px] h-auto mx-auto" aria-hidden="true">
      <circle cx="190" cy="144" r="110" fill="#FFF7ED" />
      <circle cx="104" cy="86" r="24" fill="#DBEAFE" />
      <circle cx="282" cy="214" r="18" fill="#FED7AA" />

      {/* Form Sheet */}
      <rect x="78" y="38" width="178" height="204" rx="18" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      <rect x="100" y="60" width="90" height="10" rx="5" fill="#0F172A" opacity="0.82" />
      <rect x="100" y="84" width="134" height="18" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="100" y="112" width="134" height="18" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
      <rect x="100" y="140" width="62" height="42" rx="8" fill="#EFF6FF" stroke="#93C5FD" strokeDasharray="4 3" />
      <rect x="172" y="140" width="62" height="42" rx="8" fill="#FFF7ED" stroke="#FDBA74" strokeDasharray="4 3" />
      <rect x="100" y="198" width="134" height="24" rx="12" fill="#F97316" />

      {/* Map Pin Overlay Card */}
      <g transform="translate(216, 102)">
        <rect x="0" y="0" width="102" height="96" rx="16" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="1.5" />
        <rect x="10" y="10" width="82" height="58" rx="10" fill="#EFF6FF" />
        <path d="M 14 52 Q 42 32, 86 48" fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M 52 20 C 44 20, 39 26, 39 33 C 39 42, 52 54, 52 54 C 52 54, 65 42, 65 33 C 65 26, 60 20, 52 20 Z"
          fill="#EA580C"
        />
        <circle cx="52" cy="33" r="5" fill="#FFFFFF" />
        <rect x="18" y="76" width="66" height="8" rx="4" fill="#CBD5E1" />
      </g>
    </svg>
  );
}

export function StepInstallVisual() {
  return (
    <svg viewBox="0 0 380 280" className="w-full max-w-[340px] h-auto mx-auto" aria-hidden="true">
      <circle cx="190" cy="144" r="110" fill="#EFF6FF" />
      <circle cx="276" cy="90" r="22" fill="#FFEDD5" />
      <circle cx="106" cy="196" r="14" fill="#BFDBFE" />

      {/* Home + Fiber connection card */}
      <rect x="74" y="64" width="232" height="156" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      {/* Roof + House */}
      <path d="M 106 142 L 150 104 L 194 142" fill="none" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="118" y="142" width="64" height="52" rx="6" fill="#DBEAFE" />
      <rect x="140" y="160" width="20" height="34" rx="4" fill="#1D4ED8" />

      {/* Signal waves from house to node */}
      <path
        d="M 218 124 A 24 24 0 0 1 218 164"
        fill="none"
        stroke="#F97316"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M 232 112 A 38 38 0 0 1 232 176"
        fill="none"
        stroke="#FB923C"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Check circle badge */}
      <circle cx="268" cy="144" r="24" fill="#1D4ED8" />
      <path
        d="M 258 144 L 265 151 L 279 136"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
