'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const LOGO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";
const PEEKING_OTTO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/ottoland.png";
const PRELOAD_GIFS = [
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/hloi%20(1).gif",
];

function EaselIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect
        x="7"
        y="5"
        width="18"
        height="13"
        rx="2.5"
        fill="#EFF6FF"
        stroke="#1652F0"
        strokeWidth="2"
      />
      <path
        d="M11 14L14.5 10.5L17 13L19.5 10L21 14"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 4V5.5M16 18V27M9.5 18L7.5 27M22.5 18L24.5 27M8.5 22.5H23.5"
        stroke="#1D4ED8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PaletteIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 6C10.82 6 5 11.37 5 18C5 24.63 10.82 30 18 30C20.21 30 22 28.43 22 26.5C22 25.63 21.66 24.85 21.12 24.25C20.61 23.68 20.35 22.92 20.52 22.18C20.74 21.22 21.58 20.5 22.57 20.5H25.5C28.54 20.5 31 18.04 31 15C31 9.48 25.18 6 18 6Z"
        fill="#FFFFFF"
        stroke="#1652F0"
        strokeWidth="2.2"
      />
      <circle cx="12.5" cy="14" r="2" fill="#EF4444" />
      <circle cx="18" cy="11.5" r="2" fill="#F59E0B" />
      <circle cx="23.5" cy="14" r="2" fill="#10B981" />
      <circle cx="12.5" cy="20" r="2" fill="#3B82F6" />
    </svg>
  );
}

function PaintbrushIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M23.5 5.5C25.2 5.5 26.5 6.8 26.5 8.5C26.5 10.7 24.2 12.6 21.4 13.5L18.5 10.6C19.4 7.8 21.3 5.5 23.5 5.5Z"
        fill="#38BDF8"
        stroke="#1D4ED8"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 10.6L21.4 13.5L10.8 24.1C9.5 25.4 7.5 25.8 5.8 26.2C6.2 24.5 6.6 22.5 7.9 21.2L18.5 10.6Z"
        fill="#FBBF24"
        stroke="#1D4ED8"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  // PRELOAD GIF ASSETS SO THEY DON'T STUTTER ON FIRST APPEARANCE
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const preloaders = PRELOAD_GIFS.map((url) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      return img;
    });

    return () => {
      preloaders.forEach((img) => {
        img.src = '';
      });
    };
  }, []);

  // BLOCK PINCH ZOOM & DOUBLE-TAP ZOOM ONLY (PULL-TO-REFRESH REMAINS ENABLED)
  useEffect(() => {
    const preventPinchZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    let lastTouchEnd = 0;
    const preventDoubleTapZoom = (e: TouchEvent) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    };

    document.addEventListener('touchmove', preventPinchZoom, { passive: false });
    document.addEventListener('touchend', preventDoubleTapZoom, { passive: false });

    return () => {
      document.removeEventListener('touchmove', preventPinchZoom);
      document.removeEventListener('touchend', preventDoubleTapZoom);
    };
  }, []);

  // AUTO REDIRECT CHECK IF LOGGED IN
  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const isLoggedInLocal =
          typeof window !== 'undefined' &&
          localStorage.getItem('isLoggedIn') === 'true';

        if (session || isLoggedInLocal) {
          router.replace('/dashboard');
          return;
        }
      } catch (err) {
        console.error("Auth check error:", err);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkUserSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          router.replace('/dashboard');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-dvh w-full overflow-x-clip bg-[#DBEAFE] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#1652F0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      style={{
        background:
          'linear-gradient(180deg, #DBEAFE 0%, #EAF2FF 45%, #F8FAFC 100%)',
      }}
      className="relative selection:bg-[#FFD45A] selection:text-[#0F172A] antialiased flex flex-col justify-between text-[#0F172A] min-h-dvh w-full max-w-full overflow-x-clip select-none"
    >
      {/* Warm preloaded GIFs in browser memory */}
      <div aria-hidden="true" className="sr-only pointer-events-none">
        {PRELOAD_GIFS.map((url) => (
          <img key={url} src={url} alt="" decoding="async" />
        ))}
      </div>

      <style>{`
        html, body {
          overflow-x: clip !important;
          max-width: 100vw !important;
        }

        @keyframes slideInWithShadow {
          0% {
            opacity: 0;
            transform: translate3d(-30px, 0, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .animate-slide-left-1 {
          animation: slideInWithShadow 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }
        .animate-slide-left-2 {
          animation: slideInWithShadow 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
          opacity: 0;
          will-change: transform, opacity;
        }
        .animate-slide-left-3 {
          animation: slideInWithShadow 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
          opacity: 0;
          will-change: transform, opacity;
        }
      `}</style>

      {/* ExplainMate-Style Accurate Drawing & Sketching Line-Art Tile Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.8]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260' fill='none'%3E%3Cg stroke='%233B82F6' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' stroke-opacity='0.22'%3E%3C!-- 1. Tilted Pencil (top-left) --%3E%3Cg transform='translate(26, 26) rotate(-32)'%3E%3Crect x='0' y='6' width='26' height='8' rx='1.5'/%3E%3Cpath d='M26 6l8 4-8 4'/%3E%3Cpath d='M6 6v8'/%3E%3C/g%3E%3C!-- 2. Artist Palette (top-center) --%3E%3Cg transform='translate(118, 22) rotate(10)'%3E%3Cpath d='M18 2C8.6 2 2 8.8 2 17.5c0 6.2 4.5 10.5 10.2 10.5 2.4 0 4.1 1.6 4.1 3.8 0 2.6 2.1 4.2 4.7 4.2 9.2 0 16-6.8 16-16C37 9.6 28.6 2 18 2z'/%3E%3Ccircle cx='12' cy='13' r='1.6'/%3E%3Ccircle cx='20' cy='10' r='1.6'/%3E%3Ccircle cx='27' cy='15' r='1.6'/%3E%3Ccircle cx='24' cy='23' r='2.3'/%3E%3C/g%3E%3C!-- 3. Drawing Compass / Divider (top-right) --%3E%3Cg transform='translate(204, 24) rotate(16)'%3E%3Ccircle cx='14' cy='6' r='3'/%3E%3Cpath d='M14 2v2M12 9L5 30M16 9l7 21M8 21h12'/%3E%3C/g%3E%3C!-- 4. Paintbrush (mid-left) --%3E%3Cg transform='translate(68, 92) rotate(38)'%3E%3Cpath d='M12 2h6v14h-6z'/%3E%3Cpath d='M11 16h8v4h-8z'/%3E%3Cpath d='M11 20c0 6 2 11 4 13 2-2 4-7 4-13'/%3E%3C/g%3E%3C!-- 5. Canvas Easel (mid-right) --%3E%3Cg transform='translate(176, 98) rotate(-8)'%3E%3Crect x='4' y='6' width='24' height='18' rx='2'/%3E%3Cpath d='M16 2v4M2 24h28M9 24l-3 9M23 24l3 9M16 24v8'/%3E%3Cpath d='M9 18l5-5 4 4 3-3 3 4'/%3E%3C/g%3E%3C!-- 6. Sketchbook / Open Art Pad (bottom-left) --%3E%3Cg transform='translate(24, 174) rotate(-12)'%3E%3Cpath d='M4 6c5-2 10-2 14 1 4-3 9-3 14-1v20c-5-2-10-2-14 1-4-3-9-3-14-1V6z'/%3E%3Cpath d='M18 7v20'/%3E%3C/g%3E%3C!-- 7. Set-Square Ruler (bottom-center) --%3E%3Cg transform='translate(114, 172) rotate(-18)'%3E%3Cpolygon points='2,28 2,4 26,28'/%3E%3Cpolygon points='7,23 7,14 16,23'/%3E%3C/g%3E%3C!-- 8. Sparkle / Creative Star (bottom-right) --%3E%3Cg transform='translate(206, 182) rotate(12)'%3E%3Cpath d='M14 2l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8z'/%3E%3Ccircle cx='25' cy='6' r='1.3'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '260px 260px',
        }}
      />

      {/* Soft Radial Glow Behind Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#93C5FD]/30 blur-3xl z-0"
      />

      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-1 flex justify-center items-center z-10 shrink-0">
        <div className="relative w-[11.5rem] h-[3.75rem] sm:w-52 sm:h-16 flex items-center justify-center">
          <Image
            src={LOGO_URL}
            alt="Otterleo Logo - Best Drawing Learning Website"
            width={208}
            height={68}
            priority
            className="object-contain max-h-full max-w-full"
          />
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-2 pb-2 sm:py-4 flex-1 flex flex-col justify-between lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center z-10 min-h-0">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-2.5 sm:space-y-4 text-left w-full px-1.5 sm:px-0 my-auto lg:my-0">
          <h1 className="font-sans text-[3.3rem] sm:text-7xl font-black text-[#0F172A] leading-[1.04] tracking-tight flex flex-col items-start">
            <span className="inline-block animate-slide-left-1">Learn.</span>
            <span className="inline-block animate-slide-left-2">Practice.</span>
            <span className="text-[#1652F0] inline-block animate-slide-left-3">
              Create.
            </span>
          </h1>

          <p className="font-sans text-[15.5px] sm:text-lg text-[#334155] font-extrabold max-w-md leading-snug">
            Learn <strong>drawing and sketching</strong> through fun guided
            challenges and <strong>AI sketch feedback</strong>.
          </p>
        </div>

        {/* Right Column: Card lifted slightly on mobile, wider & roomier with bigger buttons */}
        <div className="lg:col-span-5 relative w-full max-w-xl mx-auto lg:max-w-none pt-[72px] sm:pt-[78px] mt-auto mb-5 sm:mb-0 lg:mt-0 shrink-0">
          {/* Peeking Otto + Easels + Palette + Paintbrush Right Above Card Top Border */}
          <div className="absolute top-[14px] sm:top-[16px] left-1/2 -translate-x-1/2 z-20 flex items-end justify-center pointer-events-none">
            {/* Left side: Easel + Palette */}
            <div className="flex items-end -mr-2 mb-1 -rotate-6">
              <EaselIcon className="w-6 h-6 sm:w-7 sm:h-7" />
              <PaletteIcon className="w-7 h-7 sm:w-8 sm:h-8 -ml-1.5 -mb-0.5 rotate-12" />
            </div>

            {/* Center mascot shifted slightly down so bottom edge hugs top border of card */}
            <div className="w-24 sm:w-28 translate-y-2 sm:translate-y-2.5">
              <img
                src={PEEKING_OTTO_URL}
                alt="Otto peeking over the card"
                decoding="async"
                className="w-full h-auto object-contain block"
              />
            </div>

            {/* Right side: Paintbrush + Multiple Easels */}
            <div className="flex items-end -ml-2 mb-1 rotate-6">
              <PaintbrushIcon className="w-6 h-6 sm:w-7 sm:h-7 -mr-1.5 mb-0.5 -rotate-12" />
              <EaselIcon className="w-6 h-6 sm:w-7 sm:h-7" />
              <EaselIcon className="w-5 h-5 sm:w-6 sm:h-6 -ml-1.5 rotate-12 opacity-90" />
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-[2rem] px-6 py-7 sm:px-7 sm:py-6 border border-blue-200/80 shadow-[0_14px_40px_rgba(22,82,240,0.10)] relative z-10 space-y-3.5 sm:space-y-3 w-full">
            <Link
              href="/signup"
              className="font-sans block w-full text-center py-4 sm:py-3.5 rounded-2xl font-extrabold text-base sm:text-[17px] text-white tracking-wide transition-transform active:scale-[0.98] active:translate-y-[2px] bg-[#1652F0] hover:bg-[#1447D4] shadow-[0px_4px_0px_#0E37A8] active:shadow-none"
            >
              Get started
            </Link>

            <Link
              href="/login"
              className="font-sans block w-full text-center py-3 sm:py-2.5 rounded-2xl font-bold text-[13.5px] sm:text-sm tracking-wide transition-transform active:scale-[0.98] active:translate-y-[2px] bg-white hover:bg-slate-50 text-[#0F172A] border-2 border-[#CBD5E1] shadow-[0px_3px_0px_#CBD5E1] active:shadow-none"
            >
              I already have an account
            </Link>

            <div className="text-center pt-1.5 space-y-1">
              <p className="text-xs sm:text-[13px] text-slate-600 font-bold tracking-normal font-sans">
                Free to start • Join 150+ artists already learning online
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium leading-relaxed">
                By continuing you agree to our{' '}
                <Link href="/terms" className="underline hover:text-[#1652F0]">
                  Terms
                </Link>
                ,{' '}
                <Link href="/privacy" className="underline hover:text-[#1652F0]">
                  Privacy Policy
                </Link>{' '}
                &amp;{' '}
                <Link
                  href="/cookie-policy"
                  className="underline hover:text-[#1652F0]"
                >
                  Cookie Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom breathing room so card sits slightly lifted */}
      <div className="h-3 sm:h-5 shrink-0" />
    </div>
  );
}