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

      {/* Balanced Background Line-Art Pattern: Paintbrush, Palette, Easel & Notebook (No Pencil) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.82]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220' fill='none'%3E%3Cg stroke='%233B82F6' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' stroke-opacity='0.24'%3E%3C!-- Top-left Paintbrush --%3E%3Cg transform='translate(20, 22) rotate(-32)'%3E%3Cpath d='M12 2h6v13h-6z'/%3E%3Cpath d='M11 15h8v4h-8z'/%3E%3Cpath d='M11 19c0 6 2 10 4 12 2-2 4-6 4-12'/%3E%3C/g%3E%3C!-- Top-center Palette --%3E%3Cg transform='translate(94, 18) rotate(10)'%3E%3Cpath d='M17 2C8.2 2 2 8.4 2 16.5c0 5.8 4.2 9.8 9.6 9.8 2.2 0 3.8 1.5 3.8 3.6 0 2.4 2 4 4.4 4 8.6 0 15.2-6.4 15.2-15C35 9 27 2 17 2z'/%3E%3Ccircle cx='11.5' cy='12.5' r='1.5'/%3E%3Ccircle cx='19' cy='9.5' r='1.5'/%3E%3Ccircle cx='25.5' cy='14' r='1.5'/%3E%3Ccircle cx='22.5' cy='21.5' r='2'/%3E%3C/g%3E%3C!-- Top-right Easel --%3E%3Cg transform='translate(166, 20) rotate(-10)'%3E%3Crect x='4' y='5' width='22' height='16' rx='2'/%3E%3Cpath d='M15 2v3M2 21h26M8.5 21l-2.5 8M21.5 21l2.5 8M15 21v7'/%3E%3Cpath d='M8.5 16l4.5-4.5 3.5 3.5 3-3 2.5 3.5'/%3E%3C/g%3E%3C!-- Mid-left Notebook --%3E%3Cg transform='translate(54, 86) rotate(12)'%3E%3Crect x='4' y='3' width='22' height='28' rx='2.5'/%3E%3Cpath d='M9 3v28M2 8h4M2 15h4M2 22h4M12.5 10h9M12.5 16h9M12.5 22h6'/%3E%3C/g%3E%3C!-- Mid-right Paintbrush --%3E%3Cg transform='translate(132, 88) rotate(36)'%3E%3Cpath d='M12 2h6v13h-6z'/%3E%3Cpath d='M11 15h8v4h-8z'/%3E%3Cpath d='M11 19c0 6 2 10 4 12 2-2 4-6 4-12'/%3E%3C/g%3E%3C!-- Bottom-left Easel --%3E%3Cg transform='translate(22, 158) rotate(-8)'%3E%3Crect x='4' y='5' width='22' height='16' rx='2'/%3E%3Cpath d='M15 2v3M2 21h26M8.5 21l-2.5 8M21.5 21l2.5 8M15 21v7'/%3E%3Cpath d='M8.5 16l4.5-4.5 3.5 3.5 3-3 2.5 3.5'/%3E%3C/g%3E%3C!-- Bottom-center Notebook --%3E%3Cg transform='translate(94, 156) rotate(-12)'%3E%3Crect x='4' y='3' width='22' height='28' rx='2.5'/%3E%3Cpath d='M9 3v28M2 8h4M2 15h4M2 22h4M12.5 10h9M12.5 16h9M12.5 22h6'/%3E%3C/g%3E%3C!-- Bottom-right Palette --%3E%3Cg transform='translate(166, 158) rotate(14)'%3E%3Cpath d='M17 2C8.2 2 2 8.4 2 16.5c0 5.8 4.2 9.8 9.6 9.8 2.2 0 3.8 1.5 3.8 3.6 0 2.4 2 4 4.4 4 8.6 0 15.2-6.4 15.2-15C35 9 27 2 17 2z'/%3E%3Ccircle cx='11.5' cy='12.5' r='1.5'/%3E%3Ccircle cx='19' cy='9.5' r='1.5'/%3E%3Ccircle cx='25.5' cy='14' r='1.5'/%3E%3Ccircle cx='22.5' cy='21.5' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '220px 220px',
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
        <div className="lg:col-span-5 relative w-full max-w-xl mx-auto lg:max-w-none pt-[64px] sm:pt-[70px] mt-auto mb-5 sm:mb-0 lg:mt-0 shrink-0">
          {/* Peeking Otto Positioned So Center Line Touches Card Edge While Paws Stay Slightly Above */}
          <div className="absolute top-[22px] sm:top-[26px] left-1/2 -translate-x-1/2 translate-y-1 sm:translate-y-1.5 z-20 w-24 sm:w-28 pointer-events-none">
            <img
              src={PEEKING_OTTO_URL}
              alt="Otto peeking over the card"
              decoding="async"
              className="w-full h-auto object-contain block"
            />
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