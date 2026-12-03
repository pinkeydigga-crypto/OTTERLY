
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

const CHAT_BUBBLE_ICON_URL =
  "https://otsiwrtnkzhrztlpcdjx.supabase.co/storage/v1/object/public/DRAW/chatnav.png";

const STORAGE_KEY = "otterleo_chat_bubble_hidden_v1";
const BUBBLE_SIZE = 50;
const EDGE_MARGIN = 14;

export default function FloatingChatBubble() {
  const router = useRouter();
  const dragStateRef = useRef<{
    dragging: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [dismissed, setDismissed] = useState<boolean>(true);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const clampPosition = (x: number, y: number) => {
    if (typeof window === "undefined") return { x, y };
    const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
    const topSafe = 74;
    const bottomSafe = window.innerHeight - BUBBLE_SIZE - 96;
    const maxY = Math.max(topSafe, bottomSafe);

    return {
      x: Math.min(Math.max(x, EDGE_MARGIN), maxX),
      y: Math.min(Math.max(y, topSafe), maxY),
    };
  };

  const snapToCornerX = (x: number) => {
    if (typeof window === "undefined") return EDGE_MARGIN;
    const midX = window.innerWidth / 2;
    const center = x + BUBBLE_SIZE / 2;
    return center < midX
      ? EDGE_MARGIN
      : Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isHiddenForever = localStorage.getItem(STORAGE_KEY) === "true";
    setDismissed(isHiddenForever);
    if (isHiddenForever) return;

    const initPos = () => {
      const defaultX = Math.max(EDGE_MARGIN, window.innerWidth - BUBBLE_SIZE - EDGE_MARGIN);
      const defaultY = Math.max(120, window.innerHeight - BUBBLE_SIZE - 128);
      setPos((prev) => {
        if (!prev) return clampPosition(defaultX, defaultY);
        return clampPosition(snapToCornerX(prev.x), prev.y);
      });
    };

    initPos();
    window.addEventListener("resize", initPos);
    return () => window.removeEventListener("resize", initPos);
  }, []);

  if (dismissed || !pos) return null;

  const handlePermanentHide = (e: React.PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {}
    setDismissed(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (!st.dragging || st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      st.moved = true;
    }

    const next = clampPosition(st.originX + dx, st.originY + dy);
    setPos(next);
  };

  const finishDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (!st.dragging || st.pointerId !== e.pointerId) return;

    st.dragging = false;
    st.pointerId = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!st.moved) {
      router.push("/otto-chat");
      return;
    }

    setPos((prev) => {
      const base = prev || pos;
      return clampPosition(snapToCornerX(base.x), base.y);
    });
  };

  return (
    <div
      style={{
        width: `${BUBBLE_SIZE}px`,
        height: `${BUBBLE_SIZE}px`,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      className="fixed top-0 left-0 z-[9990] select-none"
    >
      <button
        type="button"
        aria-label="Hide Otto Chat bubble permanently"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={handlePermanentHide}
        className="w-3.5 h-3.5 rounded-full bg-slate-800 hover:bg-rose-600 text-white border border-white shadow-sm flex items-center justify-center -top-1 -right-1 z-20 cursor-pointer transition-colors absolute"
      >
        <X className="w-2 h-2 stroke-[3]" />
      </button>

      <button
        type="button"
        aria-label="Open Otto Chat"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{
          touchAction: "none",
        }}
        className={`w-full h-full rounded-full bg-white border-2 border-blue-200 shadow-[0_8px_22px_rgba(37,99,235,0.26)] flex items-center justify-center cursor-grab active:cursor-grabbing ${
          isDragging ? "scale-105" : "transition-transform duration-200 ease-out hover:scale-105"
        }`}
      >
        <img
          src={CHAT_BUBBLE_ICON_URL}
          alt="Otto Chat"
          draggable={false}
          className="w-7 h-7 object-contain pointer-events-none select-none"
        />
      </button>
    </div>
  );
}
