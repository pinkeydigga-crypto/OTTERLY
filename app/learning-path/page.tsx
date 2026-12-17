"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Star,
  Pencil,
  Palette,
  Sparkles,
  Lock,
  Check,
  ArrowLeft,
  BookOpen,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getLessonsByLevel } from "@/data/lessons";
import {
  LearningLesson,
  LessonLevel,
  LessonProgressRecord,
  NodeIconType,
} from "@/types/learning-path";
import LessonPlayer from "@/components/learning/LessonPlayer";
import LoadingScreen from "@/components/LoadingScreen";
import OtterleoNavShell, { triggerNavHaptic } from "@/components/OtterleoNavShell";

const BG_LEARNING_PATH_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/otterleo_lesson_background_2k_q85.webp";

const ZIGZAG_OFFSETS = [
  "translate-x-0",
  "-translate-x-8 sm:-translate-x-12",
  "translate-x-8 sm:translate-x-12",
  "-translate-x-5 sm:-translate-x-8",
  "translate-x-5 sm:translate-x-8",
];

function getTodayLocalDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function NodeGlyph({ icon }: { icon: NodeIconType | "pencil" }) {
  switch (icon) {
    case "pencil":
      return <Pencil className="w-8 h-8 text-white fill-white/20" />;
    case "palette":
      return <Palette className="w-8 h-8 text-white" />;
    case "sparkles":
      return <Sparkles className="w-8 h-8 text-white fill-white/20" />;
    default:
      return <Star className="w-8 h-8 text-white fill-white" />;
  }
}

