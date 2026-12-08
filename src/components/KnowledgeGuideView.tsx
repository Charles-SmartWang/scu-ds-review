import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Compass,
  Crosshair,
  ListChecks,
  PlayCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { EXAM_QUESTIONS } from '../data/questions';
import { EXTRA_SCU_QUESTIONS } from '../data/extraQuestions';
import { ALGORITHM_TEMPLATES } from '../data/templates';
import { KnowledgeSection, LabId, StudyProgressState } from '../types';
import { MathFormula, MathText, SectionJumpProvider } from './MathText';
import { InlineAlgoDemo } from './InlineAlgoDemo';
import { StaticDiagramFigure } from './diagrams/StaticDiagramFigure';
import { NavHintCapsule } from './NavHintCapsule';
import {
  useDeckGestures,
  useResponsiveCardsPerPage,
} from '../hooks/useCardDeckNavigation';

interface KnowledgeGuideViewProps {
  selectedChapterId: number;
  focusSectionId: string | null;
  progress: StudyProgressState;
  onSelectChapter: (chapterId: number) => void;
  onJumpToSection: (chapterId: number, sectionId?: string) => void;
  onToggleChapterMastered: (chapterId: number) => void;
  onToggleSectionMastered: (sectionId: string) => void;
  onJumpToPractice: (chapterId: number, sectionId?: string) => void;
  onJumpToExtraPractice: (chapterId: number) => void;
  onJumpToTemplate: (templateId: string) => void;
  onMarkLabCompleted: (labId: LabId) => void;
  onClearFocusSection: () => void;
}

type DeckCard =
  | { kind: 'overview'; id: string; label: string }
  | { kind: 'section'; id: string; label: string; section: KnowledgeSection }
  | {
      kind: 'demo';
      id: string;
      label: string;
      labId: LabId;
      demoTitle: string;
      sectionTitle: string;
    }
  | { kind: 'summary'; id: string; label: string };

