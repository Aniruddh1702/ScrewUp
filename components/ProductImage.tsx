"use client";

import React, { useState } from "react";
import {
  CatalogueImageKey,
  resolveProductImage,
} from "@/lib/productImages";

interface ProductImageProps {
  partCode?: string;
  name?: string;
  category?: string;
  subcategory?: string;
  specs?: string;
  imageUrl?: string;
  className?: string;
  dark?: boolean;
}

function CatalogueGraphic({
  imgKey,
  dark,
}: {
  imgKey: CatalogueImageKey;
  dark?: boolean;
}) {
  const holeBg = dark ? "#101318" : "#F1F3F2";

  switch (imgKey) {
    case "hex-bolt":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <defs>
            <linearGradient id="hbSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="158" rx="44" ry="7" fill="rgba(0,0,0,0.12)" />
          <polygon points="110,22 148,40 148,66 110,84 72,66 72,40" fill="url(#hbSteel)" stroke="#475569" strokeWidth="1.5" />
          <rect x="68" y="68" width="84" height="8" rx="4" fill="#64748B" />
          <rect x="92" y="76" width="36" height="72" rx="4" fill="url(#hbSteel)" />
          {[88, 98, 108, 118, 128, 138].map((y) => (
            <line key={y} x1="92" y1={y} x2="128" y2={y + 3} stroke="#334155" strokeWidth="2.4" />
          ))}
        </svg>
      );

    case "hex-nut":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <defs>
            <linearGradient id="hnSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="152" rx="46" ry="8" fill="rgba(0,0,0,0.12)" />
          <polygon points="110,30 162,56 162,116 110,142 58,116 58,56" fill="url(#hnSteel)" stroke="#475569" strokeWidth="2" />
          <circle cx="110" cy="86" r="24" fill="#334155" />
          <circle cx="110" cy="86" r="18" fill={holeBg} />
        </svg>
      );

    case "washer":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <defs>
            <radialGradient id="wSteel" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </radialGradient>
          </defs>
          <ellipse cx="110" cy="152" rx="52" ry="8" fill="rgba(0,0,0,0.12)" />
          <circle cx="96" cy="86" r="48" fill="url(#wSteel)" stroke="#475569" strokeWidth="1.5" />
          <circle cx="96" cy="86" r="20" fill={holeBg} stroke="#475569" strokeWidth="1.5" />
          <circle cx="132" cy="96" r="36" fill="url(#wSteel)" stroke="#334155" strokeWidth="1.5" />
          <circle cx="132" cy="96" r="15" fill={holeBg} stroke="#334155" strokeWidth="1.5" />
        </svg>
      );

    case "socket-screw":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="40" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="82" y="26" width="56" height="36" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <polygon points="110,33 122,40 122,50 110,57 98,50 98,40" fill="#0F172A" />
          <rect x="94" y="62" width="32" height="84" rx="4" fill="#334155" />
          {[74, 84, 94, 104, 114, 124, 134].map((y) => (
            <line key={y} x1="94" y1={y} x2="126" y2={y + 3} stroke="#64748B" strokeWidth="2" />
          ))}
        </svg>
      );

    case "anchor-stud":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="42" ry="7" fill="rgba(0,0,0,0.12)" />
          <rect x="96" y="24" width="28" height="124" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
          <rect x="88" y="88" width="44" height="44" rx="4" fill="#64748B" stroke="#334155" strokeWidth="1.5" />
          {[32, 42, 52, 62, 72].map((y) => (
            <line key={y} x1="96" y1={y} x2="124" y2={y + 3} stroke="#334155" strokeWidth="2" />
          ))}
        </svg>
      );

    case "ball-bearing":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <defs>
            <radialGradient id="bbSteel" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#B8C2CC" />
              <stop offset="90%" stopColor="#4B5563" />
              <stop offset="100%" stopColor="#1F2937" />
            </radialGradient>
          </defs>
          <ellipse cx="110" cy="158" rx="54" ry="8" fill="rgba(0,0,0,0.14)" />
          <circle cx="110" cy="86" r="62" fill="url(#bbSteel)" />
          <circle cx="110" cy="86" r="47" fill="#1E232A" />
          <circle cx="110" cy="86" r="30" fill="url(#bbSteel)" />
          <circle cx="110" cy="86" r="16" fill={holeBg} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={110 + Math.cos(rad) * 38.5}
                cy={86 + Math.sin(rad) * 38.5}
                r="7"
                fill="#E2E8F0"
              />
            );
          })}
        </svg>
      );

    case "roller-bearing":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="152" rx="64" ry="8" fill="rgba(0,0,0,0.14)" />
          <path d="M40 138 L40 118 L64 118 L76 48 Q110 24 144 48 L156 118 L180 118 L180 138 Z" fill="#334155" />
          <circle cx="110" cy="86" r="34" fill="#94A3B8" />
          <circle cx="110" cy="86" r="18" fill={holeBg} />
        </svg>
      );

    case "proximity-sensor":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="42" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="90" y="24" width="40" height="14" rx="4" fill="#C7F34A" />
          <rect x="92" y="38" width="36" height="90" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
          <rect x="84" y="62" width="52" height="10" rx="2" fill="#475569" />
          <rect x="84" y="84" width="52" height="10" rx="2" fill="#475569" />
          <path d="M110 128 C110 148, 146 148, 158 134" stroke="#111111" strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
      );

    case "limit-switch":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="46" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="74" y="56" width="72" height="88" rx="8" fill="#1E293B" />
          <rect x="96" y="36" width="28" height="20" rx="3" fill="#94A3B8" />
          <line x1="110" y1="36" x2="146" y2="24" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" />
          <circle cx="148" cy="24" r="8" fill="#C7F34A" />
          <circle cx="110" cy="100" r="14" fill="#334155" />
        </svg>
      );

    case "contactor":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="54" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="56" y="32" width="108" height="114" rx="10" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <rect x="68" y="42" width="22" height="16" rx="2" fill="#CBD5E1" />
          <rect x="99" y="42" width="22" height="16" rx="2" fill="#CBD5E1" />
          <rect x="130" y="42" width="22" height="16" rx="2" fill="#CBD5E1" />
          <rect x="78" y="72" width="64" height="34" rx="4" fill="#C7F34A" />
          <rect x="68" y="120" width="22" height="16" rx="2" fill="#CBD5E1" />
          <rect x="99" y="120" width="22" height="16" rx="2" fill="#CBD5E1" />
          <rect x="130" y="120" width="22" height="16" rx="2" fill="#CBD5E1" />
        </svg>
      );

    case "electric-motor":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="154" rx="64" ry="8" fill="rgba(0,0,0,0.16)" />
          <rect x="44" y="52" width="108" height="78" rx="12" fill="#1E293B" />
          {[62, 72, 82, 92, 102, 112].map((y) => (
            <line key={y} x1="52" y1={y} x2="144" y2={y} stroke="#64748B" strokeWidth="2.5" />
          ))}
          <rect x="152" y="82" width="34" height="18" rx="3" fill="#CBD5E1" />
          <rect x="80" y="34" width="40" height="18" rx="4" fill="#334155" />
          <circle cx="88" cy="43" r="3" fill="#C7F34A" />
          <rect x="60" y="130" width="16" height="14" rx="2" fill="#334155" />
          <rect x="122" y="130" width="16" height="14" rx="2" fill="#334155" />
        </svg>
      );

    case "pneumatic-cylinder":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="152" rx="62" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="34" y="66" width="96" height="44" rx="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <rect x="34" y="66" width="16" height="44" rx="3" fill="#1E293B" />
          <rect x="114" y="66" width="16" height="44" rx="3" fill="#1E293B" />
          <rect x="130" y="81" width="58" height="14" rx="3" fill="#94A3B8" />
          <rect x="52" y="54" width="14" height="12" rx="2" fill="#C7F34A" />
          <rect x="96" y="54" width="14" height="12" rx="2" fill="#C7F34A" />
        </svg>
      );

    case "hydraulic-valve":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="154" rx="56" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="58" y="64" width="104" height="62" rx="8" fill="#334155" />
          <rect x="36" y="76" width="22" height="38" rx="4" fill="#111111" />
          <rect x="162" y="76" width="22" height="38" rx="4" fill="#111111" />
          <circle cx="88" cy="95" r="10" fill="#94A3B8" />
          <circle cx="132" cy="95" r="10" fill="#94A3B8" />
          <rect x="98" y="46" width="24" height="18" rx="3" fill="#C7F34A" />
        </svg>
      );

    case "belt":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="154" rx="64" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="34" y="60" width="152" height="58" rx="29" fill="none" stroke="#1E293B" strokeWidth="18" />
          <rect x="34" y="60" width="152" height="58" rx="29" fill="none" stroke="#475569" strokeWidth="4" strokeDasharray="8 6" />
        </svg>
      );

    case "chain":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="154" rx="60" ry="7" fill="rgba(0,0,0,0.14)" />
          {[42, 74, 106, 138].map((x) => (
            <g key={x}>
              <rect x={x} y="72" width="42" height="34" rx="17" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
              <circle cx={x + 12} cy="89" r="5" fill="#E2E8F0" />
              <circle cx={x + 30} cy="89" r="5" fill="#E2E8F0" />
            </g>
          ))}
        </svg>
      );

    case "gear":
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="156" rx="52" ry="8" fill="rgba(0,0,0,0.14)" />
          <circle cx="110" cy="86" r="52" fill="#94A3B8" stroke="#475569" strokeWidth="12" strokeDasharray="14 9" />
          <circle cx="110" cy="86" r="36" fill="#CBD5E1" />
          <circle cx="110" cy="86" r="16" fill={holeBg} stroke="#475569" strokeWidth="2" />
        </svg>
      );

    case "tools":
    default:
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full object-contain p-3 drop-shadow-md">
          <ellipse cx="110" cy="154" rx="56" ry="7" fill="rgba(0,0,0,0.14)" />
          <rect x="44" y="78" width="132" height="22" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
          <circle cx="52" cy="89" r="18" fill="#64748B" />
          <circle cx="52" cy="89" r="9" fill={holeBg} />
          <circle cx="168" cy="89" r="16" fill="#64748B" />
          <circle cx="168" cy="89" r="8" fill={holeBg} />
        </svg>
      );
  }
}

export function ProductImage({
  partCode,
  name,
  category,
  subcategory,
  specs,
  imageUrl,
  className = "",
  dark = false,
}: ProductImageProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = resolveProductImage({ partCode, name, category, subcategory, specs });

  const bgClass = dark ? "bg-[#181D25]" : "bg-[#F1F3F2]";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${bgClass} ${className}`}
      role="img"
      aria-label={spec.alt}
    >
      {imageUrl && !imgFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={spec.alt}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain p-3"
        />
      ) : (
        <CatalogueGraphic imgKey={spec.key} dark={dark} />
      )}
    </div>
  );
}
