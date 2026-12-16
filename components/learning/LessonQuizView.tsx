"use client";

import React, { useState } from "react";
import { Check, Lightbulb, ArrowRight, RotateCcw, AlertCircle, X } from "lucide-react";
import { ArtworkKey, LearningLesson } from "@/types/learning-path";
import { LessonArtwork } from "./LessonArtworks";

interface LessonQuizViewProps {
  lesson: LearningLesson;
  onPlayTap?: () => void;
  onPlayCorrect: () => void;
  onPlayWrong: () => void;
  onBack: () => void;
  onPassQuiz: () => void;
}

function getOptionArtwork(optionText: string): ArtworkKey | undefined {
  const normalized = optionText.trim().toLowerCase();

  if (normalized.includes("circle")) return "circle-shape";
  if (normalized.includes("square")) return "square-shape";
  if (normalized.includes("triangle")) return "triangle-shape";
  if (normalized.includes("rectangle")) return "rectangle-shape";
  if (normalized.includes("straight")) return "straight-line";
  if (normalized.includes("curved")) return "curved-line";
  if (normalized.includes("zigzag")) return "zigzag-line";
  if (normalized.includes("wavy")) return "wavy-line";

  return undefined;
}

export default function LessonQuizView({
  lesson,
  onPlayTap,
  onPlayCorrect,
  onPlayWrong,
  onBack,
  onPassQuiz,
}: LessonQuizViewProps) {
  const questions = lesson.quizStep.questions;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-5 border-2 border-slate-200/80 space-y-4">
        <p className="text-sm font-bold text-slate-700">No quiz questions available.</p>
        <button
          type="button"
          onClick={() => {
            onPlayTap?.();
            onPassQuiz();
          }}
          className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 cursor-pointer"
        >
          Start Paper Practice →
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];
  const isLastQuestion = currentIdx === questions.length - 1;
  const isCurrentCorrect = checked && selectedIdx === q.correctIndex;
  const isCurrentWrong = checked && selectedIdx !== null && selectedIdx !== q.correctIndex;

  const handleSelectOption = (optionIdx: number) => {
    if (checked) return;
    onPlayTap?.();
    setSelectedIdx(optionIdx);
  };

  const handleCheckAnswer = () => {
    if (selectedIdx === null || checked) return;
    setChecked(true);
    if (selectedIdx === q.correctIndex) {
      onPlayCorrect();
    } else {
      onPlayWrong();
    }
  };

  const handleRetryCurrent = () => {
    onPlayTap?.();
    setChecked(false);
    setSelectedIdx(null);
  };

  const handleNext = () => {
    onPlayTap?.();
    if (!isLastQuestion) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedIdx(null);
      setChecked(false);
    } else {
      onPassQuiz();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-black uppercase tracking-wider text-[#2563EB]">
          Question {currentIdx + 1} of {questions.length}
        </span>
        <div className="flex items-center gap-1.5">
          {questions.map((item, idx) => (
            <span
              key={item.id}
              className={`h-2 rounded-full transition-all ${
                idx === currentIdx
                  ? "w-6 bg-[#2563EB]"
                  : idx < currentIdx
                  ? "w-2.5 bg-emerald-500"
                  : "w-2.5 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      <div
        className={`bg-white rounded-3xl p-4 sm:p-5 border-2 transition-all space-y-3.5 shadow-2xs ${
          isCurrentWrong
            ? "border-rose-300 bg-rose-50/30"
            : isCurrentCorrect
            ? "border-emerald-300 bg-emerald-50/20"
            : "border-slate-200/80"
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="w-7 h-7 rounded-full bg-[#2563EB] text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
            {q.number ?? currentIdx + 1}
          </span>
          <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
            {q.question}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {q.options.map((opt, idx) => {
            const letter = ["A", "B", "C", "D"][idx];
            const isSelected = selectedIdx === idx;
            const isCorrectOption = checked && idx === q.correctIndex;
            const isWrongSelected = checked && isSelected && idx !== q.correctIndex;
            const optionArt = getOptionArtwork(opt);

            let styleClass =
              "bg-white border-slate-200 text-slate-700 hover:border-blue-300";
            if (isCorrectOption) {
              styleClass =
                "bg-emerald-50 border-emerald-500 text-emerald-900 font-black";
            } else if (isWrongSelected) {
              styleClass =
                "bg-rose-50 border-rose-500 text-rose-900 font-black";
            } else if (isSelected) {
              styleClass =
                "bg-blue-50 border-[#2563EB] text-blue-900 font-black";
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={checked}
                onClick={() => handleSelectOption(idx)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:cursor-default ${styleClass}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {optionArt && (
                    <span className="w-9 h-7 rounded-xl bg-slate-50 border border-slate-200/80 px-1 py-0.5 flex items-center justify-center shrink-0">
                      <LessonArtwork
                        artwork={optionArt}
                        alt={opt}
                        className="w-full h-full"
                      />
                    </span>
                  )}
                  <span className="truncate">
                    <strong className="mr-1.5">{letter}.</strong>
                    {opt}
                  </span>
                </div>

                {isCorrectOption && (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
                {isWrongSelected && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                    <X className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isCurrentWrong && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs font-bold text-amber-950">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-black text-amber-800 block">Why this answer?</span>
              <span>{q.explanation}</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex items-center gap-3">
        <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
        <p className="text-xs font-bold text-slate-700">
          <strong className="text-[#2563EB]">Quick Tip:</strong> {lesson.quizStep.quickTip}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            onPlayTap?.();
            onBack();
          }}
          className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 cursor-pointer"
        >
          ← Back
        </button>

        {!checked ? (
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={handleCheckAnswer}
            className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 disabled:bg-slate-300 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 disabled:border-slate-400 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Check Answer</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : isCurrentWrong ? (
          <button
            type="button"
            onClick={handleRetryCurrent}
            className="px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm border-b-4 border-amber-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm border-b-4 border-emerald-800 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>
              {isLastQuestion ? "Start Paper Practice" : "Next Question"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
