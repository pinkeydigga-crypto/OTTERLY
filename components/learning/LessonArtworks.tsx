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