import { useState, useEffect, useCallback } from 'react';
import { LabId, StudyProgressState } from '../types';

const STORAGE_KEY = 'ds_final_review_progress_v1';

const DEFAULT_PROGRESS: StudyProgressState = {
  masteredChapters: [],
  masteredSections: [],
  answeredQuestions: {},
  wrongQuestionIds: [],
  bookmarkedTemplates: [],
  masteredTemplates: [],
  completedLabs: [],
  lastVisitedChapter: 1,
};

function loadProgress(): StudyProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredChapters: Array.isArray(parsed.masteredChapters) ? parsed.masteredChapters : [],
      masteredSections: Array.isArray(parsed.masteredSections) ? parsed.masteredSections : [],
      answeredQuestions: parsed.answeredQuestions && typeof parsed.answeredQuestions === 'object' ? parsed.answeredQuestions : {},
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      bookmarkedTemplates: Array.isArray(parsed.bookmarkedTemplates) ? parsed.bookmarkedTemplates : [],
      masteredTemplates: Array.isArray(parsed.masteredTemplates) ? parsed.masteredTemplates : [],
      completedLabs: Array.isArray(parsed.completedLabs) ? parsed.completedLabs : [],
      lastVisitedChapter: typeof parsed.lastVisitedChapter === 'number' ? parsed.lastVisitedChapter : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgressState>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [progress]);

  const toggleChapterMastered = useCallback((chapterId: number) => {
    setProgress((prev) => {
      const exists = prev.masteredChapters.includes(chapterId);
      return {
        ...prev,
        masteredChapters: exists
          ? prev.masteredChapters.filter((id) => id !== chapterId)
          : [...prev.masteredChapters, chapterId],
      };
    });
  }, []);

  const toggleSectionMastered = useCallback((sectionId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredSections.includes(sectionId);
      return {
        ...prev,
        masteredSections: exists
          ? prev.masteredSections.filter((id) => id !== sectionId)
          : [...prev.masteredSections, sectionId],
      };
    });
  }, []);

  const recordQuestionAnswer = useCallback(
    (questionId: string, userAnswer: string, isCorrect: boolean) => {
      setProgress((prev) => {
        const nextWrong = isCorrect
          ? prev.wrongQuestionIds
          : prev.wrongQuestionIds.includes(questionId)
            ? prev.wrongQuestionIds
            : [...prev.wrongQuestionIds, questionId];
        return {
          ...prev,
          answeredQuestions: {
            ...prev.answeredQuestions,
            [questionId]: { userAnswer, isCorrect },
          },
          wrongQuestionIds: nextWrong,
        };
      });
    },
    []
  );

  const removeFromWrongBook = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
    }));
  }, []);

  const toggleTemplateBookmark = useCallback((templateId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedTemplates.includes(templateId);
      return {
        ...prev,
        bookmarkedTemplates: exists
          ? prev.bookmarkedTemplates.filter((id) => id !== templateId)
          : [...prev.bookmarkedTemplates, templateId],
      };
    });
  }, []);

  const markTemplateMastered = useCallback((templateId: string, mastered: boolean) => {
    setProgress((prev) => {
      const exists = prev.masteredTemplates.includes(templateId);
      if (mastered && !exists) {
        return { ...prev, masteredTemplates: [...prev.masteredTemplates, templateId] };
      }
      if (!mastered && exists) {
        return {
          ...prev,
          masteredTemplates: prev.masteredTemplates.filter((id) => id !== templateId),
        };
      }
      return prev;
    });
  }, []);

  const markLabCompleted = useCallback((labId: LabId) => {
    setProgress((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      return { ...prev, completedLabs: [...prev.completedLabs, labId] };
    });
  }, []);

  const setLastVisitedChapter = useCallback((chapterId: number) => {
    setProgress((prev) =>
      prev.lastVisitedChapter === chapterId ? prev : { ...prev, lastVisitedChapter: chapterId }
    );
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    progress,
    toggleChapterMastered,
    toggleSectionMastered,
    recordQuestionAnswer,
    removeFromWrongBook,
    toggleTemplateBookmark,
    markTemplateMastered,
    markLabCompleted,
    setLastVisitedChapter,
    resetProgress,
  };
}
