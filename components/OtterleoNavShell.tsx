"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import FloatingChatBubble from "@/components/FloatingChatBubble";
import {
  Home,
  Route,
  Swords,
  Trophy,
  Palette,
  User,
  Settings,
  PanelLeft,
  X,
} from "lucide-react";

export const HOME_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/dahbord.png";

export const LEARNING_PATH_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/learningpathnav.jpeg";

export const CHALLENGES_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/challanges.png";

export const LEADERBOARD_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/leaderboard.png";

export const TOOLS_NAV_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/toolsnav.png";

export const LOGO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  customIconUrl: string | null;
  customIconClass?: string;
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { name: "Home", path: "/dashboard", icon: Home, customIconUrl: null },
  {
    name: "Learning Path",
    path: "/learning-path",
    icon: Route,
    customIconUrl: LEARNING_PATH_NAV_ICON_URL,
    customIconClass: "w-7 h-7 object-contain scale-110 mix-blend-multiply rounded-md shrink-0",
  },
  { name: "Challenges", path: "/challenges", icon: Swords, customIconUrl: null },
  { name: "Leaderboard", path: "/leaderboard", icon: Trophy, customIconUrl: null },
  { name: "Tools", path: "/tools", icon: Palette, customIconUrl: null },
  { name: "Profile", path: "/profile", icon: User, customIconUrl: null },
  { name: "Settings", path: "/settings", icon: Settings, customIconUrl: null },
];

export function triggerNavHaptic() {
  if (typeof window !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(15);
    } catch {}
  }
}

interface OtterleoNavShellProps {
  activePath: string;
  children: React.ReactNode;
  outerClassName?: string;
  outerStyle?: React.CSSProperties;
  mainClassName?: string;
  hideSidebar?: boolean;
  hideMobileHeader?: boolean;
  hideBottomNav?: boolean;
  hideChatBubble?: boolean;
  bottomNavTourActive?: boolean;
}

