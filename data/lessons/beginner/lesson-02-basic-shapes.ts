import { LearningLesson } from "@/types/learning-path";

export const BEGINNER_LESSON_02: LearningLesson = {
  id: "beginner-02-basic-shapes",
  lessonNumber: 2,
  level: "beginner",
  title: "Basic Shapes",
  subtitle: "Learn to draw circles, squares, triangles and rectangles with easy steps.",
  xpReward: 25,
  nodeIcon: "palette",

  visualLearning: {
    heading: "Shape Overview",
    subheading: "These are the 4 basic shapes you'll learn:",
    items: [
      {
        id: "circle",
        label: "Circle",
        artwork: "circle-shape",
        accentBg: "bg-[#EFF6FF]",
        pillBorder: "border-blue-200",
      },
      {
        id: "square",
        label: "Square",
        artwork: "square-shape",
        accentBg: "bg-[#F5F3FF]",
        pillBorder: "border-purple-200",
      },
      {
        id: "triangle",
        label: "Triangle",
        artwork: "triangle-shape",
        accentBg: "bg-[#FFF7ED]",
        pillBorder: "border-orange-200",
      },
      {
        id: "rectangle",
        label: "Rectangle",
        artwork: "rectangle-shape",
        accentBg: "bg-[#F0FDF4]",
        pillBorder: "border-emerald-200",
      },
    ],
    rememberNote:
      "Use simple lines, take your time, and practice regularly!",
  },

  explanationStep: {
    heading: "How to Draw Each Basic Shape",
    cards: [
      {
        number: 1,
        title: "How to Draw a Circle",
        description: "A smooth round shape with no corners.",
        artwork: "circle-shape",
        cardBg: "bg-[#EFF6FF]/85 border-blue-200/90",
        badgeBg: "bg-blue-100 text-blue-800",
        accentHex: "#2563EB",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a curved line",
            visual: "circle-step-1",
          },
          {
            stepNumber: 2,
            caption: "Complete the circle",
            visual: "circle-step-2",
          },
          {
            stepNumber: 3,
            caption: "Colour it (optional)",
            visual: "circle-step-3",
          },
        ],
      },
      {
        number: 2,
        title: "How to Draw a Square",
        description: "A shape with 4 equal sides.",
        artwork: "square-shape",
        cardBg: "bg-[#F5F3FF]/85 border-purple-200/90",
        badgeBg: "bg-purple-100 text-purple-800",
        accentHex: "#7C3AED",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a straight line",
            visual: "square-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add 3 more lines",
            visual: "square-step-2",
          },
          {
            stepNumber: 3,
            caption: "Fill it (optional)",
            visual: "square-step-3",
          },
        ],
      },
      {
        number: 3,
        title: "How to Draw a Triangle",
        description: "A shape with 3 corners.",
        artwork: "triangle-shape",
        cardBg: "bg-[#FFF7ED]/85 border-orange-200/90",
        badgeBg: "bg-orange-100 text-orange-800",
        accentHex: "#F97316",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw 2 lines like /\\",
            visual: "triangle-step-1",
          },
          {
            stepNumber: 2,
            caption: "Close the shape",
            visual: "triangle-step-2",
          },
          {
            stepNumber: 3,
            caption: "Colour it (optional)",
            visual: "triangle-step-3",
          },
        ],
      },
      {
        number: 4,
        title: "How to Draw a Rectangle",
        description: "A long box shape with 4 corners.",
        artwork: "rectangle-shape",
        cardBg: "bg-[#F0FDF4]/85 border-emerald-200/90",
        badgeBg: "bg-emerald-100 text-emerald-800",
        accentHex: "#16A34A",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a long line",
            visual: "rectangle-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add 3 more lines",
            visual: "rectangle-step-2",
          },
          {
            stepNumber: 3,
            caption: "Fill it (optional)",
            visual: "rectangle-step-3",
          },
        ],
      },
    ],
    drawingTips: [],
  },

  quizStep: {
    heading: "Quick MCQ Quiz",
    quickTip: "Check the sides and corners of each shape carefully before picking your answer!",
    questions: [
      {
        id: "q1",
        number: 1,
        question: "Which shape has no corners?",
        options: ["Square", "Circle", "Triangle", "Rectangle"],
        correctIndex: 1,
        explanation:
          "A Circle is a smooth round shape with no corners or straight edges.",
      },
      {
        id: "q2",
        number: 2,
        question: "How many sides does a triangle have?",
        options: ["2", "3", "4", "5"],
        correctIndex: 1,
        explanation: "A Triangle has 3 sides and 3 corners.",
      },
      {
        id: "q3",
        number: 3,
        question: "Which shape has 4 equal sides?",
        options: ["Rectangle", "Circle", "Triangle", "Square"],
        correctIndex: 3,
        explanation: "A Square has 4 equal sides and 4 corners.",
      },
      {
        id: "q4",
        number: 4,
        question: "Which shape is longer than it is wide?",
        options: ["Square", "Rectangle", "Circle", "Triangle"],
        correctIndex: 1,
        explanation:
          "A Rectangle is a long box shape with 4 corners and opposite sides equal.",
      },
      {
        id: "q5",
        number: 5,
        question: "Which shape looks like a ball?",
        options: ["Triangle", "Circle", "Rectangle", "Square"],
        correctIndex: 1,
        explanation:
          "A Circle is round all the way around, just like a ball.",
      },
    ],
  },

  practiceStep: {
    heading: "Your Practice Tasks",
    tasks: [
      { number: 1, label: "Draw 4 Circles", artwork: "circle-shape" },
      { number: 2, label: "Draw 4 Squares", artwork: "square-shape" },
      { number: 3, label: "Draw 4 Triangles", artwork: "triangle-shape" },
      { number: 4, label: "Draw 4 Rectangles", artwork: "rectangle-shape" },
    ],
    instructions: [
      "Take a blank white sheet of paper and a dark pencil.",
      "Draw all four basic shapes neatly with simple lines.",
      "Click 'Scan Drawing' below to upload or capture a clear photo of your paper.",
    ],
    sheetPreviewArtwork: "shapes-sheet-preview",
    scanPromptHint:
      "Hand-drawn practice sheet showing circles, squares, triangles, and rectangles on white paper.",
  },
};