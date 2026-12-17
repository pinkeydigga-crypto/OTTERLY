import { LearningLesson } from "@/types/learning-path";

export const BEGINNER_LESSON_03: LearningLesson = {
  id: "beginner-03-3d-forms",
  lessonNumber: 3,
  level: "beginner",
  title: "3D Forms",
  subtitle: "Learn to draw simple 3D shapes like a cube, sphere, cylinder and cone!",
  xpReward: 30,
  nodeIcon: "sparkles",

  visualLearning: {
    heading: "Overview",
    subheading: "These are the main 3D forms you'll learn:",
    items: [
      {
        id: "cube",
        label: "Cube",
        artwork: "cube-shape",
        accentBg: "bg-[#EFF6FF]",
        pillBorder: "border-blue-200",
      },
      {
        id: "sphere",
        label: "Sphere",
        artwork: "sphere-shape",
        accentBg: "bg-[#F5F3FF]",
        pillBorder: "border-purple-200",
      },
      {
        id: "cylinder",
        label: "Cylinder",
        artwork: "cylinder-shape",
        accentBg: "bg-[#FFF7ED]",
        pillBorder: "border-orange-200",
      },
      {
        id: "cone",
        label: "Cone",
        artwork: "cone-shape",
        accentBg: "bg-[#F0FDF4]",
        pillBorder: "border-emerald-200",
      },
    ],
    rememberNote:
      "Start with simple shapes, add depth, and use shading to make them look 3D!",
  },

  explanationStep: {
    heading: "How to Draw Each 3D Form",
    cards: [
      {
        number: 1,
        title: "Drawing a Cube",
        description:
          "Start with a square, then add depth. A cube is a 3D box with 6 equal square faces.",
        artwork: "cube-shape",
        cardBg: "bg-[#EFF6FF]/85 border-blue-200/90",
        badgeBg: "bg-blue-100 text-blue-800",
        accentHex: "#2563EB",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a square",
            visual: "cube-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add side lines",
            visual: "cube-step-2",
          },
          {
            stepNumber: 3,
            caption: "Shade lightly",
            visual: "cube-step-3",
          },
        ],
      },
      {
        number: 2,
        title: "Drawing a Sphere",
        description:
          "Start with a circle and add shading. A sphere is round from every side like a ball.",
        artwork: "sphere-shape",
        cardBg: "bg-[#F5F3FF]/85 border-purple-200/90",
        badgeBg: "bg-purple-100 text-purple-800",
        accentHex: "#7C3AED",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a circle",
            visual: "sphere-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add light and shadow",
            visual: "sphere-step-2",
          },
          {
            stepNumber: 3,
            caption: "Add a shadow",
            visual: "sphere-step-3",
          },
        ],
      },
      {
        number: 3,
        title: "Drawing a Cylinder",
        description:
          "Draw an ellipse, then a rectangle. A cylinder has round ends and straight sides like a can or glass.",
        artwork: "cylinder-shape",
        cardBg: "bg-[#FFF7ED]/85 border-orange-200/90",
        badgeBg: "bg-orange-100 text-orange-800",
        accentHex: "#F97316",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw an ellipse",
            visual: "cylinder-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add straight sides",
            visual: "cylinder-step-2",
          },
          {
            stepNumber: 3,
            caption: "Shade it",
            visual: "cylinder-step-3",
          },
        ],
      },
      {
        number: 4,
        title: "Drawing a Cone",
        description:
          "Draw a triangle, then add an ellipse. A cone has a round base and tapers up to a pointed tip.",
        artwork: "cone-shape",
        cardBg: "bg-[#F0FDF4]/85 border-emerald-200/90",
        badgeBg: "bg-emerald-100 text-emerald-800",
        accentHex: "#16A34A",
        steps: [
          {
            stepNumber: 1,
            caption: "Draw a triangle",
            visual: "cone-step-1",
          },
          {
            stepNumber: 2,
            caption: "Add an ellipse",
            visual: "cone-step-2",
          },
          {
            stepNumber: 3,
            caption: "Shade it",
            visual: "cone-step-3",
          },
        ],
      },
    ],
    drawingTips: [
      "Keep light coming from one side so your shading stays consistent.",
      "Use soft pencil strokes first and build shading gradually.",
      "Curve the bottom edge of cylinders and cones to show roundness.",
    ],
  },

  quizStep: {
    heading: "Quick MCQ Quiz",
    quickTip:
      "Think about how light hits each 3D form and what its faces or base look like!",
    questions: [
      {
        id: "q1",
        number: 1,
        question: "Which 3D shape looks like a ball?",
        options: ["Cube", "Sphere", "Cone", "Cylinder"],
        correctIndex: 1,
        explanation:
          "A Sphere is round all the way around in 3D, just like a ball.",
      },
      {
        id: "q2",
        number: 2,
        question: "Which shape has a circular top and curved side?",
        options: ["Cube", "Cylinder", "Cone", "Sphere"],
        correctIndex: 1,
        explanation:
          "A Cylinder has a flat circular/elliptical top and a smooth curved side like a can or cup.",
      },
      {
        id: "q3",
        number: 3,
        question: "Which shape has a pointed top?",
        options: ["Cylinder", "Cone", "Sphere", "Cube"],
        correctIndex: 1,
        explanation:
          "A Cone narrows from a round base up to a single pointed tip, like a party hat or ice-cream cone.",
      },
      {
        id: "q4",
        number: 4,
        question: "Which shape looks like a 3D box?",
        options: ["Sphere", "Cube", "Cone", "Cylinder"],
        correctIndex: 1,
        explanation:
          "A Cube is a 3D box formed with square faces and angled depth lines.",
      },
      {
        id: "q5",
        number: 5,
        question: "Which shape is round in 3D from every direction?",
        options: ["Cube", "Cylinder", "Sphere", "Cone"],
        correctIndex: 2,
        explanation:
          "A Sphere is completely round in 3D with no flat faces or corners.",
      },
    ],
  },

  practiceStep: {
    heading: "Your Practice Tasks",
    tasks: [
      { number: 1, label: "Draw 3 Cubes", artwork: "cube-shape" },
      { number: 2, label: "Draw 3 Spheres", artwork: "sphere-shape" },
      { number: 3, label: "Draw 3 Cylinders", artwork: "cylinder-shape" },
      { number: 4, label: "Draw 3 Cones", artwork: "cone-shape" },
    ],
    instructions: [
      "Take a blank white sheet of paper and a dark pencil.",
      "Draw all four 3D forms step by step with light shading.",
      "Click 'Scan Drawing' below to upload or capture a clear photo of your paper.",
    ],
    sheetPreviewArtwork: "forms-3d-sheet-preview",
    scanPromptHint:
      "Hand-drawn practice sheet showing 3D cube, sphere, cylinder, and cone drawings with shading on white paper.",
  },
};