export default function OtterleoNavShell({
  activePath,
  children,
  outerClassName,
  outerStyle,
  mainClassName,
  hideSidebar = false,
  hideMobileHeader = false,
  hideBottomNav = false,
  hideChatBubble = false,
  bottomNavTourActive = false,
}: OtterleoNavShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const mobileGamifiedNav = [
    {
      tourId: "nav-tour-home",
      path: "/dashboard",
      label: "Home",
      iconUrl: HOME_NAV_ICON_URL,
      imgClass: "w-[30px] h-[30px] object-contain rounded-lg",
    },
    {
      tourId: "nav-tour-learning-path",
      path: "/learning-path",
      label: "Learning Path",
      iconUrl: LEARNING_PATH_NAV_ICON_URL,
      imgClass: "w-[32px] h-[32px] object-contain scale-110 mix-blend-multiply rounded-md",
    },
    {
      tourId: "nav-tour-challenges",
      path: "/challenges",
      label: "Challenges",
      iconUrl: CHALLENGES_NAV_ICON_URL,
      imgClass: "w-[30px] h-[30px] object-contain rounded-lg",
    },
    {
      tourId: "nav-tour-leaderboard",
      path: "/leaderboard",
      label: "Leaderboard",
      iconUrl: LEADERBOARD_NAV_ICON_URL,
      imgClass: "w-[30px] h-[30px] object-contain rounded-lg",
    },
    {
      tourId: "nav-tour-tools",
      path: "/tools",
      label: "Tools",
      iconUrl: TOOLS_NAV_ICON_URL,
      imgClass: "w-[30px] h-[30px] object-contain rounded-lg",
    },
  ];

  const renderSidebarNav = (closeDrawerOnClick = false) => (
    <nav className="space-y-2">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activePath === item.path;

        return (
          <Link
            key={item.name}
            href={item.path}
            onClick={() => {
              triggerNavHaptic();
              if (closeDrawerOnClick) {
                setIsMobileSidebarOpen(false);
              }
            }}
            className={`flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-black text-base transition-all ${
              isActive
                ? "bg-[#2563EB] text-white border-b-4 border-blue-800 active:border-b-0 active:translate-y-1"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {item.customIconUrl ? (
              <img
                src={item.customIconUrl}
                alt={item.name}
                className={
                  item.customIconClass ??
                  "w-7 h-7 object-contain scale-110 mix-blend-multiply rounded-md shrink-0"
                }
              />
            ) : (
              <Icon className="w-6 h-6 shrink-0" />
            )}
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div
      style={outerStyle}
      className={
        outerClassName ??
        `min-h-screen bg-[#F8FAFC] flex flex-col ${
          hideSidebar ? "" : "md:flex-row"
        } tracking-tight font-sans ${
          hideBottomNav ? "" : "pb-24 md:pb-0"
        } overflow-x-hidden relative`
      }
    >
      {!hideMobileHeader && (
        <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                triggerNavHaptic();
                setIsMobileSidebarOpen(true);
              }}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-all border border-slate-200 cursor-pointer"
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

      {!hideMobileHeader && isMobileSidebarOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => {
              triggerNavHaptic();
              setIsMobileSidebarOpen(false);
            }}
          />
          <aside className="relative w-72 bg-white h-full p-6 flex flex-col justify-start shadow-2xl z-10 overflow-y-auto select-none">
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
                  onClick={() => {
                    triggerNavHaptic();
                    setIsMobileSidebarOpen(false);
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-all border border-slate-200 cursor-pointer"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarNav(true)}
            </div>
          </aside>
        </div>
      )}

      {!hideSidebar && (
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-start p-6 shrink-0 h-screen fixed top-0 left-0 overflow-y-auto select-none z-30">
          <div className="space-y-7">
            <div className="flex items-center gap-3">
              <Image
                src={LOGO_URL}
                alt="Otterleo Logo"
                width={160}
                height={64}
                className="h-14 sm:h-16 w-auto object-contain"
                priority
              />
            </div>
            {renderSidebarNav(false)}
          </div>
        </aside>
      )}

      <main
        className={
          mainClassName ??
          `flex-1 ${
            hideSidebar ? "" : "md:pl-64"
          } p-4 sm:p-6 max-w-5xl mx-auto w-full space-y-5 overflow-y-auto`
        }
      >
        {children}
      </main>

      {!hideChatBubble && <FloatingChatBubble />}

      {!hideBottomNav && (hideMobileHeader || !isMobileSidebarOpen) && (
        <div
          className={`fixed bottom-4 left-3 right-3 sm:left-auto sm:right-auto sm:w-[430px] sm:mx-auto transition-all duration-300 translate-y-0 opacity-100 pointer-events-none lg:hidden ${
            bottomNavTourActive ? "z-[10002]" : "z-[399]"
          }`}
        >
          <div className="w-full rounded-full border transition-colors duration-300 pointer-events-auto backdrop-blur-2xl shadow-2xl overflow-hidden bg-[#F0F6FF]/95 border-blue-100/80 shadow-[0_8px_32px_rgba(0,0,0,0.1)]">
            <nav
              className={`w-full max-w-md mx-auto h-[56px] grid grid-cols-5 items-stretch justify-items-center relative px-2 ${
                bottomNavTourActive ? "pointer-events-none" : ""
              }`}
            >
              {mobileGamifiedNav.map((item) => {
                const isActive = activePath === item.path;

                return (
                  <Link
                    key={item.label}
                    id={item.tourId}
                    href={item.path}
                    onClick={triggerNavHaptic}
                    aria-label={item.label}
                    className="group relative w-full h-full flex flex-col items-center justify-center focus:outline-none select-none cursor-pointer hover:scale-105 active:scale-95 transition-transform duration-150 pointer-events-auto"
                  >
                    <div
                      className={`relative flex flex-col items-center justify-center rounded-full transition-all duration-200 ${
                        isActive
                          ? "bg-sky-100/70 border border-[#03A9F4]/70 shadow-xs w-[48px] h-[38px]"
                          : "w-[38px] h-[38px]"
                      }`}
                    >
                      <div className="relative flex items-center justify-center w-full h-full overflow-hidden rounded-full">
                        <img
                          alt={item.label}
                          className={item.imgClass}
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