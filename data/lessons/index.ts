import { LearningLesson, LessonLevel } from "@/types/learning-path";
import { BEGINNER_LESSON_01 } from "./beginner/lesson-01-basic-lines";
import { BEGINNER_LESSON_02 } from "./beginner/lesson-02-basic-shapes";
import { BEGINNER_LESSON_03 } from "./beginner/lesson-03-3d-forms";

export const ALL_LESSONS: LearningLesson[] = [
  BEGINNER_LESSON_01,
  BEGINNER_LESSON_02,
  BEGINNER_LESSON_03,
];

export function getLessonsByLevel(level: LessonLevel): LearningLesson[] {
  return ALL_LESSONS.filter((lesson) => lesson.level === level).sort(
    (a, b) => a.lessonNumber - b.lessonNumber
  );
}

export function getLessonById(id: string): LearningLesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.id === id);
}
