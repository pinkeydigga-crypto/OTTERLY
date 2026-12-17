"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  Camera,
  Trophy,
  CheckCircle2,
  XCircle,
  Lock,
  Sparkles,
  X,
  Info,
  Plus,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ExplanationCardItem,
  LearningLesson,
  LessonProgressRecord,
  ShapeStepVisualKind,
} from "@/types/learning-path";
import { supabase } from "@/lib/supabase";
import { LessonArtwork } from "./LessonArtworks";
import LessonQuizView from "./LessonQuizView";
import { getPresetForScore } from "@/lib/lesson-score-messages";

const PAPER_SHEET_BG_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/paper.jpeg";

const DEFAULT_BG_MUSIC_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/lesson_music.mp3";

interface LessonPlayerProps {
  lesson: LearningLesson;
  existingProgress?: LessonProgressRecord;
  dailyScansUsed: number;
  bgMusicUrl?: string;
  onClose: () => void;
  onLessonCompleted: (record: LessonProgressRecord, newTotalXp?: number | null) => void;
}

const SAFE_TECH_REASONS: Record<string, string> = {
  "#100": "Too many requests were sent in a short time. Please wait a minute and try again.",
  "#102": "A temporary processing issue occurred. Please try again shortly.",
  "#103": "No drawing image was received. Please select or capture your drawing again.",
  "#104": "The image size is larger than the allowed limit. Please upload a smaller image.",
  "#105": "Unsupported or unreadable image format. Please use JPG, PNG, or WEBP.",
  "#107": "The selected lesson could not be verified. Please go back and try again.",
  "#108": "The scan service took too long to respond or hit temporary traffic. Try scanning again later.",
  "#109": "Your session could not be verified. Please log in again and retry.",
  "#110": "Daily scan limit reached for today. Please try again tomorrow.",
  "#500": "A temporary service interruption occurred while scanning. Try scanning again later.",
};

function AnimatedDots() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1" aria-hidden="true">
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.2s]" />
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.1s]" />
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" />
    </span>
  );
}

