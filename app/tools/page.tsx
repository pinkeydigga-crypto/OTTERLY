"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { useOfflineGuard } from "@/hooks/useOfflineGuard";
import LoadingScreen from "@/components/LoadingScreen";
import FloatingChatBubble from "@/components/FloatingChatBubble";
import {
  Home,
  Swords,
  Trophy,
  User,
  Settings,
  PanelLeft,
  ChevronRight,
  X,
} from "lucide-react";

const HOME_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/dahbord.png";

const CHALLENGES_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/challanges.png";

const LEADERBOARD_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/leaderboard.png";

const TOOLS_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/toolsnav.png";

const SIDEBAR_ITEMS = [
  { name: "Home", path: "/dashboard", icon: Home },
  { name: "Challenges", path: "/challenges", icon: Swords },
  { name: "Leaderboard", path: "/leaderboard", icon: Trophy },
  { name: "Profile", path: "/profile", icon: User },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function ToolsPage() {
  const router = useRouter();
  const isOffline = useOfflineGuard();

  const logoUrl =
    "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";

  const [loading, setLoading] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const triggerHaptic = () => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(15);
      } catch {}
    }
  };

  const verifySession = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const user = session?.user || (await supabase.auth.getUser()).data.user;

      if (!user && !isOffline && typeof window !== "undefined" && navigator.onLine) {
        router.replace("/login");
      }
    } catch (err) {
      console.error("Tools session check error:", err);
    } finally {
      setLoading(false);
    }
  }, [router, isOffline]);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  if (loading) {
    return <LoadingScreen />;
  }

  const mobileGamifiedNav = [
    {
      path: "/dashboard",
      label: "Home",
      iconUrl: HOME_NAV_ICON_URL,
      sizeClass: "w-[30px] h-[30px]",
    },
    {
      path: "/challenges",
      label: "Challenges",
      iconUrl: CHALLENGES_NAV_ICON_URL,
      sizeClass: "w-[30px] h-[30px]",
    },
    {
      path: "/leaderboard",
      label: "Leaderboard",
      iconUrl: LEADERBOARD_NAV_ICON_URL,
      sizeClass: "w-[30px] h-[30px]",
    },
    {
      path: "/tools",
      label: "Tools",
      iconUrl: TOOLS_NAV_ICON_URL,
      sizeClass: "w-[30px] h-[30px]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6FAFF] flex flex-col md:flex-row tracking-tight pb-24 md:pb-0 font-sans overflow-x-hidden relative">
      <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              triggerHaptic();
              setIsMobileSidebarOpen(true);
            }}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-all border border-slate-200"
            aria-label="Open sidebar"
          >
            <PanelLeft className="w-5 h-5" />
          </button>

          <Image
            src={logoUrl}
            alt="Otterleo Logo"
            width={120}
            height={48}
            className="h-10 w-auto object-contain"
            priority
          />
        </div>
      </header>

      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => {
              triggerHaptic();
              setIsMobileSidebarOpen(false);
            }}
          />
          <aside className="relative w-72 bg-white h-full p-6 flex flex-col justify-start shadow-2xl z-10 overflow-hidden select-none">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Image
                  src={logoUrl}
                  alt="Otterleo Logo"
                  width={120}
                  height={48}
                  className="h-10 w-auto object-contain"
                />
                <button
                  onClick={() => {
                    triggerHaptic();
                    setIsMobileSidebarOpen(false);
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-all border border-slate-200"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-2.5">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.path}
                      onClick={() => {
                        triggerHaptic();
                        setIsMobileSidebarOpen(false);
                      }}
                      className="flex items-center gap-3.5 px-5 py-4 rounded-2xl font-black text-base transition-all text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Icon className="w-6 h-6 shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      )}

      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-start p-6 shrink-0 h-screen fixed top-0 left-0 overflow-hidden select-none z-30">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <Image
              src={logoUrl}
              alt="Otterleo Logo"
              width={160}
              height={64}
              className="h-14 sm:h-16 w-auto object-contain"
              priority
            />
          </div>
          <nav className="space-y-2.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={triggerHaptic}
                  className="flex items-center gap-3.5 px-5 py-4 rounded-2xl font-black text-base transition-all text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <Icon className="w-6 h-6 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="flex-1 md:pl-64 p-4 sm:p-8 max-w-5xl mx-auto space-y-6 overflow-y-auto w-full pb-16">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight">Settings and Profile</h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-500">Manage your profile and account settings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-[#F0F6FF] border-2 border-blue-200/80 text-slate-900 p-6 sm:p-8 rounded-[2.5rem] shadow-md relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4 z-10">
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center border border-blue-200 text-blue-600">
                <User className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">Profile</h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                  View your personal achievements, level progress, saved artworks, and streak details.
                </p>
              </div>
            </div>

            <div className="pt-6 z-10">
              <Link
                href="/profile"
                onClick={triggerHaptic}
                className="inline-flex items-center gap-1.5 bg-[#2563EB] text-white px-5 py-3 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider border-b-4 border-blue-800 hover:bg-blue-700 active:border-b-0 active:translate-y-1 transition-all shadow-md"
              >
                View Profile <ChevronRight className="w-4 h-4 stroke-[3]" />
              </Link>
            </div>
          </div>

          <div className="bg-[#F0F6FF] border-2 border-blue-200/80 text-slate-900 p-6 sm:p-8 rounded-[2.5rem] shadow-md relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4 z-10">
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center border border-blue-200 text-blue-600">
                <Settings className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">Settings</h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                  Manage your account preferences, notification sounds, and security configurations.
                </p>
              </div>
            </div>

            <div className="pt-6 z-10">
              <Link
                href="/settings"
                onClick={triggerHaptic}
                className="inline-flex items-center gap-1.5 bg-[#2563EB] text-white px-5 py-3 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider border-b-4 border-blue-800 hover:bg-blue-700 active:border-b-0 active:translate-y-1 transition-all shadow-md"
              >
                Open Settings <ChevronRight className="w-4 h-4 stroke-[3]" />
              </Link>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-500 pt-2">
          Contact:{" "}
          <a
            href="mailto:otterleosupport@gmail.com"
            className="text-[#2563EB] hover:underline font-bold"
          >
            otterleosupport@gmail.com
          </a>{" "}
          |{" "}
          <a
            href="mailto:harjasdigga007@gmail.com"
            className="text-[#2563EB] hover:underline font-bold"
          >
            harjasdigga007@gmail.com
          </a>
        </p>
      </main>

      <FloatingChatBubble />

      {!isMobileSidebarOpen && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-auto sm:w-[410px] sm:mx-auto z-[399] transition-all duration-300 translate-y-0 opacity-100 pointer-events-none lg:hidden">
          <div className="w-full rounded-full border transition-colors duration-300 pointer-events-auto backdrop-blur-2xl shadow-2xl overflow-hidden bg-[#F0F6FF]/95 border-blue-100/80 shadow-[0_8px_32px_rgba(0,0,0,0.1)]">
            <nav className="w-full max-w-md mx-auto h-[56px] grid grid-cols-4 items-stretch justify-items-center relative px-3">
              {mobileGamifiedNav.map((item) => {
                const isActive = item.path === "/tools";

                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    onClick={triggerHaptic}
                    aria-label={item.label}
                    className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
                  >
                    <div
                      className={`relative flex flex-col items-center justify-center rounded-full transition-all duration-200 ${
                        isActive
                          ? "bg-sky-100/70 border border-[#03A9F4]/70 shadow-xs w-[52px] h-[38px]"
                          : "w-[40px] h-[40px]"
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