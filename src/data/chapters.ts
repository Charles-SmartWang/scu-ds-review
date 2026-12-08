import { CHAPTERS_PART_1 } from './chaptersPart1';
import { CHAPTERS_PART_2 } from './chaptersPart2';
import { ChapterData } from '../types';

export const CHAPTERS: ChapterData[] = [...CHAPTERS_PART_1, ...CHAPTERS_PART_2];

export function getChapterById(id: number): ChapterData | undefined {
  return CHAPTERS.find((c) => c.id === id);
}
