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
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/bglearningpath.png";

const OTTO_MASCOT_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/OTTO_LANDING_PAGE__1_-removebg-preview.png";

const ZIGZAG_OFFSETS = [
  "translate-x-0",
  "-translate-x-10 sm:-translate-x-14",
  "translate-x-10 sm:translate-x-14",
  "-translate-x-6 sm:-translate-x-10",
  "translate-x-6 sm:translate-x-10",
];

function getTodayLocalDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function NodeGlyph({ icon }: { icon: NodeIconType }) {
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

  const lessons = getLessonsByLevel(selectedLevel);

  const currentLesson =
    activeLesson ||
    lessons.find((l, i) => {
      const done = Boolean(progressMap[l.id]);
      const prevDone = i === 0 || Boolean(progressMap[lessons[i - 1].id]);
      return prevDone && !done;
    }) ||
    lessons[lessons.length - 1] ||
    null;

  const currentLessonLabel = currentLesson
    ? `${
        selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)
      } Lesson ${currentLesson.lessonNumber} • ${currentLesson.title}`
    : `${
        selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)
      } • No Active Lesson`;

  return (
    <OtterleoNavShell
      activePath="/learning-path"
      outerStyle={{
        backgroundImage: `url("${BG_LEARNING_PATH_URL}")`,
        backgroundSize: "100% auto",
        backgroundRepeat: "repeat-y",
        backgroundPosition: "top center",
      }}
      outerClassName="min-h-screen w-full flex flex-col md:flex-row font-sans bg-[#E6F2FF] pb-24 md:pb-0 overflow-x-hidden relative"
      mainClassName="flex-1 md:pl-64 min-h-screen w-full flex flex-col"
    >
      <div className="max-w-2xl mx-auto w-full p-4 sm:p-6 space-y-5 flex-1 flex flex-col">
        {/* Top Bar: Back + Level Tabs */}
        <div className="flex items-center justify-between gap-2 z-20">
          <Link
            href="/dashboard"
            onClick={triggerNavHaptic}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/95 border border-blue-200 text-slate-700 font-black text-xs hover:bg-white shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>

          <div className="inline-flex bg-white/95 p-1 rounded-full border border-blue-200 shadow-2xs">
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
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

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
          <div className="relative flex-1 flex flex-col items-center py-4 px-2 sm:px-4">
            {/* Current Active Lesson Card */}
            <div className="w-full max-w-md bg-[#2563EB] text-white rounded-3xl px-5 py-4 border-b-4 border-blue-800 shadow-md z-10">
              <p className="text-[11px] font-black uppercase tracking-wider text-blue-100">
                Current Lesson • {lessons.length}{" "}
                {lessons.length === 1 ? "Lesson" : "Lessons"}
              </p>
              <h1 className="text-base sm:text-xl font-black mt-0.5 leading-snug">
                {currentLessonLabel}
              </h1>
            </div>

            {/* Winding Blue Circular Nodes + Otto Mascot around 4th-5th node */}
            <div className="relative z-10 py-10 flex flex-col items-center gap-10 w-full">
              {lessons.length === 0 ? (
                <div className="bg-white/95 rounded-3xl px-6 py-5 border border-blue-200 text-center shadow-sm">
                  <p className="text-sm font-black text-slate-800">
                    New {selectedLevel} lessons coming soon!
                  </p>
                </div>
              ) : (
                lessons.map((lesson, idx) => {
                  const isCompleted = Boolean(progressMap[lesson.id]);
                  const prevLesson = idx > 0 ? lessons[idx - 1] : null;
                  const isUnlocked =
                    idx === 0 || Boolean(prevLesson && progressMap[prevLesson.id]);
                  const offsetClass = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];
                  const showOttoBesideNode =
                    idx === 3 || (lessons.length <= 4 && idx === lessons.length - 1);

                  return (
                    <div
                      key={lesson.id}
                      className="relative w-full flex items-center justify-center"
                    >
                      <div className={`flex flex-col items-center ${offsetClass}`}>
                        <div className="mb-2.5 px-4 py-1.5 rounded-2xl bg-white border-2 border-blue-200 shadow-sm text-center relative">
                          <span className="text-xs sm:text-sm font-black text-[#1E3A8A]">
                            {lesson.title}
                          </span>
                          <span className="w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-blue-200 rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
                        </div>

                        <button
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => {
                            triggerNavHaptic();
                            setActiveLesson(lesson);
                          }}
                          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all relative ${
                            isUnlocked
                              ? "bg-[#2563EB] hover:bg-blue-600 border-b-[6px] border-blue-800 active:border-b-0 active:translate-y-1 shadow-lg ring-4 ring-white/90 cursor-pointer"
                              : "bg-slate-300 border-b-[6px] border-slate-400 opacity-85 cursor-not-allowed"
                          }`}
                        >
                          {!isUnlocked ? (
                            <Lock className="w-7 h-7 text-slate-600" />
                          ) : (
                            <NodeGlyph icon={lesson.nodeIcon} />
                          )}

                          {isCompleted && (
                            <span className="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center absolute -top-1 -right-1 shadow-xs">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      </div>

                      {showOttoBesideNode && (
                        <div className="hidden sm:flex flex-col items-center justify-center absolute right-4 md:right-8 top-6 pointer-events-none select-none">
                          <img
                            src={OTTO_MASCOT_URL}
                            alt="Otto Mascot"
                            className="w-28 h-28 object-contain relative z-10"
                          />
                          <div className="w-20 h-4 -mt-2 rounded-full bg-slate-900/20 blur-[2px]" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Mobile & Fallback Otto Mascot with Round Shadow Below */}
              <div className="sm:hidden flex flex-col items-center justify-center pt-2 pointer-events-none select-none">
                <img
                  src={OTTO_MASCOT_URL}
                  alt="Otto Mascot"
                  className="w-24 h-24 object-contain relative z-10"
                />
                <div className="w-16 h-3.5 -mt-1.5 rounded-full bg-slate-900/20 blur-[2px]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </OtterleoNavShell>
  );
}