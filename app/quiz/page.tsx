"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  HelpCircle,
  Heart,
  Check,
  X,
  Home,
  LayoutGrid,
  Pencil,
  Compass,
  Palette,
  PenTool,
  Contrast,
  Sparkles,
  CheckCircle2,
  Lock,
  LayoutDashboard,
  Swords,
  Scan,
  Trophy,
  User,
  Settings,
  Grid,
  PanelLeft,
  Layers,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import FloatingChatBubble from "@/components/FloatingChatBubble";
import {
  getDailyRefreshedQuestions,
  getISTDateString,
  QuizCategory,
  QuizQuestion,
  SkillLevel,
} from "@/data/artQuizBank";

const OTTO_THINKING_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/download.png";

const QUIZ_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/otterleo_quiz_icon.png";

const LOGO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";

function randomizeQuizQuestions(list: QuizQuestion[]): QuizQuestion[] {
  return list.map((q, qIdx) => {
    const indexedOptions = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.correctIndex,
    }));

    // Deterministic-ish mix that avoids clustering at index 0
    for (let i = indexedOptions.length - 1; i > 0; i--) {
      const randVal = Math.abs(
        Math.sin((qIdx + 1) * 9301 + (i + 1) * 49297 + Math.random() * 1000)
      );
      const j = Math.floor(randVal * (i + 1)) % (i + 1);
      [indexedOptions[i], indexedOptions[j]] = [indexedOptions[j], indexedOptions[i]];
    }

    const nextCorrectIndex = Math.max(
      0,
      indexedOptions.findIndex((item) => item.isCorrect)
    );

    return {
      ...q,
      options: indexedOptions.map((item) => item.text),
      correctIndex: nextCorrectIndex,
    };
  });
}

function TypewriterQuestion({ text }: { text: string }) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    setShown("");
    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      setShown(text.slice(0, idx));
      if (idx >= text.length) {
        clearInterval(timer);
      }
    }, 24);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <h2 className="text-xl sm:text-2xl font-black text-[#0B1536] leading-snug">
      {shown}
      {shown.length < text.length && (
        <span className="inline-block w-0.5 h-5 bg-[#1652F0] ml-1 animate-pulse align-middle" />
      )}
    </h2>
  );
}

interface TopicCardConfig {
  id: Exclude<QuizCategory, "daily">;
  title: string;
  subtitle: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
  icon: React.ReactNode;
}

const TOPIC_QUIZZES: TopicCardConfig[] = [
  {
    id: "sketching",
    title: "Sketching Quiz",
    subtitle: "Pencil lines and easy shapes",
    accentBg: "bg-blue-100",
    accentText: "text-[#1652F0]",
    borderColor: "border-blue-200",
    icon: <Pencil className="w-6 h-6" />,
  },
  {
    id: "drawing",
    title: "Drawing Quiz",
    subtitle: "Shapes, size, and space",
    accentBg: "bg-indigo-100",
    accentText: "text-indigo-600",
    borderColor: "border-indigo-200",
    icon: <Compass className="w-6 h-6" />,
  },
  {
    id: "coloring",
    title: "Coloring Quiz",
    subtitle: "Colors, mixing, and neatness",
    accentBg: "bg-amber-100",
    accentText: "text-amber-600",
    borderColor: "border-amber-200",
    icon: <Palette className="w-6 h-6" />,
  },
  {
    id: "outline",
    title: "Outline Quiz",
    subtitle: "Clean edges and line flow",
    accentBg: "bg-emerald-100",
    accentText: "text-emerald-600",
    borderColor: "border-emerald-200",
    icon: <PenTool className="w-6 h-6" />,
  },
  {
    id: "shading",
    title: "Shading Quiz",
    subtitle: "Light, dark, and shadows",
    accentBg: "bg-purple-100",
    accentText: "text-purple-600",
    borderColor: "border-purple-200",
    icon: <Contrast className="w-6 h-6" />,
  },
];

type ViewMode = "hub" | "topics" | "playing" | "summary";

