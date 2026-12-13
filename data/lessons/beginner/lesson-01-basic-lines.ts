import { LearningLesson } from "@/types/learning-path";

export const BEGINNER_LESSON_01: LearningLesson = {
  id: "beginner-01-basic-lines",
  lessonNumber: 1,
  level: "beginner",
  title: "Basic Lines",
  subtitle: "Learn straight, curved, zigzag and wavy lines.",
  xpReward: 20,
  nodeIcon: "star",

  visualLearning: {
    heading: "Visual Learning",
    subheading: "Let's see the different types of lines!",
    items: [
      {
        id: "straight",
        label: "Straight Line",
        artwork: "straight-line",
        accentBg: "bg-[#EFF6FF]",
        pillBorder: "border-blue-200",
      },
      {
        id: "curved",
        label: "Curved Line",
        artwork: "curved-line",
        accentBg: "bg-[#F5F3FF]",
        pillBorder: "border-purple-200",
      },
      {
        id: "zigzag",
        label: "Zigzag Line",
        artwork: "zigzag-line",
        accentBg: "bg-[#FFF7ED]",
        pillBorder: "border-orange-200",
      },
      {
        id: "wavy",
        label: "Wavy Line",
        artwork: "wavy-line",
        accentBg: "bg-[#F0FDF4]",
        pillBorder: "border-emerald-200",
      },
    ],
    rememberNote:
      "Lines help us draw shapes, objects, and amazing pictures!",
  },

  explanationStep: {
    heading: "How Each Line Works",
    cards: [
      {
        number: 1,
        title: "Straight Line",
        description:
          "A straight line goes cleanly from one point to another without bending or curving.",
        artwork: "straight-line",
        cardBg: "bg-[#EFF6FF] border-blue-200/80",
        badgeBg: "bg-blue-100 text-blue-800",
      },
      {
        number: 2,
        title: "Curved Line",
        description:
          "A curved line bends smoothly in one round direction. It helps us draw circles, bowls, and faces.",
        artwork: "curved-line",
        cardBg: "bg-[#F5F3FF] border-purple-200/80",
        badgeBg: "bg-purple-100 text-purple-800",
      },
      {
        number: 3,
        title: "Zigzag Line",
        description:
          "A zigzag line changes direction sharply up and down. It looks just like mountain peaks!",
        artwork: "zigzag-line",
        cardBg: "bg-[#FFF7ED] border-orange-200/80",
        badgeBg: "bg-orange-100 text-orange-800",
      },
      {
        number: 4,
        title: "Wavy Line",
        description:
          "A wavy line flows up and down smoothly without sharp corners. It looks like gentle water waves!",
        artwork: "wavy-line",
        cardBg: "bg-[#F0FDF4] border-emerald-200/80",
        badgeBg: "bg-emerald-100 text-emerald-800",
      },
    ],
    drawingTips: [
      "Hold your pencil loosely so your wrist stays relaxed.",
      "Try to draw each line in one smooth, confident motion.",
      "Start slowly and focus on clean control rather than speed.",
    ],
  },

  quizStep: {
    heading: "Quick Concept Check",
    quickTip: "Look carefully at each line shape and pick the best answer!",
    questions: [
      {
        id: "q1",
        number: 1,
        question: "Which line is most useful for drawing a smooth circle?",
        options: [
          "Straight Line",
          "Curved Line",
          "Zigzag Line",
          "Wavy Line",
        ],
        correctIndex: 1,
        explanation:
          "A Curved Line bends smoothly around without sharp corners, making it ideal for circles and rounded shapes.",
        artwork: "circle-guide",
      },
      {
        id: "q2",
        number: 2,
        question: "Which line helps you draw sharp mountain peaks?",
        options: [
          "Wavy Line",
          "Curved Line",
          "Zigzag Line",
          "Straight Line",
        ],
        correctIndex: 2,
        explanation:
          "A Zigzag Line changes direction sharply up and down, which naturally creates pointed mountain peaks.",
        artwork: "mountain-guide",
      },
      {
        id: "q3",
        number: 3,
        question: "Which line should you use to show gentle water waves?",
        options: [
          "Wavy Line",
          "Straight Line",
          "Zigzag Line",
          "Curved Line",
        ],
        correctIndex: 0,
        explanation:
          "A Wavy Line rises and falls in soft, flowing curves just like ocean or river waves.",
        artwork: "waves-guide",
      },
      {
        id: "q4",
        number: 4,
        question: "Which line goes directly from one point to another without bending?",
        options: [
          "Curved Line",
          "Wavy Line",
          "Zigzag Line",
          "Straight Line",
        ],
        correctIndex: 3,
        explanation:
          "A Straight Line travels directly between two points with zero curves or corners.",
        artwork: "straight-line",
      },
    ],
  },

  practiceStep: {
    heading: "Your Practice Tasks",
    tasks: [
      { number: 1, label: "Draw 5 Straight Lines", artwork: "straight-line" },
      { number: 2, label: "Draw 5 Curved Lines", artwork: "curved-line" },
      { number: 3, label: "Draw 5 Zigzag Lines", artwork: "zigzag-line" },
      { number: 4, label: "Draw 5 Wavy Lines", artwork: "wavy-line" },
    ],
    instructions: [
      "Take a blank white sheet of paper and a dark pencil.",
      "Draw all four groups of lines neatly with clean spacing.",
      "Click 'Scan Drawing' below to upload or capture a clear photo of your paper.",
    ],
    sheetPreviewArtwork: "lines-sheet-preview",
    scanPromptHint:
      "Hand-drawn practice sheet showing straight lines, curved lines, zigzag lines, and wavy lines on white paper.",
  },
};