import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { EXAM_QUESTIONS } from '../data/questions';
import { EXTRA_SCU_QUESTIONS } from '../data/extraQuestions';
import { ExamQuestion, QuestionBank, QuestionKind, StudyProgressState } from '../types';
import { MathText } from './MathText';
import { NavHintCapsule } from './NavHintCapsule';
import {
  CarouselItem,
  SlidingCardCarousel,
  SlidingCardCarouselHandle,
} from './SlidingCardCarousel';
import {
  scrollToCardsTop,
  useDeckKeyboardNav,
  useResponsiveCardsPerPage,
} from '../hooks/useCardDeckNavigation';

interface PracticeViewProps {
  bank: QuestionBank;
  initialChapterId: number | 'all';
  initialSectionId?: string | null;
  initialOnlyWrong?: boolean;
  progress: StudyProgressState;
  onRecordAnswer: (questionId: string, userAnswer: string, isCorrect: boolean) => void;
  onRemoveFromWrongBook: (questionId: string) => void;
  onJumpToGuide: (chapterId: number, sectionId: string) => void;
  onSwitchBank: () => void;
}

function normalizeFillAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/，/g, ',')
    .replace(/（/g, '(')
    .replace(/）/g, ')');
}

function kindLabel(k: QuestionKind) {
  if (k === 'choice') return '单选题';
  if (k === 'judge') return '判断题';
  return '手算填空';
}

function formatAnswerDisplay(q: ExamQuestion, val: string) {
  if (q.kind === 'judge') {
    return val === 'T' ? '正确 (T)' : val === 'F' ? '错误 (F)' : val;
  }
  return val;
}

interface PracticeQuestionCardProps {
  question: ExamQuestion;
  index: number;
  isExtra: boolean;
  record?: { userAnswer: string; isCorrect: boolean };
  inWrongBook: boolean;
  showAnalysis: boolean;
  fillDraft: string | undefined;
  onChoiceClick: (q: ExamQuestion, key: string) => void;
  onFillSubmit: (q: ExamQuestion, e: React.FormEvent) => void;
  onFillDraftChange: (questionId: string, val: string) => void;
  onExpandAnalysis: (questionId: string) => void;
  onRemoveFromWrongBook: (questionId: string) => void;
  onJumpToGuide: (chapterId: number, sectionId: string) => void;
}