function StepVisualGraphic({
  visual,
  accentHex = "#2563EB",
}: {
  visual: ShapeStepVisualKind;
  accentHex?: string;
}) {
  switch (visual) {
    case "circle-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <path
            d="M 10 34 Q 36 4 62 34"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "circle-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <circle cx="36" cy="22" r="16" stroke={accentHex} strokeWidth="3.5" />
        </svg>
      );
    case "circle-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <circle
            cx="36"
            cy="22"
            r="16"
            fill="#BFDBFE"
            stroke={accentHex}
            strokeWidth="3.5"
          />
        </svg>
      );

    case "square-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <line
            x1="14"
            y1="22"
            x2="58"
            y2="22"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "square-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <rect
            x="20"
            y="6"
            width="32"
            height="32"
            stroke={accentHex}
            strokeWidth="3.5"
          />
        </svg>
      );
    case "square-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <rect
            x="20"
            y="6"
            width="32"
            height="32"
            fill="#DDD6FE"
            stroke={accentHex}
            strokeWidth="3.5"
          />
        </svg>
      );

    case "triangle-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <line
            x1="33"
            y1="8"
            x2="18"
            y2="36"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line
            x1="39"
            y1="8"
            x2="54"
            y2="36"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "triangle-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <polygon
            points="36,7 16,37 56,37"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "triangle-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <polygon
            points="36,7 16,37 56,37"
            fill="#FED7AA"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "rectangle-step-1":
      return (
        <svg viewBox="0 0 80 44" className="w-16 h-9 overflow-visible" fill="none">
          <line
            x1="10"
            y1="22"
            x2="70"
            y2="22"
            stroke={accentHex}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "rectangle-step-2":
      return (
        <svg viewBox="0 0 80 44" className="w-16 h-9 overflow-visible" fill="none">
          <rect
            x="14"
            y="8"
            width="52"
            height="28"
            stroke={accentHex}
            strokeWidth="3.5"
          />
        </svg>
      );
    case "rectangle-step-3":
      return (
        <svg viewBox="0 0 80 44" className="w-16 h-9 overflow-visible" fill="none">
          <rect
            x="14"
            y="8"
            width="52"
            height="28"
            fill="#BBF7D0"
            stroke={accentHex}
            strokeWidth="3.5"
          />
        </svg>
      );

    case "cube-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <rect
            x="20"
            y="8"
            width="28"
            height="28"
            stroke="#1E293B"
            strokeWidth="3.2"
          />
        </svg>
      );
    case "cube-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <polygon
            points="18,14 28,6 54,6 44,14"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="44,14 54,6 54,30 44,38"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect
            x="18"
            y="14"
            width="26"
            height="24"
            fill="#E2E8F0"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );
    case "cube-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <defs>
            <linearGradient id="stepCubeTopBw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="stepCubeFrontBw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="stepCubeSideBw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="37" cy="40" rx="18" ry="3" fill="#0F172A" opacity="0.18" />
          <polygon
            points="18,14 28,6 54,6 44,14"
            fill="url(#stepCubeTopBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="44,14 54,6 54,30 44,38"
            fill="url(#stepCubeSideBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect
            x="18"
            y="14"
            width="26"
            height="24"
            fill="url(#stepCubeFrontBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    case "sphere-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <circle cx="36" cy="22" r="16" stroke="#1E293B" strokeWidth="3.2" />
        </svg>
      );
    case "sphere-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <defs>
            <radialGradient id="stepSphereMidBw" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </radialGradient>
          </defs>
          <circle
            cx="36"
            cy="22"
            r="16"
            fill="url(#stepSphereMidBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );
    case "sphere-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <defs>
            <radialGradient id="stepSphereFullBw" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#E2E8F0" />
              <stop offset="78%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#1E293B" />
            </radialGradient>
          </defs>
          <ellipse cx="36" cy="40" rx="15" ry="3" fill="#0F172A" opacity="0.2" />
          <circle
            cx="36"
            cy="22"
            r="16"
            fill="url(#stepSphereFullBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
          <ellipse
            cx="30"
            cy="15"
            rx="4.2"
            ry="2.5"
            transform="rotate(-25 30 15)"
            fill="#FFFFFF"
            opacity="0.75"
          />
        </svg>
      );

    case "cylinder-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <ellipse
            cx="36"
            cy="14"
            rx="18"
            ry="6.5"
            stroke="#1E293B"
            strokeWidth="3"
          />
        </svg>
      );
    case "cylinder-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <path
            d="M 18 14 L 18 34 A 18 6.5 0 0 0 54 34 L 54 14"
            fill="#E2E8F0"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
          <ellipse
            cx="36"
            cy="14"
            rx="18"
            ry="6.5"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );
    case "cylinder-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <defs>
            <linearGradient id="stepCylBodyBw" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="30%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="36" cy="41.5" rx="18" ry="2.8" fill="#0F172A" opacity="0.18" />
          <path
            d="M 18 14 L 18 34 A 18 6.5 0 0 0 54 34 L 54 14 Z"
            fill="url(#stepCylBodyBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
          <ellipse
            cx="36"
            cy="14"
            rx="18"
            ry="6.5"
            fill="#E2E8F0"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    case "cone-step-1":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <polygon
            points="36,6 18,36 54,36"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "cone-step-2":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <polygon
            points="36,6 18,36 54,36"
            fill="#E2E8F0"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M 18 36 A 18 6 0 0 0 54 36"
            fill="#CBD5E1"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );
    case "cone-step-3":
      return (
        <svg viewBox="0 0 72 44" className="w-14 h-9 overflow-visible" fill="none">
          <defs>
            <linearGradient id="stepConeBodyBw" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <ellipse cx="36" cy="41.5" rx="19" ry="2.8" fill="#0F172A" opacity="0.18" />
          <polygon
            points="36,6 18,36 54,36"
            fill="url(#stepConeBodyBw)"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M 18 36 A 18 6 0 0 0 54 36"
            fill="#64748B"
            stroke="#1E293B"
            strokeWidth="2.8"
          />
        </svg>
      );

    default:
      return null;
  }
}

