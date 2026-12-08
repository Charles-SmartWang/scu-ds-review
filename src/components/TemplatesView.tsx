import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  HelpCircle,
  List,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { ALGORITHM_TEMPLATES, normalizeCodeLine } from '../data/templates';
import { AlgorithmTemplate, StudyProgressState } from '../types';
import { CppCodeLine } from './CppCodeLine';
import { NavHintCapsule } from './NavHintCapsule';

interface TemplatesViewProps {
  initialTemplateId: string | null;
  progress: StudyProgressState;
  onToggleBookmark: (templateId: string) => void;
  onMarkMastered: (templateId: string, mastered: boolean) => void;
  onJumpToGuide: (chapterId: number, sectionId: string) => void;
}

type TemplateCategory = AlgorithmTemplate['category'];
type CategoryFilter = '全部' | TemplateCategory | '已收藏';

const ORDERED_CATEGORIES: TemplateCategory[] = [
  '链表',
  '栈与队列',
  '串与匹配',
  '二叉树',
  '图论',
  '查找',
  '排序',
];

const CATEGORIES: CategoryFilter[] = ['全部', ...ORDERED_CATEGORIES, '已收藏'];

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  initialTemplateId,
  progress,
  onToggleBookmark,
  onMarkMastered,
  onJumpToGuide,
}) => {
  const [category, setCategory] = useState<CategoryFilter>('全部');
  const [selectedId, setSelectedId] = useState<string>(
    initialTemplateId || ALGORITHM_TEMPLATES[0].id
  );
  const [mode, setMode] = useState<'study' | 'dictation'>('study');
  const [copied, setCopied] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  // Dictation state per template
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const touchRef = useRef<{
    startX: number;
    startY: number;
    lockedAxis: 'x' | 'y' | null;
    ignored: boolean;
  } | null>(null);

  useEffect(() => {
    if (initialTemplateId) {
      setSelectedId(initialTemplateId);
      setCategory('全部');
      setSlideDir(0);
      setInputs({});
      setChecked(false);
      setRevealedHints({});
      setMobileListOpen(false);
    }
  }, [initialTemplateId]);

  const filteredTemplates = useMemo(() => {
    return ALGORITHM_TEMPLATES.filter((t) => {
      if (category === '全部') return true;
      if (category === '已收藏') return progress.bookmarkedTemplates.includes(t.id);
      return t.category === category;
    });
  }, [category, progress.bookmarkedTemplates]);

  const activeIndex = useMemo(() => {
    const idx = filteredTemplates.findIndex((t) => t.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredTemplates, selectedId]);

  const current: AlgorithmTemplate | null = filteredTemplates[activeIndex] || null;

  const resetLocalState = useCallback(() => {
    setInputs({});
    setChecked(false);
    setRevealedHints({});
    setMobileListOpen(false);
  }, []);

  const handleSelectTemplate = useCallback(
    (id: string, dir: -1 | 0 | 1 = 0) => {
      setSlideDir(dir);
      setSelectedId(id);
      resetLocalState();
    },
    [resetLocalState]
  );

  // Compute seamless cross-category prev/next targets
  const prevTarget = useMemo<{
    template: AlgorithmTemplate;
    nextCategory?: CategoryFilter;
    crossLabel?: string;
  } | null>(() => {
    if (filteredTemplates.length === 0) return null;
    if (activeIndex > 0) {
      return { template: filteredTemplates[activeIndex - 1] };
    }
    // Cross to previous real category's last template
    const catIdx = ORDERED_CATEGORIES.indexOf(category as TemplateCategory);
    if (catIdx > 0) {
      for (let i = catIdx - 1; i >= 0; i--) {
        const prevCat = ORDERED_CATEGORIES[i];
        const items = ALGORITHM_TEMPLATES.filter((t) => t.category === prevCat);
        if (items.length > 0) {
          return {
            template: items[items.length - 1],
            nextCategory: prevCat,
            crossLabel: prevCat,
          };
        }
      }
    }
    return null;
  }, [filteredTemplates, activeIndex, category]);

  const nextTarget = useMemo<{
    template: AlgorithmTemplate;
    nextCategory?: CategoryFilter;
    crossLabel?: string;
  } | null>(() => {
    if (filteredTemplates.length === 0) return null;
    if (activeIndex < filteredTemplates.length - 1) {
      return { template: filteredTemplates[activeIndex + 1] };
    }
    // Cross to next real category's first template
    const catIdx = ORDERED_CATEGORIES.indexOf(category as TemplateCategory);
    if (catIdx >= 0 && catIdx < ORDERED_CATEGORIES.length - 1) {
      for (let i = catIdx + 1; i < ORDERED_CATEGORIES.length; i++) {
        const nextCat = ORDERED_CATEGORIES[i];
        const items = ALGORITHM_TEMPLATES.filter((t) => t.category === nextCat);
        if (items.length > 0) {
          return {
            template: items[0],
            nextCategory: nextCat,
            crossLabel: nextCat,
          };
        }
      }
    }
    return null;
  }, [filteredTemplates, activeIndex, category]);

  const handlePrev = useCallback(() => {
    if (!prevTarget) return;
    if (prevTarget.nextCategory) {
      setCategory(prevTarget.nextCategory);
    }
    handleSelectTemplate(prevTarget.template.id, -1);
  }, [prevTarget, handleSelectTemplate]);

  const handleNext = useCallback(() => {
    if (!nextTarget) return;
    if (nextTarget.nextCategory) {
      setCategory(nextTarget.nextCategory);
    }
    handleSelectTemplate(nextTarget.template.id, 1);
  }, [nextTarget, handleSelectTemplate]);

  // Global ArrowLeft / ArrowRight navigation (even across categories, ignoring active inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && nextTarget) {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        handleNext();
      } else if (e.key === 'ArrowLeft' && prevTarget) {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, nextTarget, prevTarget]);

  // Tactile mobile touch-swipe handlers with live damped drag feedback
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    const ignored = Boolean(
      target && (target.closest('input') || target.closest('textarea') || target.closest('button'))
    );
    touchRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      lockedAxis: null,
      ignored,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchRef.current;
    if (!state || state.ignored || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - state.startX;
    const dy = e.touches[0].clientY - state.startY;

    if (!state.lockedAxis) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        state.lockedAxis = 'x';
      } else if (Math.abs(dy) > 12) {
        state.lockedAxis = 'y';
      }
    }

    if (state.lockedAxis === 'x') {
      const canMoveDir = dx < 0 ? Boolean(nextTarget) : Boolean(prevTarget);
      const damp = canMoveDir ? 0.35 : 0.12;
      const clamped = Math.max(-52, Math.min(52, dx * damp));
      setDragOffsetX(clamped);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const state = touchRef.current;
    touchRef.current = null;
    setDragOffsetX(0);
    if (!state || state.ignored || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - state.startX;
    const dy = e.changedTouches[0].clientY - state.startY;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0 && nextTarget) {
        handleNext();
      } else if (dx > 0 && prevTarget) {
        handlePrev();
      }
    }
  };

  const handleCopy = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.codeLines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const evaluateBlank = (blankId: string): boolean => {
    if (!current) return false;
    const blank = current.blanks.find((b) => b.id === blankId);
    if (!blank) return false;
    const normUser = normalizeCodeLine(inputs[blankId] || '');
    if (!normUser) return false;
    const validList = [blank.answer, ...(blank.acceptedAnswers || [])].map(normalizeCodeLine);
    return validList.includes(normUser);
  };

  const handleCheckDictation = () => {
    if (!current) return;
    setChecked(true);
    const allPass = current.blanks.every((b) => evaluateBlank(b.id));
    if (allPass) {
      onMarkMastered(current.id, true);
    }
  };

  const handleFillStandard = () => {
    if (!current) return;
    const next: Record<string, string> = {};
    current.blanks.forEach((b) => {
      next[b.id] = b.answer;
    });
    setInputs(next);
    setChecked(true);
  };

  const handleResetDictation = () => {
    setInputs({});
    setChecked(false);
    setRevealedHints({});
  };

  const blankByLine = useMemo(() => {
    const map = new Map<number, AlgorithmTemplate['blanks'][number]>();
    if (current) {
      current.blanks.forEach((b) => map.set(b.lineIndex, b));
    }
    return map;
  }, [current]);

  const isBookmarked = current ? progress.bookmarkedTemplates.includes(current.id) : false;
  const isMastered = current ? progress.masteredTemplates.includes(current.id) : false;
  const passedCount =
    current && checked ? current.blanks.filter((b) => evaluateBlank(b.id)).length : 0;

  return (
    <div className="mx-auto max-w-[1140px] px-3.5 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1B4F72]">
            12 分编程题核心 C++ 算法模板库
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5D6D7E] leading-relaxed indent-[2em]">
            共收录 {ALGORITHM_TEMPLATES.length} 套高频 C++ 核心模板，覆盖链表、栈队、串、二叉树、图论、查找与排序，支持「精读采分点」与「核心行默写自测」。
          </p>
        </div>
        <div className="text-xs tabular-nums text-[#5D6D7E]">
          已掌握 <span className="font-semibold text-[#1B4F72]">{progress.masteredTemplates.length}</span> /{' '}
          {ALGORITHM_TEMPLATES.length} 套 · 收藏 {progress.bookmarkedTemplates.length} 套
        </div>
      </div>

      {/* Category Filter Bar (wraps cleanly without horizontal scrollbar) */}
      <div className="mb-5 flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EEF5FB] rounded-xl">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setSlideDir(0);
              resetLocalState();
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              category === cat
                ? 'bg-white text-[#1B4F72] shadow-xs font-semibold'
                : 'text-[#5D6D7E] hover:text-[#1B4F72]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Top Dismissible Operation Hint Capsule */}
      <NavHintCapsule
        desktopText="方向键切换模板，末卡自动衔接下一板块"
        mobileText="手机 / 平板端可左右滑屏切卡（支持跨板块衔接）"
        className="mb-4"
      />

      {/* Mobile Compact Template Selector + Prev/Next Bar (visible < lg) */}
      <div className="lg:hidden mb-4 w-full max-w-[560px] mx-auto space-y-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE6F1] bg-white px-3 py-2">
          <button
            type="button"
            onClick={() => setMobileListOpen((v) => !v)}
            className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <List className="w-4 h-4 text-[#1B4F72] shrink-0" />
              <span className="text-xs font-semibold text-[#1B4F72] truncate">
                {current
                  ? `${activeIndex + 1}/${filteredTemplates.length} · ${current.title}`
                  : '暂无模板'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#5D6D7E] shrink-0 transition-transform ${
                mobileListOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div className="flex items-center gap-1 shrink-0 pl-2 border-l border-[#E2E8F0]">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!prevTarget}
              aria-label="上一套模板"
              className="p-1.5 rounded-lg border border-[#DCE6F1] text-[#1B4F72] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={!nextTarget}
              aria-label="下一套模板"
              className="p-1.5 rounded-lg border border-[#DCE6F1] text-[#1B4F72] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {mobileListOpen && (
          <div className="rounded-xl border border-[#DCE6F1] bg-white p-2 max-h-[300px] overflow-y-auto space-y-1 shadow-sm">
            {filteredTemplates.map((tpl, idx) => {
              const active = current?.id === tpl.id;
              const mastered = progress.masteredTemplates.includes(tpl.id);
              const bookmarked = progress.bookmarkedTemplates.includes(tpl.id);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id, idx > activeIndex ? 1 : -1)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    active ? 'bg-[#EEF5FB] text-[#1B4F72] font-semibold' : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="leading-snug">
                      {idx + 1}. {tpl.title}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      {bookmarked && <Bookmark className="w-3 h-3 text-[#D35400] fill-[#D35400]" />}
                      {mastered && <CheckCircle2 className="w-3 h-3 text-[#059669]" />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Layout: Desktop Compact Fixed Catalog + Single Fixed-Width Card (Desktop 780px / Mobile max 560px) */}
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6">
        {/* Desktop Sidebar List */}
        <aside className="hidden lg:block w-[288px] shrink-0 rounded-xl border border-[#DCE6F1] bg-white p-3 space-y-1 max-h-[780px] overflow-y-auto">
          {filteredTemplates.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5D6D7E]">
              当前分类下暂无模板，可在精读时点击“收藏”加入列表。
            </div>
          ) : (
            filteredTemplates.map((tpl, idx) => {
              const active = current?.id === tpl.id;
              const mastered = progress.masteredTemplates.includes(tpl.id);
              const bookmarked = progress.bookmarkedTemplates.includes(tpl.id);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id, idx > activeIndex ? 1 : -1)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                    active ? 'bg-[#EEF5FB] text-[#1B4F72]' : 'hover:bg-[#F8FAFC] text-[#1E293B]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13px] font-semibold leading-snug">{tpl.title}</div>
                    <div className="flex items-center gap-1 shrink-0 mt-0.5">
                      {bookmarked && <Bookmark className="w-3.5 h-3.5 text-[#D35400] fill-[#D35400]" />}
                      {mastered && <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />}
                    </div>
                  </div>
                  <div className="mt-1 text-[11px] text-[#5D6D7E] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                    <span>{tpl.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>第 {tpl.chapterId} 章</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{tpl.timeComplexity}</span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Single Fixed-Width Template Card (Desktop 780px fixed ≈ +15%, Mobile up to 560px centered) */}
        {!current ? (
          <div className="w-full max-w-[560px] lg:w-[780px] lg:max-w-[780px] shrink-0 rounded-xl border border-[#DCE6F1] bg-white p-10 text-center text-sm text-[#5D6D7E]">
            当前分类下暂无模板，请切换其他分类或在精读时点击“收藏”。
          </div>
        ) : (
          <motion.article
            key={current.id}
            initial={slideDir === 0 ? false : { opacity: 0.55, x: slideDir * 32 }}
            animate={{ opacity: 1, x: dragOffsetX }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-full max-w-[560px] lg:w-[780px] lg:max-w-[780px] shrink-0 rounded-xl border border-[#DCE6F1] bg-white p-4 sm:p-6 min-w-0 touch-pan-y select-text"
          >
            {/* Template Header */}
            <div className="pb-4 border-b border-[#E2E8F0] space-y-3">
              <div>
                <div className="text-xs text-[#5D6D7E] flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
                  <span className="font-semibold text-[#1B4F72]">{current.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{current.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D35400] font-medium">{current.examFrequency}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#1B4F72] leading-snug">
                  {current.title}
                </h2>
                <div className="mt-2 text-xs text-[#5D6D7E] font-mono tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>时间复杂度：{current.timeComplexity}</span>
                  <span aria-hidden="true">·</span>
                  <span>空间复杂度：{current.spaceComplexity}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(current.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#FEF5EC] border-[#F5D6B8] text-[#D35400]'
                      : 'bg-white border-[#DCE6F1] text-[#475569] hover:border-[#2E86C1]'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#D35400]' : ''}`} />
                  {isBookmarked ? '已收藏' : '收藏'}
                </button>
                <button
                  type="button"
                  onClick={() => onMarkMastered(current.id, !isMastered)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isMastered
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                      : 'bg-white border-[#DCE6F1] text-[#475569] hover:border-[#059669]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isMastered ? '已掌握' : '标记掌握'}
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToGuide(current.chapterId, current.sectionId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1B4F72] bg-[#EEF5FB] hover:bg-[#E1EEF9] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  回看讲义第 {current.chapterId} 章
                </button>
              </div>
            </div>

            {/* 12-pt Grading Rubric */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-3">
                <div className="font-semibold text-[#1B4F72] mb-1">阅卷采分 ① 边界判空</div>
                <p className="text-[#475569] leading-relaxed indent-[2em]">{current.rubric.boundary}</p>
              </div>
              <div className="rounded-lg bg-[#EEF5FB] border border-[#C5D6E8] p-3">
                <div className="font-semibold text-[#1B4F72] mb-1">阅卷采分 ② 核心逻辑</div>
                <p className="text-[#334155] leading-relaxed indent-[2em]">{current.rubric.core}</p>
              </div>
              <div className="rounded-lg bg-[#FEF5EC] border border-[#F5D6B8] p-3">
                <div className="font-semibold text-[#D35400] mb-1">阅卷采分 ③ 复杂度</div>
                <p className="text-[#7C2D12] leading-relaxed indent-[2em]">{current.rubric.complexity}</p>
              </div>
            </div>

            {/* Mode Toggle & Action Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF5FB] rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('study')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'study'
                      ? 'bg-white text-[#1B4F72] shadow-xs'
                      : 'text-[#5D6D7E] hover:text-[#1B4F72]'
                  }`}
                >
                  精读完整代码
                </button>
                <button
                  type="button"
                  onClick={() => setMode('dictation')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'dictation'
                      ? 'bg-white text-[#D35400] shadow-xs'
                      : 'text-[#5D6D7E] hover:text-[#1B4F72]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  核心行默写（{current.blanks.length} 处）
                </button>
              </div>

              {mode === 'study' ? (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? '已复制 C++ 代码' : '复制代码'}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCheckDictation}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors cursor-pointer"
                  >
                    校验默写
                  </button>
                  <button
                    type="button"
                    onClick={handleFillStandard}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    填标准答案
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDictation}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#5D6D7E] hover:text-[#1B4F72] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    清空
                  </button>
                </div>
              )}
            </div>

            {/* Code / Dictation Box — Soft-Wrapping with ZERO Horizontal Scrollbar */}
            <div className="mt-4 rounded-xl border border-[#C5D6E8] bg-white overflow-hidden">
              <div className="px-3.5 sm:px-4 py-2 bg-[#F1F5F9] border-b border-[#DCE6F1] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-semibold text-[#1B4F72]">
                  C++17 · 考场标准参考写法
                </span>
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10.5px]">
                  <span className="text-[#AF00DB] font-bold">关键字</span>
                  <span className="text-[#0070C1] font-semibold">类型/容器</span>
                  <span className="text-[#795E26] font-semibold">函数名</span>
                  <span className="text-[#D35400] font-semibold">运算符</span>
                  <span className="text-[#008000] italic">// 注释</span>
                </div>
              </div>

              <div className="bg-[#FAFCFF] p-3 sm:p-4 font-mono text-[12.5px] sm:text-[13.5px] leading-6 sm:leading-7">
                {current.codeLines.map((line, idx) => {
                  const blank = mode === 'dictation' ? blankByLine.get(idx) : undefined;
                  if (!blank) {
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 sm:gap-3.5 hover:bg-[#EEF5FB]/70 px-1.5 sm:px-2 py-[1px] rounded"
                      >
                        <span className="w-5 sm:w-6 text-right text-[11px] text-[#94A3B8] select-none tabular-nums shrink-0 leading-6 sm:leading-7">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 break-words">
                          <CppCodeLine code={line} wrap />
                        </div>
                      </div>
                    );
                  }

                  const isRight = checked ? evaluateBlank(blank.id) : null;
                  return (
                    <div
                      key={idx}
                      className="my-1.5 px-2 sm:px-2.5 py-2 rounded-lg bg-white border border-[#C5D6E8] shadow-2xs"
                    >
                      <div className="flex items-start gap-2">
                        <span className="w-5 sm:w-6 text-right text-[11px] text-[#D35400] font-bold select-none tabular-nums shrink-0 pt-1">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 flex flex-wrap items-center gap-1.5">
                          {blank.prefix && (
                            <span className="font-mono break-words">
                              <CppCodeLine code={blank.prefix} wrap />
                            </span>
                          )}
                          <input
                            type="text"
                            value={inputs[blank.id] || ''}
                            onChange={(e) => {
                              setInputs((prev) => ({ ...prev, [blank.id]: e.target.value }));
                              if (checked) setChecked(false);
                            }}
                            placeholder="补全核心 C++ 语句…"
                            spellCheck={false}
                            className={`min-w-0 w-full sm:w-auto sm:flex-1 sm:min-w-[180px] px-2.5 py-1 rounded border font-mono text-[12.5px] sm:text-[13px] focus:outline-none focus:ring-2 ${
                              isRight === true
                                ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-semibold focus:ring-[#059669]/20'
                                : isRight === false
                                  ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] font-semibold focus:ring-[#DC2626]/20'
                                  : 'border-[#C5D6E8] bg-[#F8FAFC] text-[#1B4F72] focus:border-[#2E86C1] focus:ring-[#2E86C1]/20'
                            }`}
                          />
                          {blank.suffix && (
                            <span className="font-mono break-words">
                              <CppCodeLine code={blank.suffix} wrap />
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => ({ ...prev, [blank.id]: !prev[blank.id] }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-sans font-medium text-[#2E86C1] hover:text-[#1B4F72] cursor-pointer px-1"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            提示
                          </button>
                        </div>
                      </div>

                      {revealedHints[blank.id] && (
                        <div className="mt-1.5 pl-7 sm:pl-8 font-sans text-xs text-[#5D6D7E] leading-relaxed">
                          思路提示：{blank.hint}
                        </div>
                      )}

                      {checked && isRight === false && (
                        <div className="mt-1.5 pl-7 sm:pl-8 flex flex-wrap items-start gap-1.5 font-sans text-xs text-[#DC2626]">
                          <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>标准写法：</span>
                          <code className="font-mono bg-[#F8FAFC] border border-[#DCE6F1] px-2 py-0.5 rounded max-w-full break-words">
                            <CppCodeLine code={blank.answer} wrap />
                          </code>
                        </div>
                      )}
                      {checked && isRight === true && (
                        <div className="mt-1.5 pl-7 sm:pl-8 flex items-center gap-1.5 font-sans text-xs text-[#059669] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>正确！</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {mode === 'dictation' && checked && (
              <div
                className={`mt-4 rounded-lg px-4 py-3 text-xs sm:text-sm flex items-center justify-between ${
                  passedCount === current.blanks.length
                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF5EC] border border-[#F5D6B8] text-[#9A3412]'
                }`}
              >
                <span className="font-medium tabular-nums">
                  {passedCount === current.blanks.length
                    ? `全部 ${current.blanks.length} 处核心语句默写通过，已自动标记为「已掌握」！`
                    : `通过 ${passedCount} / ${current.blanks.length} 处，请对照上方标准写法修正后重新校验。`}
                </span>
              </div>
            )}

            <p className="mt-4 text-xs text-[#5D6D7E] leading-relaxed indent-[2em]">
              <span className="font-semibold text-[#1B4F72]">核心思路：</span>
              {current.coreIdea}
            </p>

            {/* Card Footer Prev / Next Switcher with Seamless Cross-Category Labels */}
            <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={handlePrev}
                disabled={!prevTarget}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium transition-colors disabled:opacity-35 cursor-pointer ${
                  prevTarget?.crossLabel
                    ? 'border-[#C5D6E8] bg-[#EEF5FB] text-[#1B4F72] hover:bg-[#E1EEF9]'
                    : 'border-[#DCE6F1] text-[#1B4F72] hover:bg-[#F8FAFC]'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {prevTarget?.crossLabel ? `上一板块：${prevTarget.crossLabel}` : '上一套模板'}
                </span>
              </button>

              <span className="text-[11px] text-[#64748B] tabular-nums">
                {category === '全部' || category === '已收藏'
                  ? `${activeIndex + 1} / ${filteredTemplates.length}`
                  : `${category} ${activeIndex + 1} / ${filteredTemplates.length}`}
                {' · '}支持 ←/→ 键与左右滑屏
              </span>

              <button
                type="button"
                onClick={handleNext}
                disabled={!nextTarget}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium transition-colors disabled:opacity-35 cursor-pointer ${
                  nextTarget?.crossLabel
                    ? 'border-[#F5D6B8] bg-[#FEF5EC] text-[#D35400] hover:bg-[#FDEBD8]'
                    : 'border-[#DCE6F1] text-[#1B4F72] hover:bg-[#F8FAFC]'
                }`}
              >
                <span>
                  {nextTarget?.crossLabel ? `下一板块：${nextTarget.crossLabel}` : '下一套模板'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </motion.article>
        )}
      </div>
    </div>
  );
};
