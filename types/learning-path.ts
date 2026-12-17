export type LessonLevel = "beginner" | "intermediate" | "advanced";

export type ArtworkKey =
  | "straight-line"
  | "curved-line"
  | "zigzag-line"
  | "wavy-line"
  | "circle-guide"
  | "mountain-guide"
  | "waves-guide"
  | "lines-sheet-preview"
  | "circle-shape"
  | "square-shape"
  | "triangle-shape"
  | "rectangle-shape"
  | "shapes-sheet-preview"
  | "cube-shape"
  | "sphere-shape"
  | "cylinder-shape"
  | "cone-shape"
  | "forms-3d-sheet-preview";

export type NodeIconType = "star" | "pencil" | "palette" | "sparkles";

export interface VisualCardItem {
  id: string;
  label: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
  accentBg: string;
  pillBorder: string;
}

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

export interface ShapeStepGuideItem {
  stepNumber: 1 | 2 | 3;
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
  steps?: ShapeStepGuideItem[];
}

export interface QuizQuestionItem {
  id: string;
  number: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
}

export interface PracticeTaskItem {
  number: number;
  label: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
}

export interface LearningLesson {
  id: string;
  lessonNumber: number;
  level: LessonLevel;
  title: string;
  subtitle: string;
  xpReward: number;
  nodeIcon: NodeIconType;

  visualLearning: {
    heading: string;
    subheading: string;
    items: VisualCardItem[];
    rememberNote: string;
  };

  explanationStep: {
    heading: string;
    cards: ExplanationCardItem[];
    drawingTips: string[];
  };

  quizStep: {
    heading: string;
    quickTip: string;
    questions: QuizQuestionItem[];
  };

  practiceStep: {
    heading: string;
    tasks: PracticeTaskItem[];
    instructions: string[];
    sheetPreviewArtwork?: ArtworkKey;
    sheetPreviewUrl?: string;
    scanPromptHint: string;
  };
}

export interface LessonProgressRecord {
  lesson_id: string;
  level: LessonLevel;
  score: number;
  feedback_title: string;
  feedback_message: string;
  xp_awarded: number;
  completed_at: string;
}