function ShapeStepGuideCard({ card }: { card: ExplanationCardItem }) {
  const accentHex = card.accentHex || "#2563EB";

  if (!card.steps || card.steps.length === 0) {
    return (
      <div
        className={`${card.cardBg} border rounded-3xl p-4 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200`}
      >
        <div className="space-y-1.5 flex-1">
          <span
            className={`inline-block px-3 py-0.5 rounded-full text-xs font-black ${card.badgeBg}`}
          >
            {card.number}. {card.title}
          </span>
          <p className="text-xs font-bold text-slate-700 leading-relaxed">
            {card.description}
          </p>
        </div>
        <div className="w-20 h-16 shrink-0 flex items-center justify-center">
          <LessonArtwork
            artwork={card.artwork}
            imageUrl={card.imageUrl}
            alt={card.title}
            className="w-full h-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${card.cardBg} border rounded-3xl p-4 space-y-3 shadow-2xs animate-in fade-in slide-in-from-bottom-2 duration-200`}
    >
      <div className="space-y-1">
        <span
          className={`inline-block px-3 py-1 rounded-xl text-xs sm:text-sm font-black ${card.badgeBg}`}
        >
          {card.title}
        </span>
        <p className="text-xs font-bold text-slate-700 leading-snug">
          {card.description}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1 sm:gap-1.5 pt-1">
        {card.steps.map((step, index) => (
          <React.Fragment key={step.stepNumber}>
            <div className="flex flex-col items-center text-center gap-1.5">
              <span
                style={{ backgroundColor: accentHex }}
                className="w-5 h-5 rounded-full text-white text-[11px] font-black flex items-center justify-center"
              >
                {step.stepNumber}
              </span>

              <div className="h-9 flex items-center justify-center">
                <StepVisualGraphic visual={step.visual} accentHex={accentHex} />
              </div>

              <span className="text-[11px] font-bold text-slate-700 leading-tight">
                {step.caption}
              </span>
            </div>

            {index < card.steps!.length - 1 && (
              <span className="text-slate-600 font-black text-xs sm:text-sm select-none -mt-3">
                →
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function PencilStrokeGroup({ children }: { children: React.ReactNode }) {
  return (
    <g>
      <g
        stroke="#6B7280"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.22"
        transform="translate(0.8, 1.0)"
      >
        {children}
      </g>
      <g
        stroke="#4B5563"
        strokeWidth="2.0"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.82"
      >
        {children}
      </g>
      <g
        stroke="#374151"
        strokeWidth="1.0"
        strokeDasharray="5 3 9 2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.52"
        transform="translate(-0.4, -0.3)"
      >
        {children}
      </g>
    </g>
  );
}

function PencilPracticeSheet({
  tasks,
}: {
  tasks: LearningLesson["practiceStep"]["tasks"];
}) {
  const extractCount = (label: string) => {
    const match = label.match(/\b(\d+)\b/);
    return match ? Math.min(6, Math.max(1, Number(match[1]))) : 4;
  };

  const renderTaskSvg = (label: string, artwork?: string) => {
    const count = extractCount(label);
    const key = `${label} ${artwork || ""}`.toLowerCase();

    if (key.includes("cube")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return (
                <g key={idx}>
                  <polygon points={`${cx - 10},14 ${cx - 2},8 ${cx + 14},8 ${cx + 6},14`} />
                  <polygon points={`${cx + 6},14 ${cx + 14},8 ${cx + 14},30 ${cx + 6},36`} />
                  <rect x={cx - 10} y={14} width="16" height="22" />
                </g>
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("sphere")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return (
                <g key={idx}>
                  <circle cx={cx} cy={22} r="14" />
                  <path d={`M ${cx + 5} 10 A 14 14 0 0 1 ${cx + 5} 34`} />
                </g>
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("cylinder")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return (
                <g key={idx}>
                  <ellipse cx={cx} cy={12} rx="15" ry="4.5" />
                  <path d={`M ${cx - 15} 12 L ${cx - 15} 33 A 15 4.5 0 0 0 ${cx + 15} 33 L ${cx + 15} 12`} />
                </g>
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("cone")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return (
                <g key={idx}>
                  <polygon points={`${cx},7 ${cx - 15},34 ${cx + 15},34`} />
                  <path d={`M ${cx - 15} 34 A 15 4.5 0 0 0 ${cx + 15} 34`} />
                </g>
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("circle")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return <circle key={idx} cx={cx} cy={22} r="14.5" />;
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("square")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return <rect key={idx} x={cx - 13.5} y={8.5} width="27" height="27" />;
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("triangle")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return (
                <polygon
                  key={idx}
                  points={`${cx},8 ${cx - 16},36 ${cx + 16},36`}
                />
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("rectangle")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 44" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return <rect key={idx} x={cx - 32} y={11} width="64" height="22" />;
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("zigzag")) {
      return (
        <svg viewBox="0 0 400 38" className="w-full h-7 sm:h-8 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: Math.min(2, count) }).map((_, idx) => {
              const yBase = idx === 0 ? 12 : 28;
              return (
                <polyline
                  key={idx}
                  points={`6,${yBase + 4} 34,${yBase - 4} 62,${yBase + 4} 90,${yBase - 4} 118,${yBase + 4} 146,${yBase - 4} 174,${yBase + 4} 202,${yBase - 4} 230,${yBase + 4} 258,${yBase - 4} 286,${yBase + 4} 314,${yBase - 4} 342,${yBase + 4} 370,${yBase - 4} 394,${yBase}`}
                />
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("wavy") || key.includes("wave")) {
      return (
        <svg viewBox="0 0 400 38" className="w-full h-7 sm:h-8 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: Math.min(2, count) }).map((_, idx) => {
              const yBase = idx === 0 ? 12 : 28;
              return (
                <path
                  key={idx}
                  d={`M 6 ${yBase} Q 25 ${yBase - 6}, 44 ${yBase} T 82 ${yBase} T 120 ${yBase} T 158 ${yBase} T 196 ${yBase} T 234 ${yBase} T 272 ${yBase} T 310 ${yBase} T 348 ${yBase} T 394 ${yBase}`}
                />
              );
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    if (key.includes("curv") || key.includes("arc")) {
      const cols = Math.min(4, count);
      const spacing = 400 / cols;
      return (
        <svg viewBox="0 0 400 38" className="w-full h-7 sm:h-8 overflow-hidden" fill="none">
          <PencilStrokeGroup>
            {Array.from({ length: count }).map((_, idx) => {
              const col = idx % cols;
              const cx = spacing * col + spacing / 2;
              return <path key={idx} d={`M ${cx - 26} 29 Q ${cx} 5, ${cx + 26} 29`} />;
            })}
          </PencilStrokeGroup>
        </svg>
      );
    }

    const lineCount = Math.min(3, count);
    return (
      <svg viewBox="0 0 400 42" className="w-full h-8 sm:h-9 overflow-hidden" fill="none">
        <PencilStrokeGroup>
          {Array.from({ length: lineCount }).map((_, idx) => {
            const y = 9 + idx * 11;
            return <line key={idx} x1="6" y1={y} x2="394" y2={y} />;
          })}
        </PencilStrokeGroup>
      </svg>
    );
  };

  return (
    <div className="relative w-full h-[350px] sm:h-[410px] rounded-3xl overflow-hidden border border-stone-300 shadow-md select-none bg-stone-100">
      <img
        src={PAPER_SHEET_BG_URL}
        alt="Blank white paper sheet"
        style={{ imageRendering: "auto" }}
        className="w-full h-full object-fill pointer-events-none"
      />

      <div className="absolute left-[9.5%] right-[13.5%] top-[8.5%] bottom-[12%] flex flex-col justify-between gap-1 overflow-hidden">
        {tasks.map((task) => (
          <div key={task.number} className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-extrabold text-slate-600/95 leading-none mb-0.5 truncate">
              {task.number}. {task.label}
            </p>
            {renderTaskSvg(task.label, task.artwork)}
          </div>
        ))}
      </div>
    </div>
  );
}

function compressImageToDataUrl(file: File, maxDim = 768): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface SweetStep {
  step: number;
  note?: number;
  dur?: number;
  pad?: number;
}

const SWEET_STEP_SEC = 0.25;
const SWEET_BAR_SEC = 16 * SWEET_STEP_SEC;

const SWEET_FALLBACK_LOOP: SweetStep[] = [
  { step: 0, note: 523.25, dur: 0.22, pad: 261.63 },
  { step: 2, note: 659.25, dur: 0.2 },
  { step: 4, note: 783.99, dur: 0.24, pad: 329.63 },
  { step: 6, note: 659.25, dur: 0.2 },
  { step: 8, note: 587.33, dur: 0.22, pad: 293.66 },
  { step: 10, note: 698.46, dur: 0.2 },
  { step: 12, note: 523.25, dur: 0.26, pad: 246.94 },
  { step: 14, note: 493.88, dur: 0.22 },
];

export default function LessonPlayer({
  lesson,
  existingProgress,
  dailyScansUsed,
  bgMusicUrl = DEFAULT_BG_MUSIC_URL,
  onClose,
  onLessonCompleted,
}: LessonPlayerProps) {
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [muted, setMuted] = useState(false);
  const [remoteAudioReady, setRemoteAudioReady] = useState(false);
  const explanationCards = lesson.explanationStep.cards;
  const [revealedCardCount, setRevealedCardCount] = useState<number>(1);

  const [scanning, setScanning] = useState(false);
  const [completingFallback, setCompletingFallback] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanErrorCode, setScanErrorCode] = useState<string>("#108");
  const [showTechReasonModal, setShowTechReasonModal] = useState(false);
  const [allowManualComplete, setAllowManualComplete] = useState(false);
  const [invalidAttemptMsg, setInvalidAttemptMsg] = useState<string | null>(null);
  const [limitReachedMsg, setLimitReachedMsg] = useState<string | null>(
    dailyScansUsed >= 2 && !existingProgress
      ? "Daily scan limit reached (2/2 lessons today). Come back tomorrow to scan more drawings!"
      : null
  );
  const [scanResult, setScanResult] = useState<{
    score: number;
    feedbackTitle: string;
    feedbackMessage: string;
    xpAdded: number;
  } | null>(
    existingProgress
      ? {
          score: existingProgress.score,
          feedbackTitle: existingProgress.feedback_title,
          feedbackMessage: existingProgress.feedback_message,
          xpAdded: 0,
        }
      : null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgAudioElRef = useRef<HTMLAudioElement | null>(null);
  const cueCtxRef = useRef<AudioContext | null>(null);
  const fallbackCtxRef = useRef<AudioContext | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const fallbackNextBarRef = useRef<number>(0);
  const scheduleFallbackRef = useRef<(() => void) | null>(null);
  const remoteReadyRef = useRef(remoteAudioReady);
  const mutedRef = useRef(muted);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    remoteReadyRef.current = remoteAudioReady;
  }, [remoteAudioReady]);

  useEffect(() => {
    setRevealedCardCount(explanationCards.length > 0 ? 1 : 0);
  }, [lesson.id, explanationCards.length]);

  const scheduleFallbackBar = useCallback((ctx: AudioContext, startTime: number) => {
    if (mutedRef.current || remoteReadyRef.current) return;

    SWEET_FALLBACK_LOOP.forEach((b) => {
      if (mutedRef.current || remoteReadyRef.current || (ctx.state as string) === "closed") return;
      const t0 = startTime + b.step * SWEET_STEP_SEC;

      if (b.note) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(b.note, t0);

        const dur = b.dur || 0.2;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.012, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }

      if (b.pad) {
        const padOsc = ctx.createOscillator();
        const padGain = ctx.createGain();
        padOsc.type = "sine";
        padOsc.frequency.setValueAtTime(b.pad, t0);

        padGain.gain.setValueAtTime(0.0001, t0);
        padGain.gain.linearRampToValueAtTime(0.009, t0 + 0.04);
        padGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);

        padOsc.connect(padGain);
        padGain.connect(ctx.destination);
        padOsc.start(t0);
        padOsc.stop(t0 + 0.44);
      }
    });
  }, []);

  const ensureFallbackRunning = useCallback(() => {
    if (mutedRef.current || remoteReadyRef.current || typeof window === "undefined") return;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!fallbackCtxRef.current || (fallbackCtxRef.current.state as string) === "closed") {
        fallbackCtxRef.current = new AudioCtx();
      }
      const ctx = fallbackCtxRef.current;

      const pump = () => {
        if (fallbackTimerRef.current !== null) {
          clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        if (mutedRef.current || remoteReadyRef.current || (ctx.state as string) === "closed") return;

        if (fallbackNextBarRef.current < ctx.currentTime) {
          fallbackNextBarRef.current = ctx.currentTime + 0.05;
        }
        while (fallbackNextBarRef.current < ctx.currentTime + 0.6) {
          const at = fallbackNextBarRef.current;
          scheduleFallbackBar(ctx, at);
          fallbackNextBarRef.current = at + SWEET_BAR_SEC;
        }
        fallbackTimerRef.current = window.setTimeout(pump, 200);
      };

      scheduleFallbackRef.current = pump;

      const startNow = async () => {
        if (mutedRef.current || remoteReadyRef.current || (ctx.state as string) === "closed") return;
        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }
        if (mutedRef.current || remoteReadyRef.current || (ctx.state as string) === "closed") return;

        if (fallbackTimerRef.current === null) {
          const t0 = ctx.currentTime + 0.06;
          scheduleFallbackBar(ctx, t0);
          fallbackNextBarRef.current = t0 + SWEET_BAR_SEC;
          pump();
        }
      };

      void startNow();
    } catch {}
  }, [scheduleFallbackBar]);

  const stopFallbackLoop = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    fallbackNextBarRef.current = 0;
    const ctx = fallbackCtxRef.current;
    if (ctx && (ctx.state as string) !== "closed" && ctx.state === "running") {
      ctx.suspend().catch(() => {});
    }
  }, []);

  const tryPlayRemoteAudio = useCallback(() => {
    const el = bgAudioElRef.current;
    if (!el || mutedRef.current) return;
    el.muted = false;
    el.volume = 0.35;
    void el
      .play()
      .then(() => {
        setRemoteAudioReady(true);
        stopFallbackLoop();
      })
      .catch(() => {
        ensureFallbackRunning();
      });
  }, [ensureFallbackRunning, stopFallbackLoop]);

  useEffect(() => {
    setRemoteAudioReady(false);
    const el = bgAudioElRef.current;
    if (!el) return;

    el.load();
    if (!mutedRef.current) {
      tryPlayRemoteAudio();
    }

    const onGesture = () => {
      if (!mutedRef.current) {
        tryPlayRemoteAudio();
      }
    };

    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("keydown", onGesture, { once: true });

    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      el.pause();
    };
  }, [bgMusicUrl, tryPlayRemoteAudio]);

  useEffect(() => {
    const el = bgAudioElRef.current;
    if (muted) {
      el?.pause();
      stopFallbackLoop();
    } else {
      tryPlayRemoteAudio();
    }
  }, [muted, stopFallbackLoop, tryPlayRemoteAudio]);

  useEffect(() => {
    return () => {
      stopFallbackLoop();
      const fCtx = fallbackCtxRef.current;
      fallbackCtxRef.current = null;
      if (fCtx && (fCtx.state as string) !== "closed") {
        fCtx.close().catch(() => {});
      }
      const cCtx = cueCtxRef.current;
      cueCtxRef.current = null;
      if (cCtx && (cCtx.state as string) !== "closed") {
        cCtx.close().catch(() => {});
      }
    };
  }, [stopFallbackLoop]);

  const playCueNotes = useCallback(
    (notes: Array<{ freq: number; delay: number; dur: number; peak?: number }>) => {
      if (!mutedRef.current) {
        tryPlayRemoteAudio();
      }
      if (mutedRef.current || typeof window === "undefined") return;

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        if (!cueCtxRef.current || (cueCtxRef.current.state as string) === "closed") {
          cueCtxRef.current = new AudioCtx();
        }
        const ctx = cueCtxRef.current;
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {});
        }

        const now = ctx.currentTime + 0.02;
        notes.forEach((n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(n.freq, now + n.delay);

          const peak = n.peak ?? 0.04;
          gain.gain.setValueAtTime(0.0001, now + n.delay);
          gain.gain.linearRampToValueAtTime(peak, now + n.delay + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.delay);
          osc.stop(now + n.delay + n.dur + 0.02);
        });
      } catch {}
    },
    [tryPlayRemoteAudio]
  );

  const playUiTap = useCallback(() => {
    playCueNotes([{ freq: 587.33, delay: 0, dur: 0.08, peak: 0.025 }]);
  }, [playCueNotes]);

  const playCorrectSound = useCallback(() => {
    playCueNotes([
      { freq: 523.25, delay: 0, dur: 0.14, peak: 0.045 },
      { freq: 659.25, delay: 0.1, dur: 0.14, peak: 0.045 },
      { freq: 783.99, delay: 0.2, dur: 0.24, peak: 0.05 },
    ]);
  }, [playCueNotes]);

  const playWrongSound = useCallback(() => {
    playCueNotes([
      { freq: 311.13, delay: 0, dur: 0.16, peak: 0.04 },
      { freq: 246.94, delay: 0.13, dur: 0.22, peak: 0.04 },
    ]);
  }, [playCueNotes]);

  const lessonNum = Number(lesson.lessonNumber);
  const usesOverviewHeading = lessonNum === 1 || lessonNum === 3;
  const stage1Heading = usesOverviewHeading ? "Overview" : lesson.visualLearning.heading;

  const visibleExplanationCards = explanationCards.slice(0, revealedCardCount);
  const allExplanationCardsRevealed = revealedCardCount >= explanationCards.length;

  const handleRevealNextCard = () => {
    playUiTap();
    setRevealedCardCount((prev) => Math.min(explanationCards.length, prev + 1));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || existingProgress) return;

    playUiTap();
    setScanError(null);
    setInvalidAttemptMsg(null);
    setAllowManualComplete(false);
    setScanning(true);

    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      setPreviewImg(compressedDataUrl);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setScanErrorCode("#109");
        setScanError("Try scanning again later.");
        playWrongSound();
        return;
      }

      const res = await fetch("/api/learning-scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          lessonId: lesson.id,
          image: compressedDataUrl,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429 || data?.limitReached) {
        if (data?.limitReached) {
          setLimitReachedMsg(
            data?.message ||
              "Daily scan limit reached (2/2 lessons today). Come back tomorrow to scan more drawings!"
          );
        } else {
          setScanErrorCode(String(data?.errorCode || "#100"));
          setScanError("Try scanning again later.");
        }
        playWrongSound();
        return;
      }

      if (!res.ok) {
        setScanErrorCode(String(data?.errorCode || "#108"));
        setScanError("Try scanning again later.");
        setAllowManualComplete(Boolean(data?.allowManualComplete));
        playWrongSound();
        return;
      }

      if (!data.valid) {
        setInvalidAttemptMsg(
          data.message ||
            "We couldn't read a clear drawing. Please draw neatly on white paper and try again."
        );
        playWrongSound();
        return;
      }

      const nextResult = {
        score: Number(data.score) || 7,
        feedbackTitle: String(data.feedbackTitle || "Great Job!"),
        feedbackMessage: String(data.feedbackMessage || ""),
        xpAdded: Number(data.xpAdded) || 0,
      };
      setScanResult(nextResult);
      playCorrectSound();

      onLessonCompleted(
        {
          lesson_id: lesson.id,
          level: lesson.level,
          score: nextResult.score,
          feedback_title: nextResult.feedbackTitle,
          feedback_message: nextResult.feedbackMessage,
          xp_awarded: nextResult.xpAdded,
          completed_at: new Date().toISOString(),
        },
        data.totalXp ?? null
      );
    } catch {
      setScanErrorCode("#108");
      setScanError("Try scanning again later.");
      playWrongSound();
    } finally {
      setScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCompleteAfterTimeout = async () => {
    if (!allowManualComplete || completingFallback || existingProgress) return;

    playUiTap();
    setCompletingFallback(true);
    setScanError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setScanErrorCode("#109");
        setScanError("Try scanning again later.");
        playWrongSound();
        return;
      }

      const res = await fetch("/api/learning-scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          lessonId: lesson.id,
          completeAfterTimeout: true,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.valid) {
        setScanErrorCode(String(data?.errorCode || "#108"));
        setScanError("Try scanning again later.");
        playWrongSound();
        return;
      }

      const nextResult = {
        score: Number(data.score) || 6,
        feedbackTitle: String(data.feedbackTitle || "Lesson Completed!"),
        feedbackMessage: String(data.feedbackMessage || ""),
        xpAdded: Number(data.xpAdded) || 0,
      };
      setScanResult(nextResult);
      setAllowManualComplete(false);
      playCorrectSound();

      onLessonCompleted(
        {
          lesson_id: lesson.id,
          level: lesson.level,
          score: nextResult.score,
          feedback_title: nextResult.feedbackTitle,
          feedback_message: nextResult.feedbackMessage,
          xp_awarded: nextResult.xpAdded,
          completed_at: new Date().toISOString(),
        },
        data.totalXp ?? null
      );
    } catch {
      setScanErrorCode("#108");
      setScanError("Try scanning again later.");
      playWrongSound();
    } finally {
      setCompletingFallback(false);
    }
  };

  const presetStyle = scanResult
    ? getPresetForScore(scanResult.score, lesson.level)
    : null;

  const techReasonText =
    SAFE_TECH_REASONS[scanErrorCode] ||
    "A temporary connection or service interruption occurred. Please try scanning again later.";

  return (
    <div className="bg-white/95 backdrop-blur-xs rounded-[2.2rem] border-2 border-blue-100 shadow-lg p-4 sm:p-6 space-y-5">
      <audio
        ref={bgAudioElRef}
        src={bgMusicUrl}
        loop
        preload="auto"
        onCanPlay={() => {
          if (!mutedRef.current) {
            tryPlayRemoteAudio();
          }
        }}
        onError={() => {
          setRemoteAudioReady(false);
          if (!mutedRef.current) {
            ensureFallbackRunning();
          }
        }}
      />

      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              playUiTap();
              onClose();
            }}
            aria-label="Back to learning path"
            className="w-11 h-11 rounded-2xl bg-[#2563EB] hover:bg-blue-700 active:scale-95 text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer transition-all"
          >
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </button>

          <span className="h-9 w-[1.5px] bg-blue-200/80 shrink-0" />

          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#3B82F6] truncate">
              LESSON {lesson.lessonNumber} • {lesson.level}
            </p>
            <h2 className="text-lg sm:text-2xl font-black text-[#0F172A] leading-tight truncate">
              {lesson.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex flex-col items-center gap-1.5">
            <span className="px-3.5 py-0.5 rounded-full bg-[#EFF6FF] border border-blue-200/80 text-xs font-black text-[#1E3A8A] leading-tight">
              {stage} / 5
            </span>
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((stepNum, index) => (
                <React.Fragment key={stepNum}>
                  <span
                    className={`w-2 h-2 rounded-full transition-colors ${
                      stepNum <= stage ? "bg-[#2563EB]" : "bg-slate-200"
                    }`}
                  />
                  {index < 4 && (
                    <span
                      className={`w-2 h-[1.5px] ${
                        stepNum < stage ? "bg-[#2563EB]/60" : "bg-slate-200"
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <span className="h-9 w-[1.5px] bg-blue-200/80 shrink-0" />

          <div className="relative">
            {!muted && (
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -top-2 -right-1.5 flex items-start gap-[2px]"
              >
                <span className="w-[2.5px] h-2.5 rounded-full bg-[#2563EB] -rotate-12" />
                <span className="w-[2.5px] h-3 rounded-full bg-[#2563EB] rotate-12 -mt-0.5" />
                <span className="w-[2.5px] h-2.5 rounded-full bg-[#2563EB] rotate-[35deg] mt-0.5" />
              </span>
            )}
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? "Unmute lesson audio" : "Mute lesson audio"}
              aria-pressed={muted}
              className="w-11 h-11 rounded-full bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200/90 text-[#475569] flex items-center justify-center shadow-2xs cursor-pointer transition-all"
            >
              {muted ? (
                <VolumeX className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <Volume2 className="w-5 h-5 stroke-[2.2]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {stage === 1 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">{stage1Heading}</h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              {lesson.visualLearning.subheading}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {lesson.visualLearning.items.map((item) => (
              <div
                key={item.id}
                onClick={playUiTap}
                className={`${item.accentBg} border ${item.pillBorder} rounded-3xl p-4 flex flex-col items-center justify-between gap-3 cursor-pointer transition-transform active:scale-[0.99]`}
              >
                <LessonArtwork
                  artwork={item.artwork}
                  imageUrl={item.imageUrl}
                  alt={item.label}
                  className="w-full h-20 sm:h-24"
                />
                <span className="px-3.5 py-1 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-black text-slate-800 shadow-2xs">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-4 flex items-center gap-3.5">
            <Lightbulb className="w-7 h-7 text-amber-500 fill-amber-400 shrink-0" />
            <div>
              <h4 className="text-sm font-black text-[#1E3A8A]">Remember!</h4>
              <p className="text-xs sm:text-sm font-bold text-slate-700">
                {lesson.visualLearning.rememberNote}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                playUiTap();
                onClose();
              }}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Path</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playUiTap();
                setStage(2);
              }}
              className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {usesOverviewHeading && (
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#1E3A8A] text-[11px] font-black shrink-0">
                  Overview
                </span>
              )}
              <h3 className="text-lg font-black text-slate-900 truncate">
                {lesson.explanationStep.heading}
              </h3>
            </div>
            <span className="text-xs font-black text-[#2563EB] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full shrink-0">
              Step {revealedCardCount}/{explanationCards.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {visibleExplanationCards.map((card) => (
              <ShapeStepGuideCard key={card.number} card={card} />
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                playUiTap();
                setStage(1);
              }}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {!allExplanationCardsRevealed ? (
              <button
                type="button"
                onClick={handleRevealNextCard}
                className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>
                  Next ({revealedCardCount}/{explanationCards.length})
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playUiTap();
                  setStage(3);
                }}
                className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Take {lesson.quizStep.questions.length}-Question Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {stage === 3 && (
        <LessonQuizView
          lesson={lesson}
          onPlayTap={playUiTap}
          onPlayCorrect={playCorrectSound}
          onPlayWrong={playWrongSound}
          onBack={() => setStage(2)}
          onPassQuiz={() => setStage(4)}
        />
      )}

      {stage === 4 && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-black text-[#1E3A8A]">
              {lesson.practiceStep.heading}
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Draw like this with a pencil on white paper.
            </p>
          </div>

          <PencilPracticeSheet tasks={lesson.practiceStep.tasks} />

          <div className="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-4 space-y-2">
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>Instructions:</span>
            </h4>
            <ol className="space-y-1.5">
              {lesson.practiceStep.instructions.map((inst, idx) => (
                <li
                  key={idx}
                  className="text-xs font-bold text-slate-700 flex items-start gap-2"
                >
                  <span className="w-4 h-4 rounded-full bg-[#2563EB] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{inst}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                playUiTap();
                setStage(3);
              }}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playUiTap();
                setStage(5);
              }}
              className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Go to Scan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {stage === 5 && (
        <div className="space-y-4">
          {scanResult ? (
            <div className="bg-emerald-50/70 border-2 border-emerald-200 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-700 font-black text-base">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>{scanResult.feedbackTitle}</span>
                </div>
                <span
                  className={`px-3.5 py-1 rounded-full border text-sm font-black ${
                    presetStyle?.badgeColor ||
                    "bg-white text-emerald-700 border-emerald-200"
                  }`}
                >
                  Score: {scanResult.score}/10
                </span>
              </div>

              <p className="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
                {scanResult.feedbackMessage}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-emerald-200/70">
                <span className="text-xs font-black text-emerald-800 flex items-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  {scanResult.xpAdded > 0
                    ? `+${scanResult.xpAdded} XP Earned!`
                    : "Completed (XP already claimed)"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playUiTap();
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 cursor-pointer"
                >
                  Continue Path →
                </button>
              </div>
            </div>
          ) : limitReachedMsg ? (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h4 className="text-base font-black text-amber-950">
                Daily Scan Limit Reached
              </h4>
              <p className="text-xs sm:text-sm font-bold text-amber-800">
                {limitReachedMsg}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {invalidAttemptMsg && (
                <div className="bg-rose-50 border-2 border-rose-200 rounded-3xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-rose-700 font-black text-sm">
                    <XCircle className="w-5 h-5" />
                    <span>Scan Failed — Try Again</span>
                  </div>
                  <p className="text-xs font-bold text-rose-900">
                    {invalidAttemptMsg}
                  </p>
                </div>
              )}

              {scanError && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-black text-rose-700">{scanError}</p>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-black text-rose-600">
                        {scanErrorCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playUiTap();
                          setShowTechReasonModal(true);
                        }}
                        aria-label="View technical error reason"
                        className="w-5 h-5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-300 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Info className="w-3 h-3 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>

                  {allowManualComplete && (
                    <div className="pt-1">
                      <button
                        type="button"
                        disabled={completingFallback}
                        onClick={handleCompleteAfterTimeout}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-black text-xs cursor-pointer"
                      >
                        {completingFallback ? "Completing..." : "Complete Lesson"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {previewImg && (
                <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden border-2 border-slate-200">
                  <img
                    src={previewImg}
                    alt="Uploaded practice"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="bg-indigo-50/80 border border-indigo-200 rounded-3xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black text-slate-900">
                      Scan Your Drawing
                    </h4>
                    <p className="text-xs font-bold text-slate-600">
                      {scanning ? (
                        <span className="inline-flex items-center text-[#2563EB] font-black">
                          <span>Scanning</span>
                          <AnimatedDots />
                        </span>
                      ) : (
                        "Make sure your paper is clear and well-lit."
                      )}
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={scanning}
                  onClick={() => {
                    playUiTap();
                    fileInputRef.current?.click();
                  }}
                  className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 disabled:bg-blue-500 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  {scanning ? (
                    <span className="inline-flex items-center">
                      <span>Scanning</span>
                      <AnimatedDots />
                    </span>
                  ) : (
                    <span>Scan Drawing &gt;</span>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                playUiTap();
                setStage(4);
              }}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-700">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Complete to earn +{lesson.xpReward} XP!</span>
            </div>
          </div>
        </div>
      )}

      {showTechReasonModal && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => {
            playUiTap();
            setShowTechReasonModal(false);
          }}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">
                Technical Error Reason
              </h3>
              <button
                type="button"
                onClick={() => {
                  playUiTap();
                  setShowTechReasonModal(false);
                }}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                Error {scanErrorCode}
              </p>
              <p className="text-xs font-bold text-slate-700 leading-relaxed">
                {techReasonText}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playUiTap();
                setShowTechReasonModal(false);
              }}
              className="w-full py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs rounded-2xl cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
