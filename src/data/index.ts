import ch00 from './ch00';
import ch01 from './ch01';
import ch02 from './ch02';
import ch03 from './ch03';
import ch04 from './ch04';
import ch05 from './ch05';
import ch06 from './ch06';
import ch07 from './ch07';
import ch08 from './ch08';
import type { Chapter, FlatLesson } from '../types';

export const chapters: Chapter[] = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08];

export const flatLessons: FlatLesson[] = chapters.flatMap((chapter) =>
  chapter.lessons.map((lesson) => ({
    ...lesson,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    chapterNumber: chapter.number,
    chapterIcon: chapter.icon,
  })),
).map((lesson, index) => ({ ...lesson, index }));

export const totalSteps = flatLessons.reduce((sum, lesson) => sum + lesson.steps.length, 0);
