export type LessonLevel = "beginner" | "intermediate" | "advanced";

export type ArtworkKey =
  | "straight-line"
  | "curved-line"
  | "zigzag-line"
  | "wavy-line"
  | "circle-guide"
  | "mountain-guide"
  | "waves-guide"
  | "lines-sheet-preview";

export type NodeIconType = "star" | "pencil" | "palette" | "sparkles";

export interface VisualCardItem {
  id: string;
  label: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
  accentBg: string;
  pillBorder: string;
}

export interface ExplanationCardItem {
  number: number;
  title: string;
  description: string;
  artwork?: ArtworkKey;
  imageUrl?: string;
  cardBg: string;
  badgeBg: string;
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
    questions: [
      QuizQuestionItem,
      QuizQuestionItem,
      QuizQuestionItem,
      QuizQuestionItem
    ];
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