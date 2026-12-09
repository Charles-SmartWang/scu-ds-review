import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { EXAM_QUESTIONS } from '../data/questions';
import { EXTRA_SCU_QUESTIONS } from '../data/extraQuestions';
import { LabId, StudyProgressState } from '../types';
import { SectionJumpProvider } from './MathText';
import { NavHintCapsule } from './NavHintCapsule';
import {
  CarouselItem,
  SlidingCardCarousel,
  SlidingCardCarouselHandle,
} from './SlidingCardCarousel';
import { DeckCard, KnowledgeDeckCard } from './KnowledgeDeckCard';
import {
  useDeckKeyboardNav,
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
  const [startIdx, setStartIdx] = useState(0);
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);
  const deckTopRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<SlidingCardCarouselHandle | null>(null);
  const pendingChapterEntryRef = useRef<'start' | 'end'>('start');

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

  const maxStartIdx = Math.max(0, deckCards.length - cardsPerPage);
  const totalPositions = maxStartIdx + 1;

  // Reset startIdx when chapter changes (unless jumping directly to a specific section)
  useEffect(() => {
    if (!focusSectionId) {
      if (pendingChapterEntryRef.current === 'end') {
        setStartIdx(Math.max(0, deckCards.length - cardsPerPage));
      } else {
        setStartIdx(0);
      }
      pendingChapterEntryRef.current = 'start';
    }
  }, [chapter.id, focusSectionId, deckCards.length, cardsPerPage]);

  // Clamp startIdx when responsive breakpoint changes (1 <-> 2 cards per viewport)
  useEffect(() => {
    setStartIdx((prev) => Math.min(prev, maxStartIdx));
  }, [maxStartIdx]);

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

  // Jump straight to the window containing focusSectionId and smoothly scroll/focus the target card
  useEffect(() => {
    if (!focusSectionId) return;
    const idx = deckCards.findIndex((c) => c.id === focusSectionId);
    if (idx !== -1) {
      setStartIdx(Math.min(idx, maxStartIdx));
      setHighlightedCardId(focusSectionId);
      scrollCardIntoFocus(focusSectionId);
      const timer = window.setTimeout(() => {
        setHighlightedCardId(null);
        onClearFocusSection();
      }, 2800);
      return () => window.clearTimeout(timer);
    }
    onClearFocusSection();
  }, [focusSectionId, deckCards, maxStartIdx, onClearFocusSection, scrollCardIntoFocus]);

  const scrollToDeckTop = useCallback(() => {
    if (deckTopRef.current) {
      const rect = deckTopRef.current.getBoundingClientRect();
      // Only scroll back up if user scrolled significantly past the deck top
      if (rect.top < 16) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 78),
          behavior: 'smooth',
        });
      }
    }
  }, []);

  const visibleCards = useMemo(
    () => deckCards.slice(startIdx, startIdx + cardsPerPage),
    [deckCards, startIdx, cardsPerPage]
  );
  const visibleCardIds = useMemo(() => new Set(visibleCards.map((c) => c.id)), [visibleCards]);

  const displayRange =
    visibleCards.length > 1
      ? `${startIdx + 1}–${startIdx + visibleCards.length}`
      : `${startIdx + 1}`;

  const renderSpreadSnapshotRef = useRef<() => React.ReactNode>(() => null);

  const navigateToStartIdx = useCallback(
    (targetIdx: number, shouldScrollTop = true) => {
      const clamped = Math.max(0, Math.min(targetIdx, maxStartIdx));
      if (clamped === startIdx) return;
      const diff = clamped - startIdx;
      const commit = () => {
        setStartIdx(clamped);
        if (shouldScrollTop) scrollToDeckTop();
      };
      if (diff === 1) {
        carouselRef.current?.animateStep(1, commit);
      } else if (diff === -1) {
        carouselRef.current?.animateStep(-1, commit);
      } else {
        carouselRef.current?.animateSpread(
          diff > 0 ? 1 : -1,
          renderSpreadSnapshotRef.current(),
          commit
        );
      }
    },
    [maxStartIdx, startIdx, scrollToDeckTop]
  );

  const switchChapterAnimated = useCallback(
    (targetChapterId: number, entry: 'start' | 'end' = 'start') => {
      if (targetChapterId === chapter.id) return;
      const dir: 1 | -1 = targetChapterId > chapter.id ? 1 : -1;
      pendingChapterEntryRef.current = entry;
      carouselRef.current?.animateSpread(dir, renderSpreadSnapshotRef.current(), () => {
        onSelectChapter(targetChapterId);
      });
    },
    [chapter.id, onSelectChapter]
  );

  const handleEnterNextChapter = useCallback(
    (targetChapterId: number) => {
      switchChapterAnimated(targetChapterId, 'start');
    },
    [switchChapterAnimated]
  );

  const startIdxRef = useRef(startIdx);
  startIdxRef.current = startIdx;
  const navigateToStartIdxRef = useRef(navigateToStartIdx);
  navigateToStartIdxRef.current = navigateToStartIdx;

  const jumpToCardById = useCallback(
    (cardId: string) => {
      const idx = deckCards.findIndex((c) => c.id === cardId);
      if (idx === -1) return;
      const curStart = startIdxRef.current;
      const targetStart = Math.min(idx, maxStartIdx);
      const isAlreadyVisible = idx >= curStart && idx < curStart + cardsPerPage;
      if (!isAlreadyVisible) {
        navigateToStartIdxRef.current(targetStart, false);
      }
      setHighlightedCardId(cardId);
      scrollCardIntoFocus(cardId);
      window.setTimeout(() => setHighlightedCardId(null), 2400);
    },
    [deckCards, maxStartIdx, cardsPerPage, scrollCardIntoFocus]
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
        const dir: 1 | -1 = targetChapter.id > chapter.id ? 1 : -1;
        carouselRef.current?.animateSpread(dir, renderSpreadSnapshotRef.current(), () => {
          onJumpToSection(targetChapter.id, targetSectionId);
        });
      }
    },
    [deckCards, jumpToCardById, chapter.id, onJumpToSection]
  );

  const jumpToLabCard = useCallback(
    (labId: LabId) => {
      const idx = deckCards.findIndex((c) => c.kind === 'demo' && c.labId === labId);
      if (idx === -1) return;
      const target = deckCards[idx];
      const curStart = startIdxRef.current;
      const targetStart = Math.min(idx, maxStartIdx);
      const isAlreadyVisible = idx >= curStart && idx < curStart + cardsPerPage;
      if (!isAlreadyVisible) {
        navigateToStartIdxRef.current(targetStart, false);
      }
      setHighlightedCardId(target.id);
      scrollCardIntoFocus(target.id);
      window.setTimeout(() => setHighlightedCardId(null), 2200);
    },
    [deckCards, maxStartIdx, cardsPerPage, scrollCardIntoFocus]
  );

  // Button / Arrow-key navigation (animates 1 card width within chapter, 2 card widths across chapters)
  const goNext = useCallback(() => {
    if (startIdx < maxStartIdx) {
      carouselRef.current?.animateStep(1, () => {
        setStartIdx((s) => Math.min(maxStartIdx, s + 1));
        scrollToDeckTop();
      });
    } else if (nextChapter) {
      switchChapterAnimated(nextChapter.id, 'start');
    }
  }, [startIdx, maxStartIdx, nextChapter, scrollToDeckTop, switchChapterAnimated]);

  const goPrev = useCallback(() => {
    if (startIdx > 0) {
      carouselRef.current?.animateStep(-1, () => {
        setStartIdx((s) => Math.max(0, s - 1));
        scrollToDeckTop();
      });
    } else if (prevChapter) {
      switchChapterAnimated(prevChapter.id, 'end');
    }
  }, [startIdx, prevChapter, scrollToDeckTop, switchChapterAnimated]);

  const handleSwipeNext = useCallback(() => {
    if (startIdx < maxStartIdx) {
      setStartIdx((s) => Math.min(maxStartIdx, s + 1));
      scrollToDeckTop();
    } else if (nextChapter) {
      switchChapterAnimated(nextChapter.id, 'start');
    }
  }, [startIdx, maxStartIdx, nextChapter, scrollToDeckTop, switchChapterAnimated]);

  const handleSwipePrev = useCallback(() => {
    if (startIdx > 0) {
      setStartIdx((s) => Math.max(0, s - 1));
      scrollToDeckTop();
    } else if (prevChapter) {
      switchChapterAnimated(prevChapter.id, 'end');
    }
  }, [startIdx, prevChapter, scrollToDeckTop, switchChapterAnimated]);

  useDeckKeyboardNav({
    onPrev: goPrev,
    onNext: goNext,
    enabled: true,
  });

  const buildCardNode = useCallback(
    (card: DeckCard, globalIndex: number, isSnapshot = false) => {
      const demoCardId =
        card.kind === 'section' && card.section.linkedLabId ? `demo-${card.section.id}` : null;
      return (
        <KnowledgeDeckCard
          card={card}
          globalIndex={globalIndex}
          totalCards={deckCards.length}
          chapter={chapter}
          nextChapter={nextChapter}
          chapterQuestionsCount={chapterQuestions.length}
          chapterExtraQuestionsCount={chapterExtraQuestions.length}
          chapterAnsweredRight={chapterAnsweredRight}
          isChapterMastered={isChapterMastered}
          isSectionMastered={
            card.kind === 'section' && progress.masteredSections.includes(card.section.id)
          }
          isDemoCompleted={
            card.kind === 'demo' && progress.completedLabs.includes(card.labId)
          }
          isHighlighted={!isSnapshot && highlightedCardId === card.id}
          isDemoVisibleAlongside={demoCardId !== null && visibleCardIds.has(demoCardId)}
          isSnapshot={isSnapshot}
          onToggleChapterMastered={onToggleChapterMastered}
          onToggleSectionMastered={onToggleSectionMastered}
          onJumpToPractice={onJumpToPractice}
          onJumpToExtraPractice={onJumpToExtraPractice}
          onJumpToTemplate={onJumpToTemplate}
          onJumpToLabCard={jumpToLabCard}
          onJumpToCardById={jumpToCardById}
          onMarkLabCompleted={onMarkLabCompleted}
          onEnterNextChapter={handleEnterNextChapter}
        />
      );
    },
    [
      deckCards.length,
      chapter,
      nextChapter,
      chapterQuestions.length,
      chapterExtraQuestions.length,
      chapterAnsweredRight,
      isChapterMastered,
      progress.masteredSections,
      progress.completedLabs,
      highlightedCardId,
      visibleCardIds,
      onToggleChapterMastered,
      onToggleSectionMastered,
      onJumpToPractice,
      onJumpToExtraPractice,
      onJumpToTemplate,
      jumpToLabCard,
      jumpToCardById,
      onMarkLabCompleted,
      handleEnterNextChapter,
    ]
  );

  // Unified flat track items with STABLE keys (prev?, ...visible, next?) -> zero remounts on slide!
  const carouselItems = useMemo<CarouselItem[]>(() => {
    const list: CarouselItem[] = [];
    if (startIdx > 0) {
      const c = deckCards[startIdx - 1];
      list.push({ key: c.id, role: 'prev', node: buildCardNode(c, startIdx - 1, false) });
    }
    visibleCards.forEach((c, localIdx) => {
      list.push({
        key: c.id,
        role: 'visible',
        node: buildCardNode(c, startIdx + localIdx, false),
      });
    });
    if (startIdx + cardsPerPage < deckCards.length) {
      const nextIdx = startIdx + cardsPerPage;
      const c = deckCards[nextIdx];
      list.push({ key: c.id, role: 'next', node: buildCardNode(c, nextIdx, false) });
    }
    return list;
  }, [deckCards, startIdx, cardsPerPage, visibleCards, buildCardNode]);

  renderSpreadSnapshotRef.current = () => (
    <div
      className={
        cardsPerPage === 2
          ? 'grid grid-cols-2 gap-6 items-start'
          : 'flex justify-center items-start'
      }
    >
      {visibleCards.map((c, idx) => (
        <React.Fragment key={`snap-${c.id}`}>
          {buildCardNode(c, startIdx + idx, true)}
        </React.Fragment>
      ))}
    </div>
  );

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

        {/* 10-Chapter Horizontal Selector */}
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
                onClick={() => switchChapterAnimated(ch.id, 'start')}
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
                  onClick={() => navigateToStartIdx(idx, true)}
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
        desktopText="方向键逐卡平移，切章整组滑动"
        mobileText="手机 / 平板端可随手指左右滑屏切卡（一次移动一卡）"
        className="mb-4 max-w-[1140px] mx-auto"
      />

      {/* Zero-Remount GPU Sliding Carousel */}
      <SectionJumpProvider onJumpToSection={handleInlineSectionJump}>
        <SlidingCardCarousel
          ref={carouselRef}
          visibleCount={cardsPerPage}
          gapPx={24}
          className={cardsPerPage === 2 ? 'max-w-[1140px] mx-auto' : 'max-w-[556px] mx-auto'}
          positionKey={`${chapter.id}-${startIdx}-${cardsPerPage}`}
          items={carouselItems}
          canGoPrev={startIdx > 0 || Boolean(prevChapter)}
          canGoNext={startIdx < maxStartIdx || Boolean(nextChapter)}
          onSwipePrev={handleSwipePrev}
          onSwipeNext={handleSwipeNext}
        />
      </SectionJumpProvider>

      {/* Bottom Card-Deck Pagination */}
      <div className="mt-7 max-w-[1140px] mx-auto space-y-3">
        <div className="rounded-2xl border border-[#DCE6F1] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={startIdx === 0 && !prevChapter}
            onClick={goPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#DCE6F1] bg-[#F8FAFC] text-[#1B4F72] hover:bg-[#EEF5FB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>
              {startIdx > 0
                ? '上一张卡片'
                : prevChapter
                  ? `上一章：${prevChapter.title}`
                  : '已是首章'}
            </span>
          </button>

          {/* Clickable Position Dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="卡片进度">
            {Array.from({ length: totalPositions }).map((_, idx) => {
              const active = idx === startIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => navigateToStartIdx(idx, true)}
                  aria-label={`定位到第 ${idx + 1} 张卡片`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'w-7 bg-[#1B4F72]'
                      : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              );
            })}
            <span className="ml-2 text-xs font-mono text-[#5D6D7E] tabular-nums">
              {displayRange} / {deckCards.length}
            </span>
          </div>

          <button
            type="button"
            disabled={startIdx >= maxStartIdx && !nextChapter}
            onClick={goNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span>
              {startIdx < maxStartIdx
                ? '下一张卡片'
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
