export type ArtworkKey =
  | "straight-line"
  | "curved-line"
  | "zigzag-line"
  | "wavy-line"
  | "circle-shape"
  | "square-shape"
  | "triangle-shape"
  | "rectangle-shape"
  | "cube-form"
  | "sphere-form"
  | "cylinder-form"
  | "cone-form";

export type ShapeStepVisualKind =
  | "circle-step-1"
  | "circle-step-2"
  | "circle-step-3"
  | "square-step-1"
  | "square-step-2"
  | "square-step-3"
  | "triangle-step-1"
  | "triangle-step-2"
  | "triangle-step-3"
  | "rectangle-step-1"
  | "rectangle-step-2"
  | "rectangle-step-3"
  | "cube-step-1"
  | "cube-step-2"
  | "cube-step-3"
  | "sphere-step-1"
  | "sphere-step-2"
  | "sphere-step-3"
  | "cylinder-step-1"
  | "cylinder-step-2"
  | "cylinder-step-3"
  | "cone-step-1"
  | "cone-step-2"
  | "cone-step-3";

export interface ExplanationStepItem {
  stepNumber: number;
  caption: string;
  visual: ShapeStepVisualKind;
}

export interface ExplanationCardItem {
  number: number;
  title: string;
  description: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
  cardBg: string;
  badgeBg: string;
  accentHex?: string;
  steps?: ExplanationStepItem[];
}

export interface VisualLearningItem {
  id: string;
  label: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
  accentBg: string;
  pillBorder: string;
}

export interface QuizQuestionItem {
  id: string;
  number: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PracticeTaskItem {
  number: number;
  label: string;
  artwork?: ArtworkKey;
}

export interface LearningLesson {
  id: string;
  lessonNumber: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  title: string;
  subtitle: string;
  xpReward: number;
  visualLearning: {
    heading: string;
    subheading: string;
    items: VisualLearningItem[];
    rememberNote: string;
  };
  explanationStep: {
    heading: string;
    cards: ExplanationCardItem[];
  };
  quizStep: {
    questions: QuizQuestionItem[];
    quickTip: string;
  };
  practiceStep: {
    heading: string;
    tasks: PracticeTaskItem[];
    instructions: string[];
  };
}

export interface LessonProgressRecord {
  lesson_id: string;
  level: string;
  score: number;
  feedback_title: string;
  feedback_message: string;
  xp_awarded: number;
  completed_at: string;
}
