import { LessonLevel } from "@/types/learning-path";

export interface ScoreFeedbackPreset {
  score: number;
  title: string;
  message: string;
  badgeColor: string;
}

const BEGINNER_SCORE_MESSAGES: Record<number, ScoreFeedbackPreset> = {
  1: {
    score: 1,
    title: "Great First Try!",
    message:
      "You put pencil to paper and started! Hold your pencil lightly, relax your wrist, and draw slowly on clean white paper.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  2: {
    score: 2,
    title: "Warming Up Nicely!",
    message:
      "Your practice lines are visible. Try moving your arm gently instead of pressing too hard so your strokes feel smoother.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  3: {
    score: 3,
    title: "Building Hand Control!",
    message:
      "You are starting to shape each line clearly. Focus on leaving even space between your lines on the page.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  4: {
    score: 4,
    title: "Steady Beginner Progress!",
    message:
      "Nice attempt! Most shapes are clear to see. Keep a loose grip so your curves bend smoothly without shaky pauses.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  5: {
    score: 5,
    title: "Halfway to Mastery!",
    message:
      "Solid practice! Your basic shapes are recognizable. Taking a breath before each stroke will make your lines even cleaner.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  6: {
    score: 6,
    title: "Clean & Clear Lines!",
    message:
      "Well done! Your pencil control is improving nicely. Keep practicing single smooth motions from start to finish.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  7: {
    score: 7,
    title: "Great Job, Beginner Artist!",
    message:
      "Your sheet looks neat and confident! Straight strokes are steady and curved lines flow smoothly across the paper.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  8: {
    score: 8,
    title: "Awesome Line Confidence!",
    message:
      "Super neat practice! Your spacing, corners, and smooth flow look really strong. You are ready for the next lesson.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  9: {
    score: 9,
    title: "Outstanding Beginner Work!",
    message:
      "Almost spotless! Every line group is neat, evenly spaced, and drawn with calm, steady pencil control.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  10: {
    score: 10,
    title: "10/10 Clean Precision!",
    message:
      "Amazing work! Crisp strokes, balanced spacing, and confident hand control from the very first line to the last.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
};

const INTERMEDIATE_SCORE_MESSAGES: Record<number, ScoreFeedbackPreset> = {
  1: {
    score: 1,
    title: "Rough Draft — Refine Structure",
    message:
      "The basic idea is there, but proportions feel rushed. Lightly map out the outer proportions first before darkening your lines.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  2: {
    score: 2,
    title: "Needs Cleaner Alignment",
    message:
      "Your sketch shows effort, though angles and symmetry drift slightly. Use light guide lines to align matching parts.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  3: {
    score: 3,
    title: "Focus on Proportions",
    message:
      "Good start on the form! Compare the width and height of each section carefully before committing to darker strokes.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  4: {
    score: 4,
    title: "Developing Form & Balance",
    message:
      "Your structure is taking shape. Try keeping your line weight consistent and smoothing out transitions between connected shapes.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  5: {
    score: 5,
    title: "Solid Intermediate Attempt!",
    message:
      "Good overall balance! Refining your secondary curves and cleaning up overlapping guide marks will lift this even higher.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  6: {
    score: 6,
    title: "Good Proportions & Flow!",
    message:
      "Nice control! The main forms sit well together. Adding slightly softer transitions on curved planes will add extra depth.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  7: {
    score: 7,
    title: "Strong Structural Control!",
    message:
      "Well-proportioned and clean! Your alignment and stroke confidence show real growth at the intermediate level.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  8: {
    score: 8,
    title: "Sharp & Well-Balanced!",
    message:
      "Great eye for proportion and clean contours! Your forms connect naturally with confident, purposeful strokes.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  9: {
    score: 9,
    title: "Impressive Intermediate Craft!",
    message:
      "Very refined execution! Proportions, line clarity, and overall visual balance are all hitting a high standard.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  10: {
    score: 10,
    title: "10/10 Studio-Ready Study!",
    message:
      "Spot-on proportions, clean line hierarchy, and confident construction! You nailed every part of this intermediate study.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
};

const ADVANCED_SCORE_MESSAGES: Record<number, ScoreFeedbackPreset> = {
  1: {
    score: 1,
    title: "Early Study — Push Depth & Planes",
    message:
      "The silhouette is readable, but form planes feel flat. Establish clear light-to-shadow separation before detailing.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  2: {
    score: 2,
    title: "Refine Edge & Value Control",
    message:
      "Good initial lay-in. Strengthen your core shadows and vary edge sharpness so focal areas stand out cleanly.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  3: {
    score: 3,
    title: "Strengthen Volume & Contrast",
    message:
      "Your underlying structure is sound, though mid-tones blend together. Push darker accents in shadow pockets for stronger 3D volume.",
    badgeColor: "text-amber-700 bg-amber-50 border-amber-200",
  },
  4: {
    score: 4,
    title: "Good Construction — Polish Transitions",
    message:
      "Solid perspective and rhythm. Smoothing value gradients across turning planes will give the piece much richer depth.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  5: {
    score: 5,
    title: "Balanced Advanced Study!",
    message:
      "Good command of proportion and flow. Fine-tuning lost-and-found edges around the focal point will elevate the finish.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  6: {
    score: 6,
    title: "Strong Rhythm & Dimensionality!",
    message:
      "Clean sense of weight and perspective. Pushing subtle reflected light and crisp focal contrast will take this to the next level.",
    badgeColor: "text-blue-700 bg-blue-50 border-blue-200",
  },
  7: {
    score: 7,
    title: "Confident Form & Edge Variety!",
    message:
      "Well-executed study! Your value hierarchy, stroke economy, and three-dimensional form read clearly and naturally.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  8: {
    score: 8,
    title: "High-Level Precision & Flow!",
    message:
      "Excellent control over perspective, line weight, and tonal depth. Every stroke serves the structure with clarity.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  9: {
    score: 9,
    title: "Exceptional Artistic Command!",
    message:
      "Superb execution! Dynamic line economy, cohesive lighting, and nuanced edge control come together seamlessly.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  10: {
    score: 10,
    title: "10/10 Master-Level Execution!",
    message:
      "Extraordinary craftsmanship! Proportions, value depth, edge control, and artistic rhythm are executed at peak precision.",
    badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
};

const LEVEL_SCORE_MAP: Record<LessonLevel, Record<number, ScoreFeedbackPreset>> = {
  beginner: BEGINNER_SCORE_MESSAGES,
  intermediate: INTERMEDIATE_SCORE_MESSAGES,
  advanced: ADVANCED_SCORE_MESSAGES,
};

export function getPresetForScore(
  rawScore: number,
  level: LessonLevel = "beginner"
): ScoreFeedbackPreset {
  const clamped = Math.max(1, Math.min(10, Math.round(Number(rawScore) || 5)));
  const table = LEVEL_SCORE_MAP[level] || BEGINNER_SCORE_MESSAGES;
  return table[clamped];
}