const PracticeQuestionCard: React.FC<PracticeQuestionCardProps> = React.memo(
  ({
    question: q,
    index,
    isExtra,
    record,
    inWrongBook,
    showAnalysis,
    fillDraft,
    onChoiceClick,
    onFillSubmit,
    onFillDraftChange,
    onExpandAnalysis,
    onRemoveFromWrongBook,
    onJumpToGuide,
  }) => {
    return (
      <article
        className={`w-full min-w-0 rounded-2xl border bg-white p-5 sm:p-6 ${
          isExtra ? 'border-[#F0D9C4]' : 'border-[#DCE6F1]'
        }`}
      >
        {/* Quiet Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] text-xs text-[#5D6D7E]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`font-mono font-bold tabular-nums ${
                isExtra ? 'text-[#D35400]' : 'text-[#1B4F72]'
              }`}
            >
              #{String(index + 1).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${isExtra ? 'text-[#D35400]' : 'text-[#1B4F72]'}`}>
              {isExtra ? '讲义外拓展' : '讲义同步'}
            </span>
            <span aria-hidden="true">·</span>
            <span>第 {q.chapterId} 章</span>
            <span aria-hidden="true">·</span>
            <span>{kindLabel(q.kind)}</span>
            {inWrongBook && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#DC2626] font-semibold">错题</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onJumpToGuide(q.chapterId, q.sectionId)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E86C1] hover:text-[#1B4F72] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            回看讲义
          </button>
        </div>

        {/* Source line */}
        <div className="mt-2.5 text-[11px] text-[#64748B]">
          出处：{q.source} · 考点：{q.sectionTitle}
        </div>

        {/* Question Prompt with KaTeX */}
        <h3 className="mt-2.5 text-[15px] font-medium text-[#1E293B] leading-relaxed break-words indent-[2em]">
          <MathText text={q.prompt} />
        </h3>

        {/* Answer Interaction Area */}
        {(q.kind === 'choice' || q.kind === 'judge') && q.options ? (
          <div
            className={`mt-4 grid gap-2.5 ${
              q.kind === 'judge' ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {q.options.map((opt) => {
              const picked = record?.userAnswer === opt.key;
              const isCorrectOpt = opt.key === q.correctAnswer;
              let stateCls =
                'border-[#DCE6F1] bg-[#F8FAFC] hover:border-[#2E86C1] hover:bg-[#EEF5FB] text-[#1E293B]';
              if (record) {
                if (isCorrectOpt) {
                  stateCls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-medium';
                } else if (picked && !isCorrectOpt) {
                  stateCls = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                } else {
                  stateCls = 'border-[#E2E8F0] bg-white text-[#64748B]';
                }
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChoiceClick(q, opt.key)}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-[13.5px] transition-colors cursor-pointer flex items-start gap-2.5 ${stateCls}`}
                >
                  <span className="font-mono font-semibold shrink-0">{opt.key}.</span>
                  <span className="leading-snug min-w-0 break-words">
                    <MathText text={opt.text} />
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={(e) => onFillSubmit(q, e)} className="mt-4 space-y-2.5">
            <input
              type="text"
              value={fillDraft ?? record?.userAnswer ?? ''}
              onChange={(e) => onFillDraftChange(q.id, e.target.value)}
              placeholder={q.placeholder || '输入你的手算答案…'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72] focus:outline-none focus:border-[#2E86C1] focus:bg-white"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isExtra
                    ? 'bg-[#D35400] hover:bg-[#B54700]'
                    : 'bg-[#1B4F72] hover:bg-[#153E5B]'
                }`}
              >
                提交验算
              </button>
              {!showAnalysis && (
                <button
                  type="button"
                  onClick={() => onExpandAnalysis(q.id)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-[#5D6D7E] hover:text-[#1B4F72] cursor-pointer"
                >
                  直接看解析
                </button>
              )}
            </div>
          </form>
        )}

        {/* Result Feedback & Analysis */}
        {showAnalysis && (
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3">
            {record && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className={`inline-flex items-start gap-1.5 text-xs sm:text-sm font-semibold ${
                    record.isCorrect ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {record.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        回答正确！标准答案：{formatAnswerDisplay(q, q.correctAnswer)}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        回答有误（你的作答：{formatAnswerDisplay(q, record.userAnswer)}）· 标准答案：
                        {formatAnswerDisplay(q, q.correctAnswer)}
                      </span>
                    </>
                  )}
                </div>

                {inWrongBook && record.isCorrect && (
                  <button
                    type="button"
                    onClick={() => onRemoveFromWrongBook(q.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    移出错题本
                  </button>
                )}
              </div>
            )}

            <p className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-[13px] text-[#1E293B] leading-relaxed indent-[2em]">
              <span className="font-semibold text-[#1B4F72]">零跳步解析：</span>
              <MathText text={q.analysis} />
            </p>

            {q.pitfall && (
              <div className="rounded-xl bg-[#FEF5EC] border border-[#F5D6B8] px-3.5 py-2.5 text-xs text-[#7C2D12] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D35400] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  <strong>命题避坑：</strong>
                  <MathText text={q.pitfall} />
                </span>
              </div>
            )}
          </div>
        )}
      </article>
    );
  }
);
PracticeQuestionCard.displayName = 'PracticeQuestionCard';

export const PracticeView: React.FC<PracticeViewProps> = ({
  bank,
  initialChapterId,
  initialSectionId,
  initialOnlyWrong,
  progress,
  onRecordAnswer,
  onRemoveFromWrongBook,
  onJumpToGuide,
  onSwitchBank,
}) => {
  const isExtra = bank === 'extra';
  const dataset = isExtra ? EXTRA_SCU_QUESTIONS : EXAM_QUESTIONS;
  const datasetIds = useMemo(() => new Set(dataset.map((q) => q.id)), [dataset]);

  const [chapterFilter, setChapterFilter] = useState<number | 'all'>(initialChapterId);
  const [sectionFilter, setSectionFilter] = useState<string | null>(initialSectionId || null);
  const [kindFilter, setKindFilter] = useState<'all' | QuestionKind>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'unanswered' | 'wrong'>(
    initialOnlyWrong ? 'wrong' : 'all'
  );
  const [fillDrafts, setFillDrafts] = useState<Record<string, string>>({});
  const [expandedAnalysis, setExpandedAnalysis] = useState<Record<string, boolean>>({});
  const [sessionAnsweredIds, setSessionAnsweredIds] = useState<string[]>([]);
  const [startIdx, setStartIdx] = useState(0);

  const cardsAnchorRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<SlidingCardCarouselHandle | null>(null);
  const renderSpreadSnapshotRef = useRef<() => React.ReactNode>(() => null);
  const cardsPerPage = useResponsiveCardsPerPage(1200);

  useEffect(() => {
    setChapterFilter(initialChapterId);
    setSectionFilter(initialSectionId || null);
    setKindFilter('all');
    if (initialOnlyWrong) {
      setScopeFilter('wrong');
    } else {
      setScopeFilter('all');
    }
    setSessionAnsweredIds([]);
    setStartIdx(0);
  }, [bank, initialChapterId, initialSectionId, initialOnlyWrong]);

  const wrongIdSet = useMemo(() => new Set(progress.wrongQuestionIds), [progress.wrongQuestionIds]);
  const sessionAnsweredSet = useMemo(() => new Set(sessionAnsweredIds), [sessionAnsweredIds]);

  const bankWrongIds = useMemo(
    () => progress.wrongQuestionIds.filter((id) => datasetIds.has(id)),
    [progress.wrongQuestionIds, datasetIds]
  );

  const bankAnswered = useMemo(
    () =>
      Object.entries(progress.answeredQuestions).filter(([id]) => datasetIds.has(id)),
    [progress.answeredQuestions, datasetIds]
  );

  const totalAnswered = bankAnswered.length;
  const totalCorrect = bankAnswered.filter(([, r]) => r.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const filteredQuestions = useMemo(() => {
    return dataset.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (sectionFilter && q.sectionId !== sectionFilter) return false;
      if (kindFilter !== 'all' && q.kind !== kindFilter) return false;
      if (scopeFilter === 'wrong' && !wrongIdSet.has(q.id)) return false;
      if (
        scopeFilter === 'unanswered' &&
        progress.answeredQuestions[q.id] &&
        !sessionAnsweredSet.has(q.id)
      ) {
        return false;
      }
      return true;
    });
  }, [
    dataset,
    chapterFilter,
    sectionFilter,
    kindFilter,
    scopeFilter,
    wrongIdSet,
    progress.answeredQuestions,
    sessionAnsweredSet,
  ]);

  const maxStartIdx = Math.max(0, filteredQuestions.length - cardsPerPage);

  useEffect(() => {
    setStartIdx(0);
    setSessionAnsweredIds([]);
  }, [chapterFilter, sectionFilter, kindFilter, scopeFilter, bank]);

  useEffect(() => {
    setStartIdx((prev) => Math.min(prev, maxStartIdx));
  }, [maxStartIdx]);

  const alignToCardsTop = useCallback(() => {
    scrollToCardsTop(cardsAnchorRef.current, 10);
  }, []);

  const navigateToStartIdx = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(targetIdx, maxStartIdx));
      if (clamped === startIdx) {
        alignToCardsTop();
        return;
      }
      const diff = clamped - startIdx;
      if (diff === 1) {
        carouselRef.current?.prepareStep(1);
      } else if (diff === -1) {
        carouselRef.current?.prepareStep(-1);
      } else {
        carouselRef.current?.prepareSpread(diff > 0 ? 1 : -1, renderSpreadSnapshotRef.current());
      }
      setStartIdx(clamped);
      alignToCardsTop();
    },
    [maxStartIdx, startIdx, alignToCardsTop]
  );

  const switchChapterFilterAnimated = useCallback(
    (nextChapter: number | 'all') => {
      if (nextChapter === chapterFilter) return;
      const curNum = chapterFilter === 'all' ? 0 : chapterFilter;
      const nextNum = nextChapter === 'all' ? 0 : nextChapter;
      const dir: 1 | -1 = nextNum >= curNum ? 1 : -1;

      const nextHasQuestions = dataset.some((q) => {
        if (nextChapter !== 'all' && q.chapterId !== nextChapter) return false;
        if (kindFilter !== 'all' && q.kind !== kindFilter) return false;
        if (scopeFilter === 'wrong' && !wrongIdSet.has(q.id)) return false;
        if (scopeFilter === 'unanswered' && progress.answeredQuestions[q.id]) return false;
        return true;
      });

      if (filteredQuestions.length > 0 && nextHasQuestions) {
        carouselRef.current?.prepareSpread(dir, renderSpreadSnapshotRef.current());
      }
      setChapterFilter(nextChapter);
      setSectionFilter(null);
      setSessionAnsweredIds([]);
      setStartIdx(0);
    },
    [
      chapterFilter,
      dataset,
      kindFilter,
      scopeFilter,
      wrongIdSet,
      progress.answeredQuestions,
      filteredQuestions.length,
    ]
  );

  const goPrev = useCallback(() => {
    if (startIdx > 0) {
      carouselRef.current?.prepareStep(-1);
      setStartIdx((s) => Math.max(0, s - 1));
      alignToCardsTop();
    }
  }, [startIdx, alignToCardsTop]);

  const goNext = useCallback(() => {
    if (startIdx < maxStartIdx) {
      carouselRef.current?.prepareStep(1);
      setStartIdx((s) => Math.min(maxStartIdx, s + 1));
      alignToCardsTop();
    }
  }, [startIdx, maxStartIdx, alignToCardsTop]);

  const handleSwipePrev = useCallback(() => {
    if (startIdx > 0) {
      setStartIdx((s) => Math.max(0, s - 1));
      alignToCardsTop();
    }
  }, [startIdx, alignToCardsTop]);

  const handleSwipeNext = useCallback(() => {
    if (startIdx < maxStartIdx) {
      setStartIdx((s) => Math.min(maxStartIdx, s + 1));
      alignToCardsTop();
    }
  }, [startIdx, maxStartIdx, alignToCardsTop]);

  useDeckKeyboardNav({
    onPrev: goPrev,
    onNext: goNext,
    enabled: filteredQuestions.length > 0,
  });

  const handleChoiceClick = useCallback(
    (q: ExamQuestion, key: string) => {
      const isCorrect = key === q.correctAnswer;
      setSessionAnsweredIds((prev) => (prev.includes(q.id) ? prev : [...prev, q.id]));
      onRecordAnswer(q.id, key, isCorrect);
      setExpandedAnalysis((prev) => ({ ...prev, [q.id]: true }));
    },
    [onRecordAnswer]
  );

  const fillDraftsRef = useRef(fillDrafts);
  fillDraftsRef.current = fillDrafts;

  const handleFillSubmit = useCallback(
    (q: ExamQuestion, e: React.FormEvent) => {
      e.preventDefault();
      const raw = (fillDraftsRef.current[q.id] || '').trim();
      if (!raw) return;
      const norm = normalizeFillAnswer(raw);
      const accepted = [q.correctAnswer, ...(q.acceptedAnswers || [])].map(normalizeFillAnswer);
      const isCorrect = accepted.includes(norm);
      setSessionAnsweredIds((prev) => (prev.includes(q.id) ? prev : [...prev, q.id]));
      onRecordAnswer(q.id, raw, isCorrect);
      setExpandedAnalysis((prev) => ({ ...prev, [q.id]: true }));
    },
    [onRecordAnswer]
  );

  const handleFillDraftChange = useCallback((questionId: string, val: string) => {
    setFillDrafts((prev) => ({ ...prev, [questionId]: val }));
  }, []);

  const handleExpandAnalysis = useCallback((questionId: string) => {
    setExpandedAnalysis((prev) => ({ ...prev, [questionId]: true }));
  }, []);

  const visibleQuestions = useMemo(
    () => filteredQuestions.slice(startIdx, startIdx + cardsPerPage),
    [filteredQuestions, startIdx, cardsPerPage]
  );

  const displayRange =
    visibleQuestions.length > 1
      ? `${startIdx + 1}–${startIdx + visibleQuestions.length}`
      : `${startIdx + 1}`;

  const renderQuestionNode = useCallback(
    (q: ExamQuestion, index: number) => {
      const record = progress.answeredQuestions[q.id];
      return (
        <PracticeQuestionCard
          question={q}
          index={index}
          isExtra={isExtra}
          record={record}
          inWrongBook={wrongIdSet.has(q.id)}
          showAnalysis={Boolean(expandedAnalysis[q.id] || record)}
          fillDraft={fillDrafts[q.id]}
          onChoiceClick={handleChoiceClick}
          onFillSubmit={handleFillSubmit}
          onFillDraftChange={handleFillDraftChange}
          onExpandAnalysis={handleExpandAnalysis}
          onRemoveFromWrongBook={onRemoveFromWrongBook}
          onJumpToGuide={onJumpToGuide}
        />
      );
    },
    [
      progress.answeredQuestions,
      isExtra,
      wrongIdSet,
      expandedAnalysis,
      fillDrafts,
      handleChoiceClick,
      handleFillSubmit,
      handleFillDraftChange,
      handleExpandAnalysis,
      onRemoveFromWrongBook,
      onJumpToGuide,
    ]
  );

  // Unified flat track items with STABLE keys -> zero remounts on step!
  const carouselItems = useMemo<CarouselItem[]>(() => {
    const list: CarouselItem[] = [];
    if (startIdx > 0) {
      const prevQ = filteredQuestions[startIdx - 1];
      if (prevQ) {
        list.push({
          key: prevQ.id,
          role: 'prev',
          node: renderQuestionNode(prevQ, startIdx - 1),
        });
      }
    }
    visibleQuestions.forEach((q, localIdx) => {
      list.push({
        key: q.id,
        role: 'visible',
        node: renderQuestionNode(q, startIdx + localIdx),
      });
    });
    if (startIdx + cardsPerPage < filteredQuestions.length) {
      const nextIdx = startIdx + cardsPerPage;
      const nextQ = filteredQuestions[nextIdx];
      if (nextQ) {
        list.push({
          key: nextQ.id,
          role: 'next',
          node: renderQuestionNode(nextQ, nextIdx),
        });
      }
    }
    return list;
  }, [filteredQuestions, startIdx, cardsPerPage, visibleQuestions, renderQuestionNode]);

  renderSpreadSnapshotRef.current = () => (
    <div
      className={
        cardsPerPage === 2
          ? 'grid grid-cols-2 gap-6 items-start'
          : 'flex justify-center items-start'
      }
    >
      {visibleQuestions.map((q, localIdx) => (
        <React.Fragment key={`snap-${q.id}`}>
          {renderQuestionNode(q, startIdx + localIdx)}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1220px] px-4 sm:px-6 py-6">
      {/* Physically Distinct Bank Identity Banner */}
      <div
        className={`mb-5 rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
          isExtra
            ? 'bg-[#FEF5EC] border-[#F5D6B8]'
            : 'bg-[#EEF5FB] border-[#C5D6E8]'
        }`}
      >
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className={isExtra ? 'text-[#D35400]' : 'text-[#1B4F72]'}>
              {isExtra ? '独立拓展题库 · 讲义外额外真题' : '课程核心题库 · 讲义与考题汇编同步'}
            </span>
            <span className="text-[#94A3B8]" aria-hidden="true">·</span>
            <span className="text-[#5D6D7E] tabular-nums">共 {dataset.length} 题</span>
          </div>
          <h1
            className={`text-xl sm:text-2xl font-bold ${
              isExtra ? 'text-[#9A3412]' : 'text-[#1B4F72]'
            }`}
          >
            {isExtra
              ? '讲义外拓展真题库（SCU 历年期末补充）'
              : '讲义同步刷题（按章核心单选与填空）'}
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed indent-[2em]">
            {isExtra
              ? '本题库物理独立于课堂讲义，参考 SCU 计算机学院历年复习资料扩充（20 单选 + 15 判断 + 10 手算大题），采用固定宽度卡片组刷题。'
              : '严格同步《全量期末复习讲义（v3）》与《按章考题分析汇编（v2）》原题，与拓展题库完全分离，答错自动收录本库错题本。'}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-[#475569]">
            <span>
              已答{' '}
              <strong className={isExtra ? 'text-[#D35400]' : 'text-[#1B4F72]'}>
                {totalAnswered}
              </strong>{' '}
              / {dataset.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              正确率 <strong className="text-[#059669]">{accuracy}%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              错题 <strong className="text-[#D35400]">{bankWrongIds.length}</strong> 题
            </span>
          </div>
          <button
            type="button"
            onClick={onSwitchBank}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isExtra
                ? 'bg-white border border-[#C5D6E8] text-[#1B4F72] hover:bg-[#EEF5FB]'
                : 'bg-[#D35400] text-white hover:bg-[#B54700]'
            }`}
          >
            {isExtra ? (
              <>
                <BookOpen className="w-3.5 h-3.5" />
                返回讲义同步题库（{EXAM_QUESTIONS.length} 题）
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" />
                前往讲义外拓展真题（{EXTRA_SCU_QUESTIONS.length} 题）
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter & Quick Question Index Bar */}
      <div className="mb-6 rounded-2xl border border-[#DCE6F1] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Scope Tabs */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-xl">
            {[
              { id: 'all', label: `全部 (${dataset.length})` },
              { id: 'unanswered', label: '未做题目' },
              { id: 'wrong', label: `本库错题 (${bankWrongIds.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScopeFilter(item.id as 'all' | 'unanswered' | 'wrong')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  scopeFilter === item.id
                    ? isExtra
                      ? 'bg-white text-[#D35400] shadow-xs font-semibold'
                      : 'bg-white text-[#1B4F72] shadow-xs font-semibold'
                    : 'text-[#5D6D7E] hover:text-[#1B4F72]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Kind Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F8FAFC] border border-[#DCE6F1] rounded-xl">
            {(isExtra
              ? [
                  { id: 'all', label: '全部题型' },
                  { id: 'choice', label: '单选题' },
                  { id: 'judge', label: '判断题' },
                  { id: 'fill', label: '手算大题' },
                ]
              : [
                  { id: 'all', label: '全部题型' },
                  { id: 'choice', label: '单选题' },
                  { id: 'fill', label: '手算填空' },
                ]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setKindFilter(item.id as 'all' | QuestionKind)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  kindFilter === item.id
                    ? isExtra
                      ? 'bg-[#D35400] text-white'
                      : 'bg-[#1B4F72] text-white'
                    : 'text-[#5D6D7E] hover:text-[#1B4F72]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chapter Quick Selector */}
        <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => switchChapterFilterAnimated('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              chapterFilter === 'all'
                ? isExtra
                  ? 'bg-[#D35400] text-white'
                  : 'bg-[#1B4F72] text-white'
                : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF5FB] hover:text-[#1B4F72]'
            }`}
          >
            全部 10 章
          </button>
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => switchChapterFilterAnimated(ch.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                chapterFilter === ch.id
                  ? isExtra
                    ? 'bg-[#D35400] text-white'
                    : 'bg-[#1B4F72] text-white'
                  : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF5FB] hover:text-[#1B4F72]'
              }`}
            >
              第 {ch.id} 章 {ch.title}
            </button>
          ))}
        </div>

        {sectionFilter && (
          <div className="flex items-center justify-between text-xs bg-[#EEF5FB] text-[#1B4F72] px-3 py-2 rounded-xl">
            <span>当前已精准联动筛选至指定讲义小节配套真题</span>
            <button
              type="button"
              onClick={() => setSectionFilter(null)}
              className="font-semibold underline cursor-pointer"
            >
              查看本章全部题目
            </button>
          </div>
        )}

        {/* Clickable Question Number Quick-Jump Strip */}
        {filteredQuestions.length > 0 && (
          <div className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full py-0.5">
              <span className="text-[11px] font-medium text-[#5D6D7E] shrink-0 mr-1">
                题卡速览：
              </span>
              {filteredQuestions.map((q, idx) => {
                const rec = progress.answeredQuestions[q.id];
                const isVisible = idx >= startIdx && idx < startIdx + cardsPerPage;
                let cls = 'bg-[#F8FAFC] text-[#475569] border-[#DCE6F1] hover:border-[#2E86C1]';
                if (rec) {
                  cls = rec.isCorrect
                    ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                    : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
                }
                if (isVisible) {
                  cls += isExtra
                    ? ' ring-2 ring-[#D35400] font-bold'
                    : ' ring-2 ring-[#1B4F72] font-bold';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigateToStartIdx(idx)}
                    className={`w-7 h-7 rounded-lg border text-[11px] font-mono tabular-nums flex items-center justify-center shrink-0 transition-all cursor-pointer ${cls}`}
                    aria-label={`跳至第 ${idx + 1} 题`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] text-[#5D6D7E] tabular-nums shrink-0">
              第 {displayRange} 题 / 共 {filteredQuestions.length} 题 · {cardsPerPage === 2 ? '双题卡' : '单题卡'}
            </span>
          </div>
        )}
      </div>

      {/* Top Dismissible Operation Hint Capsule */}
      <NavHintCapsule
        desktopText="方向键逐题平移，切章整组滑动"
        mobileText="手机 / 平板端可随手指左右滑屏切题（一次移动一题）"
        className="mb-4 max-w-[1140px] mx-auto"
      />

      {/* Zero-Remount GPU Sliding Question Carousel */}
      {filteredQuestions.length === 0 ? (
        <div className="max-w-[556px] mx-auto rounded-2xl border border-[#DCE6F1] bg-white py-14 px-6 text-center">
          <p className="text-base font-semibold text-[#1B4F72]">
            {scopeFilter === 'wrong'
              ? isExtra
                ? '拓展真题错题本目前为空，表现优秀！'
                : '讲义同步错题本目前为空，继续保持！'
              : '当前筛选条件下暂无符合的题目'}
          </p>
          <p className="mt-1.5 text-sm text-[#5D6D7E]">
            可以切换章节或重置筛选条件继续刷题。
          </p>
          <button
            type="button"
            onClick={() => {
              setChapterFilter('all');
              setSectionFilter(null);
              setKindFilter('all');
              setScopeFilter('all');
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重置筛选
          </button>
        </div>
      ) : (
        <div ref={cardsAnchorRef}>
          <SlidingCardCarousel
            ref={carouselRef}
            visibleCount={cardsPerPage}
            gapPx={24}
            className={cardsPerPage === 2 ? 'max-w-[1140px] mx-auto' : 'max-w-[556px] mx-auto'}
            positionKey={`${bank}-${chapterFilter}-${kindFilter}-${scopeFilter}-${startIdx}-${cardsPerPage}`}
            items={carouselItems}
            canGoPrev={startIdx > 0}
            canGoNext={startIdx < maxStartIdx}
            onSwipePrev={handleSwipePrev}
            onSwipeNext={handleSwipeNext}
          />

          {/* Bottom Deck Controls */}
          <div className="mt-7 max-w-[1140px] mx-auto space-y-3">
            <div className="rounded-2xl border border-[#DCE6F1] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={startIdx <= 0}
                onClick={goPrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#DCE6F1] bg-[#F8FAFC] text-[#1B4F72] hover:bg-[#EEF5FB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>上一题</span>
              </button>

              <div className="text-xs font-mono text-[#5D6D7E] tabular-nums">
                当前显示第 {displayRange} 题 / 共 {filteredQuestions.length} 题
              </div>

              <button
                type="button"
                disabled={startIdx >= maxStartIdx}
                onClick={goNext}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                  isExtra
                    ? 'bg-[#D35400] hover:bg-[#B54700]'
                    : 'bg-[#1B4F72] hover:bg-[#153E5B]'
                }`}
              >
                <span>下一题</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Progression Footer Banner */}
      {!isExtra && filteredQuestions.length > 0 && (
        <div className="mt-7 max-w-[1140px] mx-auto rounded-2xl border border-[#F5D6B8] bg-[#FEF5EC] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-[#9A3412]">
              刷完讲义核心题了？进入「讲义外拓展真题库」检验真本领
            </div>
            <p className="text-xs text-[#7C2D12] mt-1 leading-relaxed indent-[2em]">
              独立收录 45 道 SCU 历年数据结构单选、判断与手算大题，不与讲义核心题混淆，专供二轮拔高冲刺。
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchBank}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#D35400] text-white hover:bg-[#B54700] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            前往拓展真题（45 题）
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
