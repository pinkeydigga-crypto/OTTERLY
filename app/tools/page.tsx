"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useOfflineGuard } from "@/hooks/useOfflineGuard";
import LoadingScreen from "@/components/LoadingScreen";
import OtterleoNavShell, { triggerNavHaptic } from "@/components/OtterleoNavShell";
import { User, Settings, ChevronRight, ArrowLeft } from "lucide-react";

export default function ToolsPage() {
  const router = useRouter();
  const isOffline = useOfflineGuard();
  const [loading, setLoading] = useState(true);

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

  return (
    <OtterleoNavShell
      activePath="/tools"
      outerClassName="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row tracking-tight font-sans pb-24 md:pb-0 overflow-x-hidden relative"
      mainClassName="flex-1 md:pl-64 p-4 sm:p-6 max-w-2xl mx-auto w-full space-y-5 overflow-y-auto"
    >
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          onClick={triggerNavHaptic}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 font-black text-xs hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0B192C] tracking-tight">
          Settings and Profile
        </h1>
        <p className="text-xs sm:text-sm font-semibold text-slate-500">
          Manage your profile and account settings.
        </p>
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
              onClick={triggerNavHaptic}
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
              onClick={triggerNavHaptic}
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
    </OtterleoNavShell>
  );
}