export const KnowledgeGuideView: React.FC<KnowledgeGuideViewProps> = ({
  selectedChapterId,
  focusSectionId,
  progress,
  onSelectChapter,
  onJumpToSection,
  onToggleChapterMastered,
  onToggleSectionMastered,
  onJumpToPractice,
  onJumpToExtraPractice,
  onJumpToTemplate,
  onMarkLabCompleted,
  onClearFocusSection,
}) => {
  const [showExamOverview, setShowExamOverview] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);
  const deckTopRef = useRef<HTMLDivElement | null>(null);

  const cardsPerPage = useResponsiveCardsPerPage(1200);

  const chapter = CHAPTERS.find((c) => c.id === selectedChapterId) ?? CHAPTERS[0];
  const nextChapter = CHAPTERS.find((c) => c.id === chapter.id + 1) ?? null;
  const prevChapter = CHAPTERS.find((c) => c.id === chapter.id - 1) ?? null;

  const chapterQuestions = useMemo(
    () => EXAM_QUESTIONS.filter((q) => q.chapterId === chapter.id),
    [chapter.id]
  );
  const chapterExtraQuestions = useMemo(
    () => EXTRA_SCU_QUESTIONS.filter((q) => q.chapterId === chapter.id),
    [chapter.id]
  );
  const chapterAnsweredRight = useMemo(
    () =>
      chapterQuestions.filter((q) => progress.answeredQuestions[q.id]?.isCorrect).length,
    [chapterQuestions, progress.answeredQuestions]
  );
  const isChapterMastered = progress.masteredChapters.includes(chapter.id);

  // Build ordered fixed-width card deck for the active chapter
  const deckCards = useMemo<DeckCard[]>(() => {
    const cards: DeckCard[] = [
      {
        kind: 'overview',
        id: `overview-ch-${chapter.id}`,
        label: '本章考情与导航',
      },
    ];

    chapter.sections.forEach((sec) => {
      cards.push({
        kind: 'section',
        id: sec.id,
        label: sec.title,
        section: sec,
      });

      if (sec.linkedLabId) {
        cards.push({
          kind: 'demo',
          id: `demo-${sec.id}`,
          label: sec.linkedLabLabel || '离线动画演示',
          labId: sec.linkedLabId,
          demoTitle: sec.linkedLabLabel || '算法离线交互动画演示',
          sectionTitle: sec.title,
        });
      }
    });

    cards.push({
      kind: 'summary',
      id: `summary-ch-${chapter.id}`,
      label: '考前避坑与切章',
    });

    return cards;
  }, [chapter]);

  const totalPages = Math.max(1, Math.ceil(deckCards.length / cardsPerPage));

  // Reset to page 0 when chapter changes (unless jumping directly to a specific section)
  useEffect(() => {
    if (!focusSectionId) {
      setPageIndex(0);
    }
  }, [chapter.id, focusSectionId]);

  // Clamp pageIndex when responsive breakpoint changes (1 <-> 2 cards per page)
  useEffect(() => {
    setPageIndex((prev) => Math.min(prev, Math.max(0, totalPages - 1)));
  }, [totalPages]);

  const scrollCardIntoFocus = useCallback((cardId: string) => {
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const el = document.getElementById(cardId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (deckTopRef.current) {
          const rect = deckTopRef.current.getBoundingClientRect();
          window.scrollTo({
            top: Math.max(0, window.scrollY + rect.top - 80),
            behavior: 'smooth',
          });
        }
      }, 60);
    });
  }, []);

  // Jump straight to the page containing focusSectionId and smoothly scroll/focus the target card
  useEffect(() => {
    if (!focusSectionId) return;
    const idx = deckCards.findIndex((c) => c.id === focusSectionId);
    if (idx !== -1) {
      setPageIndex(Math.floor(idx / cardsPerPage));
      setHighlightedCardId(focusSectionId);
      scrollCardIntoFocus(focusSectionId);
      const timer = window.setTimeout(() => {
        setHighlightedCardId(null);
        onClearFocusSection();
      }, 2800);
      return () => window.clearTimeout(timer);
    }
    onClearFocusSection();
  }, [focusSectionId, deckCards, cardsPerPage, onClearFocusSection, scrollCardIntoFocus]);

  const scrollToDeckTop = useCallback(() => {
    if (deckTopRef.current) {
      const rect = deckTopRef.current.getBoundingClientRect();
      if (rect.top < 72) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 80),
          behavior: 'smooth',
        });
      }
    }
  }, []);

  const jumpToCardById = useCallback(
    (cardId: string) => {
      const idx = deckCards.findIndex((c) => c.id === cardId);
      if (idx === -1) return;
      setPageIndex(Math.floor(idx / cardsPerPage));
      setHighlightedCardId(cardId);
      scrollCardIntoFocus(cardId);
      window.setTimeout(() => setHighlightedCardId(null), 2400);
    },
    [deckCards, cardsPerPage, scrollCardIntoFocus]
  );

  const handleInlineSectionJump = useCallback(
    (targetSectionId: string) => {
      const localIdx = deckCards.findIndex((c) => c.id === targetSectionId);
      if (localIdx !== -1) {
        jumpToCardById(targetSectionId);
        return;
      }
      const targetChapter = CHAPTERS.find((ch) =>
        ch.sections.some((sec) => sec.id === targetSectionId)
      );
      if (targetChapter) {
        onJumpToSection(targetChapter.id, targetSectionId);
      }
    },
    [deckCards, jumpToCardById, onJumpToSection]
  );

  const jumpToLabCard = useCallback(
    (labId: LabId) => {
      const idx = deckCards.findIndex((c) => c.kind === 'demo' && c.labId === labId);
      if (idx === -1) return;
      const target = deckCards[idx];
      setPageIndex(Math.floor(idx / cardsPerPage));
      setHighlightedCardId(target.id);
      scrollCardIntoFocus(target.id);
      window.setTimeout(() => setHighlightedCardId(null), 2200);
    },
    [deckCards, cardsPerPage, scrollCardIntoFocus]
  );

  const goNext = useCallback(() => {
    if (pageIndex < totalPages - 1) {
      setPageIndex((p) => p + 1);
      scrollToDeckTop();
    } else if (nextChapter) {
      onSelectChapter(nextChapter.id);
    }
  }, [pageIndex, totalPages, nextChapter, onSelectChapter, scrollToDeckTop]);

  const goPrev = useCallback(() => {
    if (pageIndex > 0) {
      setPageIndex((p) => p - 1);
      scrollToDeckTop();
    } else if (prevChapter) {
      onSelectChapter(prevChapter.id);
    }
  }, [pageIndex, prevChapter, onSelectChapter, scrollToDeckTop]);

  const { onTouchStart, onTouchEnd } = useDeckGestures({
    onPrev: goPrev,
    onNext: goNext,
    enabled: true,
  });

  const startIdx = pageIndex * cardsPerPage;
  const visibleCards = deckCards.slice(startIdx, startIdx + cardsPerPage);
  const displayRange =
    visibleCards.length > 1
      ? `${startIdx + 1}–${startIdx + visibleCards.length}`
      : `${startIdx + 1}`;

  return (
    <div className="mx-auto max-w-[1220px] px-4 sm:px-6 py-6">
      {/* Compact Top Exam Blueprint + 10-Chapter Horizontal Strip */}
      <div className="mb-6 rounded-2xl border border-[#DCE6F1] bg-white p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
            <span className="font-semibold text-[#1B4F72]">全书 10 章知识卡片</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
            <span className="tabular-nums text-[#5D6D7E]">
              已掌握 <strong className="text-[#1B4F72]">{progress.masteredChapters.length}</strong> / 10 章
            </span>
            <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="hidden sm:inline tabular-nums text-[#5D6D7E]">
              满分 100：单选 30 · 应用 48 · 编程 12 · 探索 10
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowExamOverview((v) => !v)}
            className="text-xs font-medium text-[#2E86C1] hover:text-[#1B4F72] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showExamOverview ? '收起冲刺策略' : '查看 95+ 梯队策略'}
          </button>
        </div>

        {showExamOverview && (
          <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#334155]">
            <div className="rounded-xl bg-[#FEF5EC] border border-[#F5D6B8] p-3.5">
              <div className="font-semibold text-[#D35400] mb-1">第一梯队 · 压轴大题核心（第 6–9 章）</div>
              <p className="leading-relaxed text-[#475569] indent-[2em]">
                占应用与编程 75%+：二叉树还原/线索/哈夫曼、图四大算法、BST/AVL/B树/散列 ASL、五大排序手算。
              </p>
            </div>
            <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] p-3.5">
              <div className="font-semibold text-[#1B4F72] mb-1">第二梯队 · 高频计算主力（第 2–5 章）</div>
              <p className="leading-relaxed text-[#475569] indent-[2em]">
                单选主力 + 1–2 道大题：链表手写算法、出栈序列与表达式、循环队列、KMP next、数组映射与稀疏矩阵。
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#DCE6F1] p-3.5">
              <div className="font-semibold text-[#1E293B] mb-1">第三梯队 · 概念与拔高（第 1、10 章）</div>
              <p className="leading-relaxed text-[#475569] indent-[2em]">
                基础概念必拿分（逻辑 vs 物理、渐进界）及探索题建模素材（缓冲池 LRU、置换选择排序 2M、B+ 树）。
              </p>
            </div>
          </div>
        )}

        {/* 10-Chapter Scrollable / Wrapped Horizontal Selector */}
        <nav
          aria-label="章节切换"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-0.5"
        >
          {CHAPTERS.map((ch) => {
            const active = ch.id === chapter.id;
            const mastered = progress.masteredChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B4F72] text-white border-[#1B4F72] shadow-xs'
                    : 'bg-[#F8FAFC] text-[#334155] border-[#DCE6F1] hover:border-[#2E86C1] hover:bg-[#EEF5FB] hover:text-[#1B4F72]'
                }`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#AED6F1]' : ch.tier === 1 ? 'text-[#D35400] font-semibold' : 'text-[#5D6D7E]'
                  }`}
                >
                  {String(ch.id).padStart(2, '0')}
                </span>
                <span>{ch.title}</span>
                {mastered && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#6EE7B7]' : 'text-[#059669]'}`}
                    aria-label="已掌握"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Current Chapter Card Quick-Jump Strip */}
        <div
          ref={deckTopRef}
          className="pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            <span className="text-[#5D6D7E] font-medium shrink-0 mr-1">
              {chapter.code} 卡片目录：
            </span>
            {deckCards.map((c, idx) => {
              const isVisible = idx >= startIdx && idx < startIdx + cardsPerPage;
              const isDemo = c.kind === 'demo';
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setPageIndex(Math.floor(idx / cardsPerPage));
                    scrollToDeckTop();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isVisible
                      ? isDemo
                        ? 'bg-[#D35400] text-white'
                        : 'bg-[#EEF5FB] text-[#1B4F72] ring-1 ring-[#1B4F72]/35 font-semibold'
                      : isDemo
                        ? 'bg-[#FEF5EC] text-[#D35400] hover:bg-[#FDEBD6]'
                        : 'text-[#5D6D7E] hover:bg-[#F1F5F9] hover:text-[#1B4F72]'
                  }`}
                >
                  {isDemo && '▶ '}
                  {idx + 1}. {c.label.replace(/^\d+\.\d+\s*/, '').slice(0, 10)}
                  {c.label.replace(/^\d+\.\d+\s*/, '').length > 10 ? '…' : ''}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-[#5D6D7E] tabular-nums shrink-0">
            第 {displayRange} 张 / 共 {deckCards.length} 张 · {cardsPerPage === 2 ? '双卡并排' : '单卡阅读'}
          </span>
        </div>
      </div>

      {/* Top Dismissible Operation Hint Capsule */}
      <NavHintCapsule
        desktopText="方向键翻页与切换下一章"
        mobileText="手机 / 平板端可左右滑屏切卡（宽屏双卡，窄屏单卡）"
        className="mb-4 max-w-[1140px] mx-auto"
      />

      {/* Fixed-Width Responsive 1-Card / 2-Card Reading Deck (Supports Swipe & Arrow Keys) */}
      <SectionJumpProvider onJumpToSection={handleInlineSectionJump}>
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="touch-pan-y select-text"
      >
        <motion.div
          key={`${chapter.id}-${pageIndex}-${cardsPerPage}`}
          initial={{ opacity: 0.35, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className={
            cardsPerPage === 2
              ? 'grid grid-cols-2 gap-6 items-start max-w-[1140px] mx-auto'
              : 'flex justify-center'
          }
        >
          {visibleCards.map((card, localIdx) => {
            const globalIndex = startIdx + localIdx;
            const isHighlighted = highlightedCardId === card.id;

            /* ---------- 1. Chapter Overview Card ---------- */
            if (card.kind === 'overview') {
              return (
                <article
                  key={card.id}
                  className={`w-full max-w-[556px] min-w-0 rounded-2xl border bg-white p-5 sm:p-6 transition-all ${
                    isHighlighted
                      ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                      : 'border-[#DCE6F1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-[#5D6D7E] mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#1B4F72] tabular-nums">
                        {String(globalIndex + 1).padStart(2, '0')} / {String(deckCards.length).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={chapter.tier === 1 ? 'text-[#D35400] font-semibold' : ''}>
                        {chapter.tierLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleChapterMastered(chapter.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isChapterMastered
                          ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                          : 'bg-white border-[#DCE6F1] text-[#475569] hover:border-[#2E86C1] hover:text-[#1B4F72]'
                      }`}
                    >
                      {isChapterMastered ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      {isChapterMastered ? '本章已掌握' : '标记本章已掌握'}
                    </button>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1B4F72] leading-snug">
                    {chapter.code}：{chapter.title}
                  </h1>

                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#334155] indent-[2em]">
                    <MathText text={chapter.intro} />
                  </p>

                  {/* Structured Exam Profile */}
                  <div className="mt-5 space-y-3 rounded-xl bg-[#F8FAFC] border border-[#DCE6F1] p-4 text-[13px]">
                    <div>
                      <div className="text-xs font-semibold text-[#1B4F72] mb-0.5">常考题型</div>
                      <p className="text-[#475569] leading-relaxed indent-[2em]">
                        <MathText text={chapter.examProfile.questionTypes} />
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#E2E8F0]">
                      <div className="text-xs font-semibold text-[#1B4F72] mb-0.5">核心考向</div>
                      <p className="text-[#475569] leading-relaxed indent-[2em]">
                        <MathText text={chapter.examProfile.focusAreas} />
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-[#E2E8F0]">
                      <div className="text-xs font-semibold text-[#D35400] mb-0.5">高分策略</div>
                      <p className="text-[#475569] leading-relaxed indent-[2em]">
                        <MathText text={chapter.examProfile.scoreHint} />
                      </p>
                    </div>
                  </div>

                  {/* Embedded Demos & Templates Quick Links */}
                  {(chapter.recommendedLabs.length > 0 || chapter.recommendedTemplates.length > 0) && (
                    <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-2.5">
                      <div className="text-xs font-semibold text-[#5D6D7E]">本章内嵌动画与算法模板</div>
                      <div className="flex flex-wrap gap-2">
                        {chapter.recommendedLabs.map((lab) => (
                          <button
                            key={lab.id}
                            type="button"
                            onClick={() => jumpToLabCard(lab.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>{lab.label}</span>
                          </button>
                        ))}
                        {chapter.recommendedTemplates.slice(0, 3).map((tplId) => {
                          const tpl = ALGORITHM_TEMPLATES.find((t) => t.id === tplId);
                          if (!tpl) return null;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => onJumpToTemplate(tpl.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#EEF5FB] text-[#1B4F72] border border-[#C5D6E8] hover:bg-[#E1EEF9] transition-colors cursor-pointer"
                            >
                              <Code2 className="w-3.5 h-3.5" />
                              <span>
                                模板：{tpl.title.slice(0, 12)}
                                {tpl.title.length > 12 ? '…' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Practice Linkage Footer */}
                  <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onJumpToPractice(chapter.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors cursor-pointer"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      <span>
                        讲义刷题（{chapterAnsweredRight}/{chapterQuestions.length}）
                      </span>
                    </button>
                    {chapterExtraQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onJumpToExtraPractice(chapter.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>拓展真题（{chapterExtraQuestions.length}）</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            }

            /* ---------- 2. Knowledge Section Card ---------- */
            if (card.kind === 'section') {
              const sec = card.section;
              const secMastered = progress.masteredSections.includes(sec.id);
              const secQuestions = EXAM_QUESTIONS.filter((q) => q.sectionId === sec.id);
              const demoCardId = sec.linkedLabId ? `demo-${sec.id}` : null;
              const isDemoVisibleAlongside =
                demoCardId !== null && visibleCards.some((vc) => vc.id === demoCardId);

              return (
                <section
                  key={card.id}
                  id={sec.id}
                  className={`w-full max-w-[556px] min-w-0 rounded-2xl border bg-white p-5 sm:p-6 transition-all duration-300 ${
                    isHighlighted
                      ? 'border-[#D35400] ring-4 ring-[#D35400]/25 shadow-md'
                      : 'border-[#DCE6F1]'
                  }`}
                >
                  {/* Card Meta + Mastery Toggle */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2 text-xs text-[#5D6D7E]">
                      <span className="font-mono font-semibold text-[#1B4F72] tabular-nums">
                        {String(globalIndex + 1).padStart(2, '0')} / {String(deckCards.length).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>核心考点</span>
                      {isHighlighted && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF5EC] border border-[#F5D6B8] text-[11px] font-semibold text-[#D35400]">
                          <Crosshair className="w-3 h-3" />
                          已聚焦定位
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSectionMastered(sec.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        secMastered
                          ? 'text-[#059669] bg-[#ECFDF5]'
                          : 'text-[#5D6D7E] hover:text-[#1B4F72] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {secMastered ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5" />
                      )}
                      {secMastered ? '本节已吃透' : '标记已学'}
                    </button>
                  </div>

                  {/* Section Title & Summary */}
                  <div className="mt-3.5">
                    <h2 className="text-lg font-bold text-[#1B4F72] leading-snug">
                      {sec.title}
                    </h2>
                    <p className="mt-1.5 text-[13.5px] text-[#475569] leading-relaxed indent-[2em]">
                      <MathText text={sec.summary} />
                    </p>
                  </div>

                  {/* Key Points (Indented Chinese Academic Paragraphs) */}
                  <div className="mt-4 space-y-2.5 text-[14px] leading-relaxed text-[#1E293B]">
                    {sec.keyPoints.map((pt, idx) => (
                      <p key={idx} className="indent-[2em] break-words">
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full bg-[#D35400] mr-2 align-middle indent-0"
                          aria-hidden="true"
                        />
                        <MathText text={pt} />
                      </p>
                    ))}
                  </div>

                  {/* Static Academic Textbook Illustrations */}
                  {sec.diagramId && (
                    <StaticDiagramFigure
                      diagramId={sec.diagramId}
                      caption={sec.diagramCaption}
                    />
                  )}
                  {sec.secondaryDiagramId && (
                    <StaticDiagramFigure
                      diagramId={sec.secondaryDiagramId}
                      caption={sec.secondaryDiagramCaption}
                    />
                  )}

                  {/* Adaptive Independent LaTeX Formula Capsules (Zero Scrollbars!) */}
                  {sec.formulas && sec.formulas.length > 0 && (
                    <div className="mt-5">
                      <div className="text-xs font-semibold text-[#1B4F72] mb-2.5">
                        核心公式胶囊
                      </div>
                      <div className="flex flex-wrap gap-2.5 items-stretch">
                        {sec.formulas.map((f, idx) => (
                          <div
                            key={idx}
                            className="formula-capsule inline-flex flex-col justify-between w-fit max-w-full rounded-2xl bg-[#EEF5FB]/90 border border-[#C5D6E8] px-4 py-2.5"
                          >
                            <div className="text-[11px] font-semibold text-[#5D6D7E] mb-1">
                              {f.label}
                            </div>
                            <div className="text-[#1B4F72] leading-normal">
                              <MathFormula tex={f.formula} displayMode />
                            </div>
                            {f.note && (
                              <div className="mt-1.5 pt-1 border-t border-[#D6E4F0] text-[11px] text-[#D35400] leading-snug">
                                {f.note}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comparison Table */}
                  {sec.table && (
                    <div className="mt-5">
                      {sec.table.caption && (
                        <div className="text-xs font-semibold text-[#1B4F72] mb-2">
                          {sec.table.caption}
                        </div>
                      )}
                      <div className="overflow-x-auto rounded-xl border border-[#DCE6F1]">
                        <table className="w-full text-left border-collapse text-xs tabular-nums">
                          <thead>
                            <tr className="bg-[#EEF5FB] text-[#1B4F72]">
                              {sec.table.headers.map((h, i) => (
                                <th
                                  key={i}
                                  className="px-3 py-2 font-semibold border-b border-[#C5D6E8] whitespace-nowrap"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E2E8F0] bg-white">
                            {sec.table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-[#F8FAFC]">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3 py-2 ${
                                      cIdx === 0
                                        ? 'font-semibold text-[#1B4F72] whitespace-nowrap'
                                        : cell === '不稳定'
                                          ? 'text-[#D35400] font-medium'
                                          : cell === '稳定'
                                            ? 'text-[#059669] font-medium'
                                            : 'text-[#334155]'
                                    }`}
                                  >
                                    <MathText text={cell} />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Worked Examples */}
                  {sec.examples && sec.examples.length > 0 && (
                    <div className="mt-5 space-y-3">
                      {sec.examples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-[#C5D6E8] bg-[#F8FAFC] p-3.5"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4F72] mb-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
                            <span>真题拆解 · {ex.title}</span>
                          </div>
                          <p className="text-[13px] font-medium text-[#1E293B] mb-2 leading-relaxed indent-[2em]">
                            <MathText text={ex.problem} />
                          </p>
                          <ol className="space-y-1.5 text-[12.5px] text-[#334155] list-decimal list-inside">
                            {ex.steps.map((s, sIdx) => (
                              <li key={sIdx} className="leading-relaxed indent-[2em]">
                                <MathText text={s} />
                              </li>
                            ))}
                          </ol>
                          <p className="mt-2 pt-2 border-t border-[#DCE6F1] text-[12.5px] font-semibold text-[#1B4F72] leading-relaxed indent-[2em]">
                            结论：<MathText text={ex.conclusion} />
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Section Pitfalls */}
                  {sec.pitfalls && sec.pitfalls.length > 0 && (
                    <div className="mt-5 rounded-xl bg-[#FEF5EC] border border-[#F5D6B8] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D35400] mb-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>高频易错避坑</span>
                      </div>
                      <div className="space-y-1.5 text-[12.5px] text-[#7C2D12]">
                        {sec.pitfalls.map((p, idx) => (
                          <p key={idx} className="leading-relaxed indent-[2em]">
                            • <MathText text={p} />
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Section Action Footer */}
                  <div className="mt-5 pt-3.5 border-t border-[#E2E8F0] flex flex-wrap items-center gap-3.5">
                    {secQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onJumpToPractice(chapter.id, sec.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4F72] hover:text-[#2E86C1] transition-colors cursor-pointer"
                      >
                        <span>本节讲义题（{secQuestions.length}）</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {demoCardId && !isDemoVisibleAlongside && (
                      <button
                        type="button"
                        onClick={() => jumpToCardById(demoCardId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:text-[#B54700] transition-colors cursor-pointer"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>查看本节动画演示 →</span>
                      </button>
                    )}
                    {sec.linkedTemplateIds && sec.linkedTemplateIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onJumpToTemplate(sec.linkedTemplateIds![0])}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2E86C1] hover:text-[#1B4F72] transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>默写模板（{sec.linkedTemplateIds.length}）</span>
                      </button>
                    )}
                  </div>
                </section>
              );
            }

            /* ---------- 3. Embedded Interactive Algorithm Demo Card ---------- */
            if (card.kind === 'demo') {
              const demoDone = progress.completedLabs.includes(card.labId);
              return (
                <section
                  key={card.id}
                  id={card.id}
                  className={`w-full max-w-[556px] min-w-0 rounded-2xl border bg-white p-5 sm:p-6 transition-all ${
                    isHighlighted
                      ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                      : 'border-[#F0D9C4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#F5D6B8]/70">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#D35400] tabular-nums">
                        {String(globalIndex + 1).padStart(2, '0')} / {String(deckCards.length).padStart(2, '0')}
                      </span>
                      <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                      <span className="font-semibold text-[#D35400] inline-flex items-center gap-1">
                        <PlayCircle className="w-3.5 h-3.5" />
                        离线交互动画演示
                      </span>
                    </div>
                    {demoDone && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        已演练
                      </span>
                    )}
                  </div>

                  <div className="mb-4">
                    <h2 className="text-base font-bold text-[#1B4F72]">{card.demoTitle}</h2>
                    <p className="text-xs text-[#5D6D7E] mt-0.5">
                      配套考点：{card.sectionTitle} · 纯本地运算，支持逐步播放与调速
                    </p>
                  </div>

                  <InlineAlgoDemo labId={card.labId} onComplete={onMarkLabCompleted} />
                </section>
              );
            }

            /* ---------- 4. Chapter Summary & Next-Chapter Card ---------- */
            return (
              <section
                key={card.id}
                className="w-full max-w-[556px] min-w-0 rounded-2xl border border-[#F5D6B8] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#5D6D7E] pb-3 border-b border-[#E2E8F0]">
                    <span className="font-mono font-semibold text-[#D35400] tabular-nums">
                      {String(globalIndex + 1).padStart(2, '0')} / {String(deckCards.length).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>本章收尾</span>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#F5D6B8] bg-[#FEF5EC] p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#D35400] mb-2.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{chapter.code} · 考前总避坑叮嘱</span>
                    </div>
                    <div className="space-y-2 text-[13.5px] text-[#7C2D12]">
                      {chapter.chapterPitfalls.map((tip, idx) => (
                        <p key={idx} className="leading-relaxed indent-[2em]">
                          {idx + 1}. <MathText text={tip} />
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onJumpToPractice(chapter.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors cursor-pointer"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      刷本章讲义题（{chapterQuestions.length} 题）
                    </button>
                    {chapterExtraQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onJumpToExtraPractice(chapter.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        刷本章拓展真题（{chapterExtraQuestions.length} 题）
                      </button>
                    )}
                  </div>
                </div>

                {/* Explicit Next-Chapter Swipe & Arrow-Key Cue */}
                <div className="rounded-xl border border-[#C5D6E8] bg-[#EEF5FB]/85 p-4 space-y-3">
                  <div className="text-xs font-semibold text-[#1B4F72]">
                    {nextChapter
                      ? `本章卡片已读完 · 即将进入 ${nextChapter.code}：${nextChapter.title}`
                      : '恭喜！全书 10 章知识卡片已全部浏览完毕'}
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed indent-[2em]">
                    {nextChapter
                      ? '可直接按键盘右方向键 →，或在屏幕上向左滑动，无缝进入下一章。'
                      : '建议立即前往「讲义刷题」与「拓展真题」检验掌握度，或按 ← 键回看前序卡片。'}
                  </p>
                  {nextChapter && (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(nextChapter.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors cursor-pointer"
                    >
                      <span>进入 {nextChapter.code}：{nextChapter.title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </motion.div>
      </div>
      </SectionJumpProvider>

      {/* Bottom Card-Deck Pagination & Explicit Gesture/Keyboard Guide */}
      <div className="mt-7 max-w-[1140px] mx-auto space-y-3">
        <div className="rounded-2xl border border-[#DCE6F1] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={pageIndex === 0 && !prevChapter}
            onClick={goPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#DCE6F1] bg-[#F8FAFC] text-[#1B4F72] hover:bg-[#EEF5FB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>
              {pageIndex > 0
                ? '上一页'
                : prevChapter
                  ? `上一章：${prevChapter.title}`
                  : '已是首章'}
            </span>
          </button>

          {/* Clickable Page Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="卡片页码">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === pageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setPageIndex(idx);
                    scrollToDeckTop();
                  }}
                  aria-label={`第 ${idx + 1} 页`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-7 bg-[#1B4F72]'
                      : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              );
            })}
            <span className="ml-2 text-xs font-mono text-[#5D6D7E] tabular-nums">
              {pageIndex + 1} / {totalPages}
            </span>
          </div>

          <button
            type="button"
            disabled={pageIndex >= totalPages - 1 && !nextChapter}
            onClick={goNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span>
              {pageIndex < totalPages - 1
                ? '下一页'
                : nextChapter
                  ? `下一章：${nextChapter.title}`
                  : '已至末章'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
