"use client";

import React from "react";
import { ArtworkKey } from "@/types/learning-path";

export function LessonArtwork({
  artwork,
  imageUrl,
  alt = "Lesson illustration",
  className = "w-full h-24",
}: {
  artwork?: ArtworkKey;
  imageUrl?: string;
  alt?: string;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        className={`${className} object-contain select-none pointer-events-none`}
      />
    );
  }

  switch (artwork) {
    case "straight-line":
      return (
        <svg viewBox="0 0 180 60" className={className} fill="none">
          <line
            x1="20"
            y1="30"
            x2="160"
            y2="30"
            stroke="#2563EB"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "curved-line":
      return (
        <svg viewBox="0 0 180 70" className={className} fill="none">
          <path
            d="M 24 54 Q 90 6 156 54"
            stroke="#7C3AED"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "zigzag-line":
      return (
        <svg viewBox="0 0 180 70" className={className} fill="none">
          <polyline
            points="18,52 46,18 74,52 102,18 130,52 158,18"
            stroke="#F97316"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "wavy-line":
      return (
        <svg viewBox="0 0 180 70" className={className} fill="none">
          <path
            d="M 18 35 Q 36 12, 54 35 T 90 35 T 126 35 T 162 35"
            stroke="#16A34A"
            strokeWidth="8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "circle-guide":
      return (
        <svg viewBox="0 0 96 96" className={className} fill="none">
          <circle cx="48" cy="48" r="34" stroke="#2563EB" strokeWidth="7" />
        </svg>
      );

    case "mountain-guide":
      return (
        <svg viewBox="0 0 110 96" className={className} fill="none">
          <rect x="6" y="8" width="98" height="80" rx="20" fill="#E0F2FE" />
          <polygon points="16,78 52,22 88,78" fill="#2563EB" />
          <polygon points="50,78 76,36 100,78" fill="#1D4ED8" />
          <polygon points="52,22 41,39 48,37 52,42 57,36 63,39" fill="#FFFFFF" />
          <circle cx="24" cy="76" r="10" fill="#22C55E" />
          <circle cx="88" cy="76" r="10" fill="#16A34A" />
        </svg>
      );

    case "waves-guide":
      return (
        <svg viewBox="0 0 110 96" className={className} fill="none">
          <path
            d="M 12 30 Q 26 18, 40 30 T 68 30 T 96 30"
            stroke="#0EA5E9"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 12 50 Q 26 38, 40 50 T 68 50 T 96 50"
            stroke="#0284C7"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 12 70 Q 26 58, 40 70 T 68 70 T 96 70"
            stroke="#38BDF8"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "circle-shape":
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none">
          <circle
            cx="60"
            cy="48"
            r="34"
            fill="#DBEAFE"
            stroke="#2563EB"
            strokeWidth="7"
          />
        </svg>
      );

    case "square-shape":
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none">
          <rect
            x="28"
            y="16"
            width="64"
            height="64"
            rx="6"
            fill="#EDE9FE"
            stroke="#7C3AED"
            strokeWidth="7"
          />
        </svg>
      );

    case "triangle-shape":
      return (
        <svg viewBox="0 0 120 96" className={className} fill="none">
          <polygon
            points="60,14 22,82 98,82"
            fill="#FFEDD5"
            stroke="#F97316"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "rectangle-shape":
      return (
        <svg viewBox="0 0 140 96" className={className} fill="none">
          <rect
            x="18"
            y="22"
            width="104"
            height="52"
            rx="6"
            fill="#DCFCE7"
            stroke="#16A34A"
            strokeWidth="7"
          />
        </svg>
      );

    case "cube-shape":
      return (
        <svg viewBox="0 0 120 100" className={className} fill="none">
          <defs>
            <linearGradient id="bwCubeTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="bwCubeFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="bwCubeSide" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <ellipse cx="62" cy="85" rx="34" ry="7" fill="#0F172A" opacity="0.14" />
          <polygon
            points="30,34 54,18 90,18 66,34"
            fill="url(#bwCubeTop)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="66,34 90,18 90,62 66,78"
            fill="url(#bwCubeSide)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect
            x="30"
            y="34"
            width="36"
            height="44"
            rx="2"
            fill="url(#bwCubeFront)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    case "sphere-shape":
      return (
        <svg viewBox="0 0 120 100" className={className} fill="none">
          <defs>
            <radialGradient id="bwSphereGrad" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="38%" stopColor="#E2E8F0" />
              <stop offset="76%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#1E293B" />
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="86" rx="30" ry="6.5" fill="#0F172A" opacity="0.16" />
          <circle
            cx="60"
            cy="48"
            r="33"
            fill="url(#bwSphereGrad)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
          <ellipse
            cx="47"
            cy="35"
            rx="9"
            ry="5.5"
            transform="rotate(-28 47 35)"
            fill="#FFFFFF"
            opacity="0.75"
          />
        </svg>
      );

    case "cylinder-shape":
      return (
        <svg viewBox="0 0 120 100" className={className} fill="none">
          <defs>
            <linearGradient id="bwCylBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="28%" stopColor="#F8FAFC" />
              <stop offset="68%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <linearGradient id="bwCylTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="85" rx="31" ry="6.5" fill="#0F172A" opacity="0.15" />
          <path
            d="M 32 24 L 32 72 A 28 10.5 0 0 0 88 72 L 88 24 Z"
            fill="url(#bwCylBody)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse
            cx="60"
            cy="24"
            rx="28"
            ry="10.5"
            fill="url(#bwCylTop)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    case "cone-shape":
      return (
        <svg viewBox="0 0 120 100" className={className} fill="none">
          <defs>
            <linearGradient id="bwConeBody" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="bwConeBase" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="65%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="85" rx="34" ry="6.5" fill="#0F172A" opacity="0.15" />
          <polygon
            points="60,15 28,72 92,72"
            fill="url(#bwConeBody)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M 28 72 A 32 10.5 0 0 0 92 72"
            fill="url(#bwConeBase)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    case "shapes-sheet-preview":
      return (
        <svg viewBox="0 0 120 130" className={className} fill="none">
          <rect
            x="16"
            y="10"
            width="88"
            height="110"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <circle cx="44" cy="38" r="13" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3.5" />
          <rect x="65" y="25" width="26" height="26" rx="3" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="3.5" />
          <polygon points="44,66 30,90 58,90" fill="#FFEDD5" stroke="#F97316" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="63" y="69" width="30" height="18" rx="3" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3.5" />
        </svg>
      );

    case "forms-3d-sheet-preview":
      return (
        <svg viewBox="0 0 120 130" className={className} fill="none">
          <rect
            x="16"
            y="10"
            width="88"
            height="110"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <polygon points="32,34 44,26 60,26 48,34" fill="#F1F5F9" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="32" y="34" width="16" height="20" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="78" cy="40" r="13" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.4" />
          <ellipse cx="44" cy="78" rx="14" ry="5" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.2" />
          <path d="M 30 78 L 30 98 A 14 5 0 0 0 58 98 L 58 78" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.2" />
          <polygon points="78,68 64,96 92,96" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );

    case "lines-sheet-preview":
      return (
        <svg viewBox="0 0 120 130" className={className} fill="none">
          <rect
            x="16"
            y="10"
            width="88"
            height="110"
            rx="12"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="3"
          />
          <line x1="28" y1="30" x2="92" y2="30" stroke="#2563EB" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 28 54 Q 60 38 92 54" stroke="#7C3AED" strokeWidth="4.5" strokeLinecap="round" />
          <polyline
            points="28,76 41,64 54,76 67,64 80,76 92,64"
            stroke="#F97316"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 28 96 Q 38 86, 48 96 T 68 96 T 88 96"
            stroke="#16A34A"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      );

    default:
      return null;
  }
}
