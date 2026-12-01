'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const LOGO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/LOGO.png";
const PEEKING_OTTO_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/landing%20page%20.png";

export default function HomePage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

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
      <div className="h-dvh w-full overflow-hidden bg-[#EFF6FF] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#1652F0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      style={{
        background:
          'linear-gradient(180deg, #E8F1FF 0%, #F4F8FF 48%, #FFFFFF 100%)',
      }}
      className="relative selection:bg-[#FFD45A] selection:text-[#0F172A] antialiased flex flex-col justify-between text-[#0F172A] h-dvh w-full overflow-hidden select-none"
    >
      <style>{`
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

      {/* Subtle Minimal Art & Sketching SVG Tile Pattern Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.45]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220' fill='none'%3E%3Cg stroke='%2393C5FD' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' stroke-opacity='0.45'%3E%3C!-- Pencil --%3E%3Cpath d='M32 48l16-16 6 6-16 16-8 2 2-8z'/%3E%3Cpath d='M45 35l6 6'/%3E%3C!-- Sketch Grid --%3E%3Crect x='132' y='28' width='24' height='24' rx='4'/%3E%3Cpath d='M144 28v24M132 40h24'/%3E%3C!-- Sparkle / Star --%3E%3Cpath d='M94 74l2.5 6.5L103 83l-6.5 2.5L94 92l-2.5-6.5L85 83l6.5-2.5L94 74z'/%3E%3C!-- Art Palette --%3E%3Cpath d='M44 148c-9 0-16 6.5-16 14.5 0 5.5 4.2 9.5 9.5 9.5 2.2 0 3.8 1.5 3.8 3.6 0 2.5 2 4.4 4.7 4.4 8.5 0 15-6.5 15-15 0-9.5-7.5-17-17-17z'/%3E%3Ccircle cx='39' cy='158' r='1.3'/%3E%3Ccircle cx='46' cy='156' r='1.3'/%3E%3Ccircle cx='51' cy='162' r='1.3'/%3E%3C!-- Geometric Cube / Shape --%3E%3Cpolygon points='154,132 168,140 168,156 154,164 140,156 140,140'/%3E%3Cpath d='M140 140l14 8 14-8M154 148v16'/%3E%3C!-- Bezier / Pen Nib Curve --%3E%3Cpath d='M86 184c8-12 22-12 30 0'/%3E%3Ccircle cx='86' cy='184' r='2'/%3E%3Ccircle cx='116' cy='184' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '220px 220px',
        }}
      />

      {/* Soft Radial Glow Behind Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#BFDBFE]/30 blur-3xl z-0"
      />

      {/* Header */}
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-2 flex justify-center items-center z-10 shrink-0">
        <div className="relative w-44 h-14 sm:w-48 sm:h-16 flex items-center justify-center">
          <Image
            src={LOGO_URL}
            alt="Otterleo Logo - Best Drawing Learning Website"
            width={192}
            height={64}
            priority
            className="object-contain max-h-full max-w-full"
          />
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center my-auto z-10">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left w-full">
          <h1 className="font-sans text-5xl sm:text-7xl font-black text-[#0F172A] leading-[1.08] tracking-tight flex flex-col items-start">
            <span className="inline-block animate-slide-left-1">Learn.</span>
            <span className="inline-block animate-slide-left-2">Practice.</span>
            <span className="text-[#1652F0] inline-block animate-slide-left-3">
              Create.
            </span>
          </h1>

          <p className="font-sans text-sm sm:text-base text-[#334155] font-extrabold max-w-md leading-relaxed">
            Learn <strong>drawing and sketching</strong> through fun guided
            challenges and <strong>AI sketch feedback</strong>.
          </p>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 relative w-full max-w-md mx-auto lg:max-w-none pt-[60px] sm:pt-[70px]">
          {/* Peeking Otto: Straight line between paws aligns with card top border, paws rest onto card */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-24 sm:w-28 pointer-events-none">
            <img
              src={PEEKING_OTTO_URL}
              alt="Otto peeking over the card"
              className="w-full h-auto object-contain block"
            />
          </div>

          {/* Card */}
          <div className="bg-white rounded-[1.75rem] sm:rounded-[2rem] px-5 py-5 sm:px-7 sm:py-6 border border-blue-100 shadow-[0_14px_40px_rgba(22,82,240,0.08)] relative z-10 space-y-3 sm:space-y-3.5 w-full">
            <Link
              href="/signup"
              className="font-sans block w-full text-center py-2.5 sm:py-3 rounded-2xl font-extrabold text-sm sm:text-base text-white tracking-wide transition-transform active:scale-[0.98] active:translate-y-[2px] bg-[#1652F0] hover:bg-[#1447D4] shadow-[0px_4px_0px_#0E37A8] active:shadow-none"
            >
              Get started
            </Link>

            <Link
              href="/login"
              className="font-sans block w-full text-center py-2.5 sm:py-3 rounded-2xl font-extrabold text-sm sm:text-base tracking-wide transition-transform active:scale-[0.98] active:translate-y-[2px] bg-white hover:bg-slate-50 text-[#0F172A] border-2 border-[#CBD5E1] shadow-[0px_4px_0px_#CBD5E1] active:shadow-none"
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

      {/* Bottom spacer for clean fixed viewport balance */}
      <div className="h-3 sm:h-5 shrink-0" />
    </div>
  );
}