"use client";

import React from "react";

export type IndustrialVisualKind =
  | "bearings"
  | "fasteners"
  | "motors"
  | "sensors"
  | "electrical"
  | "hydraulics"
  | "belts"
  | "machinery"
  | "tools"
  | "warehouse";

export function getVisualKindForCategory(category: string): IndustrialVisualKind {
  const c = category.toLowerCase();
  if (c.includes("bearing")) return "bearings";
  if (c.includes("bolt") || c.includes("fastener")) return "fasteners";
  if (c.includes("motor") || c.includes("drive")) return "motors";
  if (c.includes("sensor") || c.includes("switch")) return "sensors";
  if (c.includes("electrical") || c.includes("contactor")) return "electrical";
  if (c.includes("pneumatic") || c.includes("hydraulic")) return "hydraulics";
  if (c.includes("belt") || c.includes("chain") || c.includes("gear"))
    return "belts";
  if (c.includes("machinery") || c.includes("equipment")) return "machinery";
  return "tools";
}

export function IndustrialVisual({
  kind,
  className = "",
  dark = false,
}: {
  kind: IndustrialVisualKind;
  className?: string;
  dark?: boolean;
}) {
  const bg = dark
    ? "bg-gradient-to-br from-[#181D25] via-[#101318] to-[#0B0D11]"
    : "bg-gradient-to-br from-[#EAECEB] via-[#F1F3F2] to-[#E2E6E4]";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${bg} ${className}`}
    >
      {/* Subtle studio grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: dark
            ? "radial-gradient(circle at 50% 45%, rgba(199,243,74,0.14), transparent 65%)"
            : "radial-gradient(circle at 50% 45%, rgba(0,0,0,0.06), transparent 65%)",
        }}
      />

      {kind === "bearings" && (
        <svg viewBox="0 0 220 180" className="h-[82%] w-[82%] drop-shadow-xl">
          <defs>
            <radialGradient id="steelRing" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#B8C2CC" />
              <stop offset="85%" stopColor="#5E6873" />
              <stop offset="100%" stopColor="#2B3138" />
            </radialGradient>
            <radialGradient id="ballGrad" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#AEB8C2" />
              <stop offset="100%" stopColor="#39414A" />
            </radialGradient>
          </defs>
          <ellipse cx="110" cy="160" rx="56" ry="8" fill="rgba(0,0,0,0.16)" />
          <circle cx="110" cy="86" r="64" fill="url(#steelRing)" />
          <circle cx="110" cy="86" r="49" fill="#1E232A" />
          <circle cx="110" cy="86" r="32" fill="url(#steelRing)" />
          <circle cx="110" cy="86" r="18" fill={dark ? "#101318" : "#F1F3F2"} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 110 + Math.cos(rad) * 40.5;
            const cy = 86 + Math.sin(rad) * 40.5;
            return <circle key={deg} cx={cx} cy={cy} r="7.5" fill="url(#ballGrad)" />;
          })}
        </svg>
      )}

      {kind === "fasteners" && (
        <svg viewBox="0 0 220 180" className="h-[82%] w-[82%] drop-shadow-xl">
          <defs>
            <linearGradient id="boltSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="158" rx="52" ry="8" fill="rgba(0,0,0,0.16)" />
          {/* Hex Head */}
          <polygon
            points="110,24 146,42 146,66 110,84 74,66 74,42"
            fill="url(#boltSteel)"
            stroke="#475569"
            strokeWidth="1.5"
          />
          {/* Shank */}
          <rect x="94" y="76" width="32" height="72" rx="4" fill="url(#boltSteel)" />
          {[88, 98, 108, 118, 128, 138].map((y) => (
            <line
              key={y}
              x1="94"
              y1={y}
              x2="126"
              y2={y + 3}
              stroke="#334155"
              strokeWidth="2.2"
            />
          ))}
          {/* Hex Nut */}
          <polygon
            points="154,104 176,115 176,136 154,147 132,136 132,115"
            fill="url(#boltSteel)"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <circle cx="154" cy="125" r="8" fill={dark ? "#101318" : "#EAECEB"} />
        </svg>
      )}

      {(kind === "motors" || kind === "machinery") && (
        <svg viewBox="0 0 220 180" className="h-[82%] w-[82%] drop-shadow-xl">
          <defs>
            <linearGradient id="motorBody" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <ellipse cx="112" cy="156" rx="64" ry="8" fill="rgba(0,0,0,0.18)" />
          <rect x="48" y="54" width="106" height="78" rx="12" fill="url(#motorBody)" />
          {[64, 74, 84, 94, 104, 114].map((y) => (
            <line key={y} x1="56" y1={y} x2="144" y2={y} stroke="#64748B" strokeWidth="2.5" />
          ))}
          <rect x="154" y="84" width="32" height="18" rx="3" fill="#CBD5E1" />
          <rect x="82" y="38" width="38" height="18" rx="4" fill="#334155" />
          <circle cx="90" cy="47" r="3" fill="#C7F34A" />
          <rect x="64" y="132" width="16" height="14" rx="2" fill="#334155" />
          <rect x="124" y="132" width="16" height="14" rx="2" fill="#334155" />
        </svg>
      )}

      {(kind === "sensors" || kind === "electrical") && (
        <svg viewBox="0 0 220 180" className="h-[82%] w-[82%] drop-shadow-xl">
          <ellipse cx="110" cy="156" rx="46" ry="8" fill="rgba(0,0,0,0.16)" />
          <rect x="88" y="34" width="44" height="96" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="94" y="24" width="32" height="14" rx="4" fill="#C7F34A" />
          <rect x="82" y="60" width="56" height="10" rx="2" fill="#94A3B8" />
          <rect x="82" y="82" width="56" height="10" rx="2" fill="#94A3B8" />
          <path d="M110 130 C110 148, 145 148, 155 135" stroke="#111111" strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
      )}

      {(kind === "hydraulics" || kind === "belts" || kind === "tools") && (
        <svg viewBox="0 0 220 180" className="h-[82%] w-[82%] drop-shadow-xl">
          <ellipse cx="110" cy="156" rx="56" ry="8" fill="rgba(0,0,0,0.16)" />
          <rect x="44" y="68" width="84" height="44" rx="8" fill="#1E293B" />
          <rect x="128" y="80" width="52" height="20" rx="4" fill="#CBD5E1" />
          <circle cx="176" cy="90" r="10" fill="#475569" />
          <rect x="60" y="54" width="16" height="16" rx="3" fill="#C7F34A" />
          <rect x="96" y="54" width="16" height="16" rx="3" fill="#64748B" />
        </svg>
      )}

      {kind === "warehouse" && (
        <svg viewBox="0 0 320 180" className="h-full w-full opacity-60">
          <path d="M20 150 L20 60 L160 22 L300 60 L300 150 Z" fill="none" stroke="#C7F34A" strokeWidth="1.5" strokeOpacity="0.45" />
          <rect x="50" y="75" width="44" height="75" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" />
          <rect x="110" y="75" width="44" height="75" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" />
          <rect x="170" y="75" width="44" height="75" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" />
          <rect x="230" y="75" width="44" height="75" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" />
        </svg>
      )}
    </div>
  );
}