export default function LearningPathPage() {
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState<LessonLevel>("beginner");
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgressRecord>>({});
  const [dailyScansUsed, setDailyScansUsed] = useState<number>(0);
  const [activeLesson, setActiveLesson] = useState<LearningLesson | null>(null);

  const loadProgress = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user) return;

      const { data: rows } = await supabase
        .from("learning_path_progress")
        .select(
          "lesson_id, level, score, feedback_title, feedback_message, xp_awarded, completed_at"
        )
        .eq("user_id", user.id);

      if (rows) {
        const mapped: Record<string, LessonProgressRecord> = {};
        for (const r of rows as LessonProgressRecord[]) {
          mapped[r.lesson_id] = r;
        }
        setProgressMap(mapped);
      }

      const { data: scanRow } = await supabase
        .from("learning_scan_usage")
        .select("day_date, scan_count")
        .eq("user_id", user.id)
        .maybeSingle();

      if (scanRow && scanRow.day_date === getTodayLocalDate()) {
        setDailyScansUsed(Number(scanRow.scan_count) || 0);
      } else {
        setDailyScansUsed(0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  if (loading) {
    return <LoadingScreen />;
  }

  const isLessonActive = Boolean(activeLesson);
  const lessons = getLessonsByLevel(selectedLevel);

  const foundCurrentIndex = lessons.findIndex((l, i) => {
    const done = Boolean(progressMap[l.id]);
    const prevDone =
      i === 0 ||
      i === 1 ||
      i === 2 ||
      Boolean(progressMap[lessons[i - 1].id]);
    return prevDone && !done;
  });

  const currentLessonIndex =
    foundCurrentIndex !== -1 ? foundCurrentIndex : Math.max(0, lessons.length - 1);

  const currentLesson = activeLesson || lessons[currentLessonIndex] || null;

  const levelUpper = selectedLevel.toUpperCase();
  const currentLessonSubLabel = currentLesson
    ? `${levelUpper} LESSON ${currentLesson.lessonNumber}`
    : `${levelUpper} LESSON`;
  const currentLessonTitle = currentLesson ? currentLesson.title : "No Active Lesson";

  return (
    <OtterleoNavShell
      activePath="/learning-path"
      hideSidebar={isLessonActive}
      hideMobileHeader={true}
      hideBottomNav={isLessonActive}
      hideChatBubble={isLessonActive}
      outerClassName="min-h-screen w-full flex flex-col font-sans bg-gradient-to-b from-[#63B5F6] via-[#A7D8FF] to-[#86CC65] pb-24 md:pb-0 overflow-x-hidden relative"
      mainClassName={
        isLessonActive
          ? "flex-1 min-h-screen w-full flex flex-col relative z-10 bg-transparent"
          : "flex-1 md:pl-64 min-h-screen w-full flex flex-col relative z-10 bg-transparent"
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-95"
        style={{
          backgroundImage: `url("${BG_LEARNING_PATH_URL}")`,
          backgroundSize: "100% 100%",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
        }}
      />

      <div
        className={`w-full flex-1 flex flex-col relative z-10 ${
          isLessonActive
            ? "max-w-3xl mx-auto p-3 sm:p-6 justify-center"
            : "max-w-2xl mx-auto p-4 sm:p-6 space-y-4"
        }`}
      >
        {!isLessonActive && (
          <div className="flex items-center justify-between gap-2 z-20">
            <Link
              href="/dashboard"
              onClick={triggerNavHaptic}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/95 border border-blue-200 text-slate-700 font-black text-xs hover:bg-white shadow-[0_5px_0_#BFDBFE,0_10px_16px_rgba(15,23,42,0.16)] active:translate-y-[3px] active:shadow-[0_2px_0_#BFDBFE] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Link>

            <div className="inline-flex bg-white/95 p-1 rounded-full border border-blue-200 shadow-[0_5px_0_#BFDBFE,0_10px_16px_rgba(15,23,42,0.16)]">
              {(["beginner", "intermediate", "advanced"] as LessonLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    triggerNavHaptic();
                    setActiveLesson(null);
                    setSelectedLevel(lvl);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-black capitalize transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? "bg-[#2563EB] text-white shadow-[0_2px_0_#1D4ED8]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeLesson ? (
          <LessonPlayer
            lesson={activeLesson}
            existingProgress={progressMap[activeLesson.id]}
            dailyScansUsed={dailyScansUsed}
            onClose={() => setActiveLesson(null)}
            onLessonCompleted={(record, newTotalXp) => {
              setProgressMap((prev) => ({ ...prev, [record.lesson_id]: record }));
              setDailyScansUsed((prev) => Math.min(2, prev + 1));
              if (typeof newTotalXp === "number") {
                localStorage.setItem("user_xp_cache", String(newTotalXp));
                window.dispatchEvent(new CustomEvent("xpUpdated", { detail: newTotalXp }));
              }
            }}
          />
        ) : (
          <div className="relative flex-1 flex flex-col items-center py-2 px-2 sm:px-4">
            <div className="w-full max-w-xl bg-[#2563EB] text-white rounded-2xl shadow-[0_7px_0_#1E3A8A,0_14px_22px_rgba(15,23,42,0.22)] z-10 flex items-stretch overflow-hidden">
              <div className="flex-1 px-5 py-3.5 flex flex-col justify-center min-w-0">
                <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-blue-200">
                  {currentLessonSubLabel}
                </p>
                <h1 className="text-lg sm:text-2xl font-black mt-0.5 leading-tight truncate">
                  {currentLessonTitle}
                </h1>
              </div>
              <div className="w-16 sm:w-20 border-l-2 border-[#1D4ED8]/70 flex items-center justify-center shrink-0">
                <BookOpen className="w-7 h-7 text-white stroke-[2.3]" />
              </div>
            </div>

            <div className="relative z-10 py-6 flex flex-col items-center gap-4 w-full">
              {lessons.length === 0 ? (
                <div className="bg-white/95 rounded-2xl px-6 py-5 border border-blue-200 text-center shadow-[0_6px_0_#BFDBFE,0_12px_18px_rgba(15,23,42,0.16)]">
                  <p className="text-sm font-black text-slate-800">
                    New {selectedLevel} lessons coming soon!
                  </p>
                </div>
              ) : (
                lessons.map((lesson, idx) => {
                  const isCompleted = Boolean(progressMap[lesson.id]);
                  const prevLesson = idx > 0 ? lessons[idx - 1] : null;
                  const isUnlocked =
                    idx === 0 ||
                    idx === 1 ||
                    idx === 2 ||
                    Boolean(prevLesson && progressMap[prevLesson.id]);
                  const isCurrentNode = idx === currentLessonIndex;
                  const offsetClass = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];
                  const scaleClass = isCurrentNode ? "scale-100" : "scale-[0.94]";

                  return (
                    <div
                      key={lesson.id}
                      className="relative w-full flex items-center justify-center"
                    >
                      <div
                        className={`flex flex-col items-center ${offsetClass} ${scaleClass} transition-transform`}
                      >
                        {isCurrentNode && (
                          <div className="mb-2.5 px-4 py-1.5 rounded-2xl bg-white border-2 border-blue-200 shadow-[0_4px_0_#BFDBFE,0_8px_14px_rgba(15,23,42,0.16)] text-center relative">
                            <span className="text-xs sm:text-sm font-black text-[#1E3A8A]">
                              {lesson.title}
                            </span>
                            <span className="w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-blue-200 rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => {
                            triggerNavHaptic();
                            setActiveLesson(lesson);
                          }}
                          className={`w-24 h-[74px] rounded-[50%] flex items-center justify-center transition-all relative ${
                            isUnlocked
                              ? "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-[0_8px_0_#1E3A8A,0_12px_18px_rgba(15,23,42,0.22)] active:translate-y-[6px] active:shadow-[0_2px_0_#1E3A8A,0_6px_12px_rgba(15,23,42,0.16)] cursor-pointer"
                              : "bg-[#D1D5DB] shadow-[0_8px_0_#9CA3AF,0_12px_16px_rgba(15,23,42,0.16)] opacity-90 cursor-not-allowed"
                          }`}
                        >
                          {!isUnlocked ? (
                            <Lock className="w-7 h-7 text-slate-600" />
                          ) : (
                            <NodeGlyph icon={lesson.nodeIcon} />
                          )}

                          {isCompleted && (
                            <span className="w-6 h-6 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center absolute -top-1 right-0.5 shadow-[0_3px_0_#047857]">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </OtterleoNavShell>
  );
}
