"use client";

import React, { useState } from "react";
import { Check, Lightbulb, ArrowRight, RotateCcw, AlertCircle } from "lucide-react";
import { ArtworkKey, LearningLesson } from "@/types/learning-path";
import { LessonArtwork } from "./LessonArtworks";

interface LessonQuizViewProps {
  lesson: LearningLesson;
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
  onBack,
  onPassQuiz,
}: LessonQuizViewProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = lesson.quizStep.questions;
  const allAnswered = questions.every((q) => typeof selectedAnswers[q.id] === "number");

  const wrongQuestions = submitted
    ? questions.filter((q) => selectedAnswers[q.id] !== q.correctIndex)
    : [];

  const allCorrect = submitted && wrongQuestions.length === 0;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleRetryWrong = () => {
    setSubmitted(false);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {questions.map((q) => {
          const picked = selectedAnswers[q.id];
          const isQuestionWrong = submitted && picked !== q.correctIndex;
          const isQuestionRight = submitted && picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className={`bg-white rounded-3xl p-4 sm:p-5 border-2 transition-all space-y-3 shadow-2xs ${
                isQuestionWrong
                  ? "border-rose-300 bg-rose-50/30"
                  : isQuestionRight
                  ? "border-emerald-300 bg-emerald-50/20"
                  : "border-slate-200/80"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-[#2563EB] text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {q.number}
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                  {q.question}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, idx) => {
                  const letter = ["A", "B", "C", "D"][idx];
                  const isSelected = picked === idx;
                  const isCorrectOption = submitted && idx === q.correctIndex;
                  const isWrongSelected = submitted && isSelected && idx !== q.correctIndex;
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
                      onClick={() => handleSelectOption(q.id, idx)}
                      className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer ${styleClass}`}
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
                    </button>
                  );
                })}
              </div>

              {isQuestionWrong && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs font-bold text-amber-950">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-amber-800 block">Why this answer?</span>
                    <span>{q.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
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
          onClick={onBack}
          className="px-5 py-3 rounded-full bg-white border-2 border-slate-200 text-slate-700 font-black text-xs sm:text-sm hover:bg-slate-50 cursor-pointer"
        >
          ← Back
        </button>

        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={() => setSubmitted(true)}
            className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 disabled:bg-slate-300 text-white font-black text-xs sm:text-sm border-b-4 border-blue-800 disabled:border-slate-400 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Submit Quiz</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : allCorrect ? (
          <button
            type="button"
            onClick={onPassQuiz}
            className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm border-b-4 border-emerald-800 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Start Paper Practice</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRetryWrong}
            className="px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-black text-xs sm:text-sm border-b-4 border-amber-700 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Fix Wrong Answers ({wrongQuestions.length})</span>
          </button>
        )}
      </div>
    </div>
  );
}