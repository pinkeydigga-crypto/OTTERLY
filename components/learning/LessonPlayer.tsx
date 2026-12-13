"use client";

import React, { useState, useRef } from "react";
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
} from "lucide-react";
import { LearningLesson, LessonProgressRecord } from "@/types/learning-path";
import { supabase } from "@/lib/supabase";
import { LessonArtwork } from "./LessonArtworks";
import LessonQuizView from "./LessonQuizView";
import { getPresetForScore } from "@/lib/lesson-score-messages";

interface LessonPlayerProps {
  lesson: LearningLesson;
  existingProgress?: LessonProgressRecord;
  dailyScansUsed: number;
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

function PencilPracticeSheet({
  tasks,
}: {
  tasks: LearningLesson["practiceStep"]["tasks"];
}) {
  const extractCount = (label: string) => {
    const match = label.match(/\b(\d+)\b/);
    return match ? Math.min(8, Math.max(1, Number(match[1]))) : 5;
  };

  const renderPencilStrokes = (label: string, artwork?: string) => {
    const count = extractCount(label);
    const key = `${label} ${artwork || ""}`.toLowerCase();

    if (key.includes("zigzag")) {
      return (
        <div className="space-y-2">
          {Array.from({ length: count }).map((_, idx) => (
            <svg
              key={idx}
              viewBox="0 0 280 22"
              className="w-full h-5 overflow-visible"
            >
              <polyline
                points="4,17 28,5 52,17 76,5 100,17 124,5 148,17 172,5 196,17 220,5 244,17 268,5 276,12"
                fill="none"
                stroke="#334155"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.88"
              />
            </svg>
          ))}
        </div>
      );
    }

    if (key.includes("wavy") || key.includes("wave")) {
      return (
        <div className="space-y-2">
          {Array.from({ length: count }).map((_, idx) => (
            <svg
              key={idx}
              viewBox="0 0 280 22"
              className="w-full h-5 overflow-visible"
            >
              <path
                d="M 4 11 Q 24 2 44 11 T 84 11 T 124 11 T 164 11 T 204 11 T 244 11 T 276 11"
                fill="none"
                stroke="#334155"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.88"
              />
            </svg>
          ))}
        </div>
      );
    }

    if (key.includes("curv") || key.includes("arc")) {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 py-1">
          {Array.from({ length: count }).map((_, idx) => (
            <svg
              key={idx}
              viewBox="0 0 90 34"
              className="w-full h-7 overflow-visible"
            >
              <path
                d="M 8 28 Q 45 4 82 28"
                fill="none"
                stroke="#334155"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.88"
              />
            </svg>
          ))}
        </div>
      );
    }

    // Default: Straight pencil lines
    return (
      <div className="space-y-2.5 py-1">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="h-[2.5px] w-full rounded-full bg-slate-700/85"
          />
        ))}
      </div>
    );
  };

  return (
    <div className="relative bg-[#FCFBF7] rounded-3xl border border-stone-300/90 shadow-inner overflow-hidden">
      {/* Subtle paper top header */}
      <div className="bg-stone-100/90 border-b border-stone-200/90 px-4 py-2.5 flex items-center justify-between">
        <span className="text-xs font-black text-slate-700 tracking-wide">
          ✏️ Pencil Practice Sheet
        </span>
        <span className="text-[11px] font-bold text-slate-500">
          Draw on white paper like this
        </span>
      </div>

      {/* Paper content with soft ruled feel */}
      <div
        className="p-4 sm:p-5 space-y-5"
        style={{
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.04) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      >
        {tasks.map((task) => {
          const count = extractCount(task.label);
          return (
            <div
              key={task.number}
              className="border-b border-dashed border-stone-200 pb-4 last:border-b-0 last:pb-0 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-black text-slate-800">
                  {task.number}. {task.label}
                </p>
                <span className="text-[11px] font-black text-slate-600 bg-white/90 border border-stone-200 px-2.5 py-0.5 rounded-full">
                  {count}× pencil
                </span>
              </div>
              {renderPencilStrokes(task.label, task.artwork)}
            </div>
          );
        })}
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

export default function LessonPlayer({
  lesson,
  existingProgress,
  dailyScansUsed,
  onClose,
  onLessonCompleted,
}: LessonPlayerProps) {
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5>(1);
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || existingProgress) return;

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
              "Daily scan limit reached (2/2 lessons today). Come back tomorrow!"
          );
        } else {
          setScanErrorCode(String(data?.errorCode || "#100"));
          setScanError("Try scanning again later.");
        }
        return;
      }

      if (!res.ok) {
        setScanErrorCode(String(data?.errorCode || "#108"));
        setScanError("Try scanning again later.");
        setAllowManualComplete(Boolean(data?.allowManualComplete));
        return;
      }

      if (!data.valid) {
        setInvalidAttemptMsg(
          data.message ||
            "We couldn't read a clear drawing. Please draw neatly on white paper and try again."
        );
        return;
      }

      const nextResult = {
        score: Number(data.score) || 7,
        feedbackTitle: String(data.feedbackTitle || "Great Job!"),
        feedbackMessage: String(data.feedbackMessage || ""),
        xpAdded: Number(data.xpAdded) || 0,
      };
      setScanResult(nextResult);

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
    } finally {
      setScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCompleteAfterTimeout = async () => {
    if (!allowManualComplete || completingFallback || existingProgress) return;

    setCompletingFallback(true);
    setScanError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        setScanErrorCode("#109");
        setScanError("Try scanning again later.");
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
    <div className="bg-white rounded-[2.2rem] border-2 border-blue-100 shadow-lg p-4 sm:p-6 space-y-5">
      {/* Top Progress Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
            <Play className="w-4 h-4 fill-white" />
          </span>
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-blue-600">
              Lesson {lesson.lessonNumber} • {lesson.level}
            </p>
            <h2 className="text-base sm:text-xl font-black text-slate-900">
              {lesson.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-black text-[#2563EB]">
            {stage}/5
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson"
            className="p-2 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* STAGE 1: VISUAL LEARNING */}
      {stage === 1 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              {lesson.visualLearning.heading}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              {lesson.visualLearning.subheading}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {lesson.visualLearning.items.map((item) => (
              <div
                key={item.id}
                className={`${item.accentBg} border ${item.pillBorder} rounded-3xl p-4 flex flex-col items-center justify-between gap-3`}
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
              onClick={onClose}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Path</span>
            </button>
            <button
              type="button"
              onClick={() => setStage(2)}
              className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: DETAILED EXPLANATION */}
      {stage === 2 && (
        <div className="space-y-4">
          <h3 className="text-lg font-black text-slate-900">
            {lesson.explanationStep.heading}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lesson.explanationStep.cards.map((card) => (
              <div
                key={card.number}
                className={`${card.cardBg} border rounded-3xl p-4 flex items-center justify-between gap-3`}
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
            ))}
          </div>

          <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-4 space-y-2">
            <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-400" />
              <span>Drawing Tips:</span>
            </h4>
            <ul className="space-y-1.5">
              {lesson.explanationStep.drawingTips.map((tip, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm font-bold text-slate-700 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStage(1)}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStage(3)}
              className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Take 4-Question Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: 4-QUESTION QUIZ */}
      {stage === 3 && (
        <LessonQuizView
          lesson={lesson}
          onBack={() => setStage(2)}
          onPassQuiz={() => setStage(4)}
        />
      )}

      {/* STAGE 4: PENCIL PAPER PRACTICE */}
      {stage === 4 && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-black text-[#1E3A8A]">
              {lesson.practiceStep.heading}
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Practice sheet dekho aur pencil se paper par bilkul aise hi draw karo.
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
              onClick={() => setStage(3)}
              className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => setStage(5)}
              className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Go to Scan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 5: AI SCAN & COMPLETION */}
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
                  onClick={onClose}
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
                        onClick={() => setShowTechReasonModal(true)}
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
                  onClick={() => fileInputRef.current?.click()}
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
              onClick={() => setStage(4)}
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

      {/* Safe Technical Error Reason Modal */}
      {showTechReasonModal && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowTechReasonModal(false)}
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
                onClick={() => setShowTechReasonModal(false)}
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
              onClick={() => setShowTechReasonModal(false)}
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