export default function ArtQuizPage() {
  const router = useRouter();
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [loading, setLoading] = useState(true);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("beginner");
  const [totalXp, setTotalXp] = useState<number>(0);
  const [dailyCompletedToday, setDailyCompletedToday] = useState<boolean>(false);
  const [completedCategoriesToday, setCompletedCategoriesToday] = useState<
    Record<string, boolean>
  >({});
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>("hub");
  const [activeCategory, setActiveCategory] = useState<QuizCategory>("daily");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerStatus, setAnswerStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [hearts, setHearts] = useState<number>(3);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [showOutOfHeartsModal, setShowOutOfHeartsModal] = useState<boolean>(false);
  const [submittingResult, setSubmittingResult] = useState<boolean>(false);
  const [awardedXp, setAwardedXp] = useState<number>(0);

  const playFeedbackSound = useCallback((type: "correct" | "wrong") => {
    if (typeof window === "undefined") return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const durationSec = 1.0;

      if (type === "correct") {
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.14);

          const startAt = now + idx * 0.14;
          const endAt = Math.min(now + durationSec, startAt + 0.45);
          gain.gain.setValueAtTime(0.001, startAt);
          gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startAt);
          osc.stop(endAt + 0.02);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(135, now + 0.55);
        osc.frequency.linearRampToValueAtTime(110, now + durationSec);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
      }

      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(type === "correct" ? [35] : [80, 50, 80]);
      }
    } catch {}
  }, []);

  const loadUserQuizState = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace("/login");
        return;
      }

      const uid = session.user.id;
      const todayStr = getISTDateString(0);
      const localLostKey = `otterleo_quiz_lost_hearts_${uid}_${todayStr}`;

      const { data: profile } = await supabase
        .from("profiles")
        .select("xp, skill_level, last_daily_quiz")
        .eq("id", uid)
        .single();

      let isDailyDone = false;
      if (profile) {
        setTotalXp(Number(profile.xp ?? 0));
        const lvl = (profile.skill_level || "beginner").toLowerCase().trim();
        if (lvl === "advanced" || lvl === "intermediate" || lvl === "beginner") {
          setSkillLevel(lvl);
        } else {
          setSkillLevel("beginner");
        }
        if (profile.last_daily_quiz === todayStr) {
          isDailyDone = true;
        }
      }

      const doneMap: Record<string, boolean> = {};
      if (typeof window !== "undefined") {
        try {
          const savedLost = JSON.parse(localStorage.getItem(localLostKey) || "[]");
          if (Array.isArray(savedLost)) {
            for (const cat of savedLost) {
              if (typeof cat === "string") {
                doneMap[cat] = true;
                if (cat === "daily") {
                  isDailyDone = true;
                }
              }
            }
          }
        } catch {}
      }

      const { data: attempts } = await supabase
        .from("quiz_attempts")
        .select("quiz_type")
        .eq("user_id", uid)
        .eq("attempt_date", todayStr);

      if (attempts && attempts.length > 0) {
        for (const row of attempts) {
          doneMap[row.quiz_type] = true;
          if (row.quiz_type === "daily") {
            isDailyDone = true;
          }
        }
      }

      setCompletedCategoriesToday(doneMap);
      setDailyCompletedToday(isDailyDone);
    } catch (err) {
      console.error("Failed to load quiz state:", err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUserQuizState();
  }, [loadUserQuizState]);

  const markQuizAttemptExhausted = useCallback(
    async (category: QuizCategory, finalScore: number) => {
      const todayStr = getISTDateString(0);
      setCompletedCategoriesToday((prev) => ({
        ...prev,
        [category]: true,
      }));
      if (category === "daily") {
        setDailyCompletedToday(true);
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const uid = session?.user?.id;
        if (uid && typeof window !== "undefined") {
          const localLostKey = `otterleo_quiz_lost_hearts_${uid}_${todayStr}`;
          const existing = JSON.parse(localStorage.getItem(localLostKey) || "[]");
          const nextArr = Array.from(new Set([...(Array.isArray(existing) ? existing : []), category]));
          localStorage.setItem(localLostKey, JSON.stringify(nextArr));
        }

        await supabase.rpc("complete_art_quiz", {
          p_quiz_type: category,
          p_correct_count: finalScore,
        });
      } catch {}
    },
    []
  );

  const startQuiz = (category: QuizCategory) => {
    if (category === "daily" && dailyCompletedToday) return;
    if (completedCategoriesToday[category]) return;

    const questionCount = category === "daily" ? 8 : 10;
    const freshQuestions = getDailyRefreshedQuestions(
      category,
      skillLevel,
      questionCount
    );
    const randomizedQuestions = randomizeQuizQuestions(freshQuestions);

    setActiveCategory(category);
    setQuestions(randomizedQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswerStatus("idle");
    setHearts(3);
    setCorrectCount(0);
    setAwardedXp(0);
    setShowOutOfHeartsModal(false);
    setViewMode("playing");
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || answerStatus !== "idle") return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    if (selectedOption === currentQ.correctIndex) {
      playFeedbackSound("correct");
      setAnswerStatus("correct");
      setCorrectCount((prev) => prev + 1);
    } else {
      playFeedbackSound("wrong");
      setAnswerStatus("wrong");
      const nextHearts = Math.max(hearts - 1, 0);
      setHearts(nextHearts);
      if (nextHearts === 0) {
        markQuizAttemptExhausted(activeCategory, correctCount);
        setTimeout(() => {
          setShowOutOfHeartsModal(true);
        }, 700);
      }
    }
  };

  const finalizeQuizCompletion = async (finalScore: number) => {
    if (submittingResult) return;
    setSubmittingResult(true);

    try {
      const { data, error } = await supabase.rpc("complete_art_quiz", {
        p_quiz_type: activeCategory,
        p_correct_count: finalScore,
      });

      if (!error && data) {
        const earned = Math.min(Number(data.xp_awarded ?? 0), 40);
        setAwardedXp(earned);
        if (typeof data.total_xp === "number") {
          setTotalXp(data.total_xp);
        } else {
          setTotalXp((prev) => prev + earned);
        }
      }

      setCompletedCategoriesToday((prev) => ({
        ...prev,
        [activeCategory]: true,
      }));
      if (activeCategory === "daily") {
        setDailyCompletedToday(true);
      }
    } catch (err) {
      console.error("Error completing quiz:", err);
    } finally {
      setSubmittingResult(false);
      setViewMode("summary");
    }
  };

  const handleContinue = () => {
    if (hearts === 0) {
      setShowOutOfHeartsModal(true);
      return;
    }

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setAnswerStatus("idle");
    } else {
      finalizeQuizCompletion(correctCount);
    }
  };

  const hideNavigation = viewMode === "playing";

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Tools", path: "/tools", icon: Sparkles },
    { name: "Practice", path: "/practice", icon: Palette },
    { name: "Grid Maker", path: "/grid-maker", icon: Grid },
    { name: "Challenges", path: "/challenges", icon: Swords },
    { name: "Quiz", path: "/quiz", active: true, icon: HelpCircle },
    { name: "Scan", path: "/scan", icon: Scan },
    { name: "Leaderboard", path: "/leaderboard", icon: Trophy },
    { name: "Learning Path", path: "/learning-path", icon: Compass },
    { name: "Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const mobileGamifiedNav = [
    {
      path: "/dashboard",
      label: "Home",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/HOME.png",
      sizeClass: "w-[26px] h-[26px]",
    },
    {
      path: "/challenges",
      label: "Challenges",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/SWORD.png",
      sizeClass: "w-[26px] h-[26px]",
    },
    {
      path: "/quiz",
      label: "Quiz",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/otterleo_quiz_icon.png",
      sizeClass: "w-[46px] h-[46px] scale-110",
    },
    {
      path: "/scan",
      label: "Scan",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/EYES%20NAV.png",
      sizeClass: "w-[30px] h-[30px]",
    },
    {
      path: "/leaderboard",
      label: "Leaderboard",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/Glossy%20Golden%20Crown%20Icon%20(2)%20(1).png",
      sizeClass: "w-[30px] h-[30px]",
    },
    {
      path: "/tools",
      label: "Tools",
      iconUrl: "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/settingnav.png",
      sizeClass: "w-[26px] h-[26px]",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-dvh w-full bg-[#F4F8FF] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#1652F0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`min-h-dvh w-full bg-[#F4F8FF] flex flex-col md:flex-row text-[#0F172A] ${
        hideNavigation ? "pb-0" : "pb-24 md:pb-0"
      } relative overflow-x-hidden`}
    >
      {!hideNavigation && (
        <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-all border border-slate-200"
              aria-label="Open sidebar"
            >
              <PanelLeft className="w-5 h-5" />
            </button>
            <Image
              src={LOGO_URL}
              alt="Otterleo Logo"
              width={120}
              height={48}
              className="h-10 w-auto object-contain"
              priority
            />
          </div>
        </header>
      )}

      {!hideNavigation && isMobileSidebarOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative w-72 bg-white h-full p-6 flex flex-col justify-between shadow-2xl z-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Image
                  src={LOGO_URL}
                  alt="Otterleo Logo"
                  width={120}
                  height={48}
                  className="h-10 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-all border border-slate-200"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.path}
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-sm transition-all ${
                        item.active
                          ? "bg-[#2563EB] text-white border-b-4 border-blue-800"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      )}

      {!hideNavigation && (
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between p-6 shrink-0 h-screen sticky top-0">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <Image
                src={LOGO_URL}
                alt="Otterleo Logo"
                width={160}
                height={64}
                className="h-14 w-auto object-contain"
                priority
              />
            </div>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-sm transition-all ${
                      item.active
                        ? "bg-[#2563EB] text-white border-b-4 border-blue-800"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>
      )}

      <div className="flex-1 min-w-0">
        {viewMode === "hub" && (
          <div
            style={{
              background:
                "linear-gradient(180deg, #E8F1FF 0%, #F4F8FF 45%, #FFFFFF 100%)",
            }}
            className="min-h-dvh w-full text-[#0F172A] flex flex-col justify-between px-4 py-5 sm:px-6 max-w-xl mx-auto select-none"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-10 h-10 rounded-2xl bg-white border border-blue-100 shadow-sm flex items-center justify-center text-[#0F172A] hover:bg-blue-50 active:scale-95 transition"
                  aria-label="Back to dashboard"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white border border-blue-100 text-xs font-extrabold uppercase tracking-wide text-[#1652F0]">
                    {skillLevel}
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-black text-amber-700">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span>{totalXp} XP</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 pb-5">
                <div className="w-28 sm:w-32 shrink-0">
                  <img
                    src={OTTO_THINKING_URL}
                    alt="Otto Mascot"
                    className="w-full h-auto object-contain drop-shadow-sm"
                  />
                </div>

                <div className="space-y-1 text-right flex-1">
                  <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#0B1536]">
                    Art Quiz
                  </h1>
                  <p className="text-sm sm:text-base font-bold text-slate-600">
                    Learn, play and earn XP
                  </p>
                </div>
              </div>

              {!dailyCompletedToday ? (
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#2563EB] to-[#1652F0] p-6 text-white shadow-[0_14px_30px_rgba(22,82,240,0.28)] border border-blue-400/40 mb-4">
                  <Star className="w-5 h-5 text-white/15 fill-white/15 top-5 left-5 absolute" />
                  <Star className="w-4 h-4 text-white/15 fill-white/15 top-6 right-7 absolute" />
                  <Star className="w-5 h-5 text-white/15 fill-white/15 bottom-16 left-6 absolute" />
                  <Star className="w-5 h-5 text-white/15 fill-white/15 bottom-16 right-6 absolute" />

                  <div className="flex items-center gap-4 mb-5 z-10 relative">
                    <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shrink-0">
                      <HelpCircle className="w-8 h-8 text-white stroke-[2.4]" />
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-none">
                        DAILY QUIZ
                      </h2>
                      <p className="text-blue-100 font-semibold text-sm mt-1.5">
                        A fresh challenge every day
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/20 pt-4 mb-5 flex items-center justify-center gap-2.5 z-10 relative">
                    <div className="flex items-center gap-0.5">
                      <Star className="w-4 h-4 fill-[#FFD45A] text-[#FFD45A] -rotate-12" />
                      <Star className="w-6 h-6 fill-[#FFD45A] text-[#FFD45A]" />
                      <Star className="w-4 h-4 fill-[#FFD45A] text-[#FFD45A] rotate-12" />
                    </div>
                    <span className="text-lg font-extrabold">
                      Earn <span className="text-[#FFD45A]">40 XP</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => startQuiz("daily")}
                    className="w-full py-4 rounded-full bg-white hover:bg-blue-50 text-[#0B1536] font-black text-lg tracking-wide shadow-[0_5px_0_#CBD5E1] active:translate-y-[2px] active:shadow-none transition"
                  >
                    Play Now
                  </button>
                </div>
              ) : (
                <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-4 mb-4 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-black text-emerald-950 text-sm sm:text-base">
                      Daily Quiz Done for Today!
                    </p>
                    <p className="text-xs font-bold text-emerald-700">
                      Come back tomorrow for a new daily quiz. Try topic quizzes below!
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setViewMode("topics")}
                className="w-full rounded-[1.75rem] bg-white hover:bg-blue-50/60 border-2 border-blue-100 p-4 sm:p-5 shadow-[0_8px_24px_rgba(15,23,42,0.05)] flex items-center justify-between text-left transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 p-2 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-[#1652F0]">
                    <Layers className="w-7 h-7 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-[#0B1536] tracking-tight">
                      MORE QUIZZES
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-slate-500">
                      Explore more drawing topics
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" />
              </button>
            </div>

            <p className="text-center text-xs font-bold text-slate-400 pt-6">
              Easy {skillLevel} questions refreshed daily
            </p>
          </div>
        )}

        {viewMode === "topics" && (
          <div
            style={{
              background:
                "linear-gradient(180deg, #E8F1FF 0%, #F4F8FF 45%, #FFFFFF 100%)",
            }}
            className="min-h-dvh w-full text-[#0F172A] px-4 py-5 sm:px-6 max-w-xl mx-auto select-none"
          >
            <div className="flex items-center gap-3 mb-6">
              <button
                type="button"
                onClick={() => setViewMode("hub")}
                className="w-10 h-10 rounded-2xl bg-white border border-blue-100 shadow-sm flex items-center justify-center text-[#0F172A] hover:bg-blue-50 active:scale-95 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0B1536]">
                  Topic Quizzes
                </h1>
                <p className="text-xs sm:text-sm font-bold text-slate-500">
                  10 daily questions per topic • Up to 20 XP each
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              {TOPIC_QUIZZES.map((topic) => {
                const isDoneToday = Boolean(completedCategoriesToday[topic.id]);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => !isDoneToday && startQuiz(topic.id)}
                    disabled={isDoneToday}
                    className={`w-full rounded-3xl bg-white border-2 ${
                      isDoneToday
                        ? "border-slate-200 opacity-75 cursor-not-allowed"
                        : `${topic.borderColor} hover:bg-blue-50/40 active:scale-[0.99]`
                    } p-4 sm:p-5 shadow-sm flex items-center justify-between text-left transition`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-13 h-13 p-3.5 rounded-2xl ${topic.accentBg} ${topic.accentText} flex items-center justify-center shrink-0`}
                      >
                        {topic.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-black text-[#0B1536]">
                            {topic.title}
                          </h2>
                          {isDoneToday && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                              Done today
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-500 mt-0.5">
                          {topic.subtitle}
                        </p>
                      </div>
                    </div>

                    {isDoneToday ? (
                      <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-6 h-6 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === "summary" && (
          <div className="min-h-dvh w-full bg-[#F4F8FF] flex items-center justify-center px-4 py-6 select-none">
            <div className="w-full max-w-md bg-white rounded-[2rem] p-7 border border-blue-100 shadow-[0_16px_40px_rgba(22,82,240,0.12)] text-center space-y-5">
              <img
                src={OTTO_THINKING_URL}
                alt="Otto celebrating"
                className="w-28 h-28 mx-auto object-contain"
              />

              <div className="space-y-1">
                <h2 className="text-3xl font-black text-[#0B1536]">
                  Quiz Complete!
                </h2>
                <p className="text-sm font-bold text-slate-500">
                  You got {correctCount} out of {questions.length} right
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-4 flex items-center justify-center gap-2.5">
                <Sparkles className="w-6 h-6 text-amber-500" />
                <span className="text-xl font-black text-amber-800">
                  +{awardedXp} XP Earned
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setViewMode("hub")}
                  className="w-full py-4 rounded-2xl bg-[#1652F0] hover:bg-[#1447D4] text-white font-extrabold text-base shadow-[0_4px_0_#0E37A8] active:translate-y-[2px] active:shadow-none transition"
                >
                  Back to Art Quiz
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-[#0F172A] border-2 border-slate-200 font-bold text-sm transition"
                >
                  Go to Home
                </button>
              </div>
            </div>
          </div>
        )}

        {viewMode === "playing" && (() => {
          const currentQuestion = questions[currentIndex];
          const progressPercent = ((currentIndex + 1) / questions.length) * 100;
          const optionLetters = ["A", "B", "C", "D"];

          return (
            <div className="min-h-dvh w-full bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between max-w-xl mx-auto relative select-none">
              <div className="px-4 pt-5 pb-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setViewMode("hub")}
                  className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 shrink-0"
                  aria-label="Quit quiz"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex-1 h-3.5 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1652F0] rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <span className="text-[11px] sm:text-xs font-extrabold text-slate-500 tracking-wider uppercase whitespace-nowrap">
                  QUESTION {currentIndex + 1} OF {questions.length}
                </span>

                <div className="flex items-center gap-1 shrink-0">
                  <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                  <span className="font-black text-base text-[#0B1536]">{hearts}</span>
                </div>
              </div>

              <div className="px-4 pt-2 pb-4 flex items-center gap-3.5">
                <div className="w-24 sm:w-28 shrink-0">
                  <img
                    src={OTTO_THINKING_URL}
                    alt="Otto thinking"
                    className="w-full h-auto object-contain"
                  />
                </div>

                <TypewriterQuestion
                  key={`${activeCategory}-${currentIndex}-${currentQuestion?.id}`}
                  text={currentQuestion?.question || ""}
                />
              </div>

              <div className="px-4 space-y-3 flex-1">
                {currentQuestion?.options.map((optionText, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOption = currentQuestion.correctIndex === idx;

                  let cardStyle =
                    "bg-white border-2 border-slate-200 shadow-[0_3px_0_#E2E8F0] text-[#0F172A]";
                  let badgeStyle = "bg-slate-100 text-slate-500";

                  if (answerStatus === "idle" && isSelected) {
                    cardStyle =
                      "bg-blue-50/80 border-2 border-[#1652F0] shadow-[0_3px_0_#1652F0] text-[#0B1536]";
                    badgeStyle = "bg-[#1652F0] text-white";
                  } else if (answerStatus !== "idle") {
                    if (isCorrectOption) {
                      cardStyle =
                        "bg-[#ECFDF5] border-2 border-[#10B981] shadow-[0_3px_0_#10B981] text-[#065F46]";
                      badgeStyle = "bg-[#10B981] text-white";
                    } else if (isSelected && !isCorrectOption) {
                      cardStyle =
                        "bg-[#FEF2F2] border-2 border-[#EF4444] shadow-[0_3px_0_#EF4444] text-[#991B1B]";
                      badgeStyle = "bg-[#EF4444] text-white";
                    } else {
                      cardStyle =
                        "bg-white border-2 border-slate-200/70 opacity-60 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answerStatus !== "idle"}
                      onClick={() => setSelectedOption(idx)}
                      className={`w-full rounded-2xl p-4 flex items-center justify-between gap-3 text-left transition-all active:translate-y-[1px] ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 transition-colors ${badgeStyle}`}
                        >
                          {optionLetters[idx]}
                        </span>
                        <span className="font-extrabold text-sm sm:text-base leading-snug">
                          {optionText}
                        </span>
                      </div>

                      {answerStatus !== "idle" && isCorrectOption && (
                        <span className="w-7 h-7 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </span>
                      )}
                      {answerStatus === "wrong" && isSelected && !isCorrectOption && (
                        <span className="w-7 h-7 rounded-full bg-[#EF4444] text-white flex items-center justify-center shrink-0">
                          <X className="w-4 h-4 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                {answerStatus === "idle" && (
                  <div className="p-4 bg-white border-t border-slate-200/80">
                    <button
                      type="button"
                      disabled={selectedOption === null}
                      onClick={handleCheckAnswer}
                      className={`w-full py-4 rounded-2xl font-black text-base tracking-wide uppercase transition ${
                        selectedOption !== null
                          ? "bg-[#1652F0] hover:bg-[#1447D4] text-white shadow-[0_4px_0_#0E37A8] active:translate-y-[2px] active:shadow-none"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      CHECK ANSWER
                    </button>
                  </div>
                )}

                {answerStatus === "correct" && (
                  <div className="p-5 bg-[#ECFDF5] border-t-2 border-[#A7F3D0] space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-6 h-6 stroke-[3]" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-[#065F46]">
                          Nice Job!
                        </h3>
                        <p className="text-xs sm:text-sm font-bold text-[#047857] mt-0.5">
                          {currentQuestion?.explanation}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleContinue}
                      disabled={submittingResult}
                      className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-black text-base tracking-wide uppercase shadow-[0_4px_0_#15803D] active:translate-y-[2px] active:shadow-none transition"
                    >
                      {submittingResult ? "SAVING XP..." : "CONTINUE →"}
                    </button>
                  </div>
                )}

                {answerStatus === "wrong" && (
                  <div className="p-5 bg-[#FEF2F2] border-t-2 border-[#FECACA] space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EF4444] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <X className="w-6 h-6 stroke-[3]" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-[#991B1B]">
                          Good Try!
                        </h3>
                        <p className="text-xs sm:text-sm font-extrabold text-[#7F1D1D] mt-0.5">
                          Right answer:{" "}
                          <span className="underline">
                            {currentQuestion?.options[currentQuestion.correctIndex]}
                          </span>
                        </p>
                        <p className="text-xs font-semibold text-[#991B1B]/90 mt-1">
                          {currentQuestion?.explanation}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleContinue}
                      className="w-full py-4 rounded-2xl bg-[#EF4444] hover:bg-[#DC2626] text-white font-black text-base tracking-wide uppercase shadow-[0_4px_0_#B91C1C] active:translate-y-[2px] active:shadow-none transition"
                    >
                      CONTINUE
                    </button>
                  </div>
                )}
              </div>

              {showOutOfHeartsModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="relative w-full max-w-sm rounded-[2rem] bg-[#F4F8FF] p-7 text-center shadow-2xl border border-blue-100 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setShowOutOfHeartsModal(false);
                        setViewMode("hub");
                      }}
                      className="top-4 right-4 w-9 h-9 rounded-full bg-blue-100 text-[#0B1536] flex items-center justify-center hover:bg-blue-200 transition absolute"
                      aria-label="Close modal"
                    >
                      <X className="w-5 h-5 stroke-[2.5]" />
                    </button>

                    <div className="flex items-center justify-center gap-2.5 pt-3 pb-4">
                      {[0, 1, 2].map((h) => (
                        <Heart
                          key={h}
                          className="w-12 h-12 fill-slate-300 text-slate-500 stroke-[2]"
                        />
                      ))}
                    </div>

                    <h2 className="text-4xl font-black text-[#0B1536] tracking-tight">
                      Oops!
                    </h2>
                    <p className="text-xl font-extrabold text-[#0B1536] mt-1">
                      You&apos;re out of hearts!
                    </p>
                    <p className="text-sm font-semibold text-slate-500 mt-2 mb-6">
                      This quiz is marked done for today. Come back tomorrow!
                    </p>

                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => router.push("/dashboard")}
                        className="w-full py-4 rounded-full bg-[#1652F0] hover:bg-[#1447D4] text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-[0_4px_0_#0E37A8] active:translate-y-[2px] active:shadow-none transition"
                      >
                        <Home className="w-5 h-5" />
                        <span>Go to Home</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowOutOfHeartsModal(false);
                          setViewMode("topics");
                        }}
                        className="w-full py-3.5 rounded-full bg-white hover:bg-blue-50 text-[#0B1536] border-2 border-blue-200 font-extrabold text-base flex items-center justify-center gap-2 transition"
                      >
                        <LayoutGrid className="w-5 h-5 text-[#1652F0]" />
                        <span>Try More Quizzes</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {!hideNavigation && <FloatingChatBubble />}

      {!hideNavigation && !isMobileSidebarOpen && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-auto sm:w-[410px] sm:mx-auto z-[399] transition-all duration-300 translate-y-0 opacity-100 pointer-events-none lg:hidden">
          <div className="w-full rounded-full border transition-colors duration-300 pointer-events-auto backdrop-blur-2xl shadow-2xl overflow-hidden bg-[#F0F6FF]/95 border-blue-100/80 shadow-[0_8px_32px_rgba(0,0,0,0.1)]">
            <nav className="w-full max-w-md mx-auto h-[56px] grid grid-cols-6 items-stretch justify-items-center relative px-2">
              {mobileGamifiedNav.map((item) => {
                const isActive = item.path === "/quiz";

                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    aria-label={item.label}
                    className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
                  >
                    <div
                      className={`relative flex flex-col items-center justify-center rounded-full transition-all duration-200 ${
                        isActive
                          ? "bg-sky-100/70 border border-[#03A9F4]/70 shadow-xs w-[48px] h-[36px]"
                          : "w-[38px] h-[38px]"
                      }`}
                    >
                      <div className="relative flex items-center justify-center w-full h-full">
                        <img
                          alt={item.label}
                          className={`${item.sizeClass} object-contain rounded-lg drop-shadow-sm select-none`}
                          src={item.iconUrl}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}