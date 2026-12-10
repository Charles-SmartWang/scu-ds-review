import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  Compass,
  Crosshair,
  ListChecks,
  Maximize2,
  Minimize2,
  PlayCircle,
} from 'lucide-react';
import { ALGORITHM_TEMPLATES } from '../data/templates';
import { EXAM_QUESTIONS } from '../data/questions';
import { ChapterData, KnowledgeSection, LabId } from '../types';
import { MathFormula, MathText } from './MathText';
import { InlineAlgoDemo } from './InlineAlgoDemo';
import { StaticDiagramFigure } from './diagrams/StaticDiagramFigure';

export type DeckCard =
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

// Precompute O(1) lookup maps once at module load
const SECTION_QUESTION_COUNT = new Map<string, number>();
for (const q of EXAM_QUESTIONS) {
  SECTION_QUESTION_COUNT.set(q.sectionId, (SECTION_QUESTION_COUNT.get(q.sectionId) || 0) + 1);
}

const TEMPLATE_BY_ID = new Map(ALGORITHM_TEMPLATES.map((t) => [t.id, t]));

export interface KnowledgeDeckCardProps {
  card: DeckCard;
  globalIndex: number;
  totalCards: number;
  chapter: ChapterData;
  nextChapter: ChapterData | null;
  chapterQuestionsCount: number;
  chapterExtraQuestionsCount: number;
  chapterAnsweredRight: number;
  isChapterMastered: boolean;
  isSectionMastered: boolean;
  isDemoCompleted: boolean;
  isHighlighted: boolean;
  isDemoVisibleAlongside: boolean;
  isDemoExpanded?: boolean;
  isSnapshot?: boolean;
  onToggleChapterMastered: (chapterId: number) => void;
  onToggleSectionMastered: (sectionId: string) => void;
  onJumpToPractice: (chapterId: number, sectionId?: string) => void;
  onJumpToExtraPractice: (chapterId: number) => void;
  onJumpToTemplate: (templateId: string) => void;
  onJumpToLabCard: (labId: LabId) => void;
  onJumpToCardById: (cardId: string) => void;
  onMarkLabCompleted: (labId: LabId) => void;
  onEnterNextChapter: (chapterId: number) => void;
  onToggleDemoExpanded?: (cardId: string) => void;
}

export const KnowledgeDeckCard: React.FC<KnowledgeDeckCardProps> = React.memo(
  ({
    card,
    globalIndex,
    totalCards,
    chapter,
    nextChapter,
    chapterQuestionsCount,
    chapterExtraQuestionsCount,
    chapterAnsweredRight,
    isChapterMastered,
    isSectionMastered,
    isDemoCompleted,
    isHighlighted,
    isDemoVisibleAlongside,
    isDemoExpanded = false,
    isSnapshot = false,
    onToggleChapterMastered,
    onToggleSectionMastered,
    onJumpToPractice,
    onJumpToExtraPractice,
    onJumpToTemplate,
    onJumpToLabCard,
    onJumpToCardById,
    onMarkLabCompleted,
    onEnterNextChapter,
    onToggleDemoExpanded,
  }) => {
    /* ---------- 1. Chapter Overview Card ---------- */
    if (card.kind === 'overview') {
      return (
        <article
          id={isSnapshot ? undefined : card.id}
          className={`w-full min-w-0 rounded-2xl border bg-white p-5 sm:p-6 transition-colors ${
            isHighlighted
              ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
              : 'border-[#DCE6F1]'
          }`}
        >
          <div className="flex items-center justify-between gap-3 text-xs text-[#5D6D7E] mb-3">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#1B4F72] tabular-nums">
                {String(globalIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')}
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
                    onClick={() => onJumpToLabCard(lab.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>{lab.label}</span>
                  </button>
                ))}
                {chapter.recommendedTemplates.slice(0, 3).map((tplId) => {
                  const tpl = TEMPLATE_BY_ID.get(tplId);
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
                讲义刷题（{chapterAnsweredRight}/{chapterQuestionsCount}）
              </span>
            </button>
            {chapterExtraQuestionsCount > 0 && (
              <button
                type="button"
                onClick={() => onJumpToExtraPractice(chapter.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>拓展真题（{chapterExtraQuestionsCount}）</span>
              </button>
            )}
          </div>
        </article>
      );
    }

    /* ---------- 2. Knowledge Section Card ---------- */
    if (card.kind === 'section') {
      const sec = card.section;
      const secQuestionCount = SECTION_QUESTION_COUNT.get(sec.id) || 0;
      const demoCardId = sec.linkedLabId ? `demo-${sec.id}` : null;

      return (
        <section
          id={isSnapshot ? undefined : sec.id}
          className={`w-full min-w-0 rounded-2xl border bg-white p-5 sm:p-6 transition-colors duration-300 ${
            isHighlighted
              ? 'border-[#D35400] ring-4 ring-[#D35400]/25 shadow-md'
              : 'border-[#DCE6F1]'
          }`}
        >
          {/* Card Meta + Mastery Toggle */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-xs text-[#5D6D7E]">
              <span className="font-mono font-semibold text-[#1B4F72] tabular-nums">
                {String(globalIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')}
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
                isSectionMastered
                  ? 'text-[#059669] bg-[#ECFDF5]'
                  : 'text-[#5D6D7E] hover:text-[#1B4F72] hover:bg-[#F8FAFC]'
              }`}
            >
              {isSectionMastered ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3.5 h-3.5" />
              )}
              {isSectionMastered ? '本节已吃透' : '标记已学'}
            </button>
          </div>

          {/* Section Title & Summary */}
          <div className="mt-3.5">
            <h2 className="text-lg font-bold text-[#1B4F72] leading-snug">{sec.title}</h2>
            <p className="mt-1.5 text-[13.5px] text-[#475569] leading-relaxed indent-[2em]">
              <MathText text={sec.summary} />
            </p>
          </div>

          {/* Key Points */}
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
            <StaticDiagramFigure diagramId={sec.diagramId} caption={sec.diagramCaption} />
          )}
          {sec.secondaryDiagramId && (
            <StaticDiagramFigure
              diagramId={sec.secondaryDiagramId}
              caption={sec.secondaryDiagramCaption}
            />
          )}

          {/* Adaptive Independent LaTeX Formula Capsules */}
          {sec.formulas && sec.formulas.length > 0 && (
            <div className="mt-5">
              <div className="text-xs font-semibold text-[#1B4F72] mb-2.5">核心公式胶囊</div>
              <div className="flex flex-wrap gap-2.5 items-stretch">
                {sec.formulas.map((f, idx) => (
                  <div
                    key={idx}
                    className="formula-capsule inline-flex flex-col justify-between w-fit max-w-full rounded-2xl bg-[#EEF5FB]/90 border border-[#C5D6E8] px-4 py-2.5"
                  >
                    <div className="text-[11px] font-semibold text-[#5D6D7E] mb-1">{f.label}</div>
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
            {secQuestionCount > 0 && (
              <button
                type="button"
                onClick={() => onJumpToPractice(chapter.id, sec.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4F72] hover:text-[#2E86C1] transition-colors cursor-pointer"
              >
                <span>本节讲义题（{secQuestionCount}）</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {demoCardId && !isDemoVisibleAlongside && (
              <button
                type="button"
                onClick={() => onJumpToCardById(demoCardId)}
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
      return (
        <section
          id={isSnapshot ? undefined : card.id}
          className={`w-full min-w-0 rounded-2xl border bg-white p-4 sm:p-6 transition-colors ${
            isDemoExpanded
              ? 'border-[#2E86C1]/60 ring-1 ring-[#2E86C1]/15'
              : isHighlighted
                ? 'border-[#D35400] ring-2 ring-[#D35400]/20'
                : 'border-[#F0D9C4]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#F5D6B8]/70">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-[#D35400] tabular-nums">
                {String(globalIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')}
              </span>
              <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
              <span className="font-semibold text-[#D35400] inline-flex items-center gap-1">
                <PlayCircle className="w-3.5 h-3.5" />
                离线交互动画演示
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {isDemoCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669] whitespace-nowrap">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  已演练
                </span>
              )}
              {!isSnapshot && onToggleDemoExpanded && (
                <button
                  type="button"
                  onClick={() => onToggleDemoExpanded(card.id)}
                  aria-pressed={isDemoExpanded}
                  title={isDemoExpanded ? '退出宽屏演示 (Esc)' : '宽屏展开本动画卡片'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E86C1] ${
                    isDemoExpanded
                      ? 'bg-[#1B4F72] text-white border-[#1B4F72] hover:bg-[#153E5B]'
                      : 'bg-[#FEF5EC] text-[#D35400] border-[#F5D6B8] hover:bg-[#FDEBD6] hover:border-[#D35400]/50'
                  }`}
                >
                  {isDemoExpanded ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>收起宽屏</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>宽屏展开</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="mb-4">
            <h2 className="text-base font-bold text-[#1B4F72]">{card.demoTitle}</h2>
            <p className="text-xs text-[#5D6D7E] mt-0.5">
              配套考点：{card.sectionTitle} · 纯本地运算，支持逐步播放与调速
              {isDemoExpanded && ' · 宽屏模式（按 Esc 可快速收起）'}
            </p>
          </div>

          {isSnapshot ? (
            <div className="rounded-xl border border-[#F5D6B8] bg-[#FEF5EC]/50 py-14 text-center text-xs text-[#9A3412]">
              {card.demoTitle}
            </div>
          ) : (
            <InlineAlgoDemo
              labId={card.labId}
              isExpanded={isDemoExpanded}
              onComplete={onMarkLabCompleted}
            />
          )}
        </section>
      );
    }

    /* ---------- 4. Chapter Summary & Next-Chapter Card ---------- */
    return (
      <section
        id={isSnapshot ? undefined : card.id}
        className="w-full min-w-0 rounded-2xl border border-[#F5D6B8] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5"
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-[#5D6D7E] pb-3 border-b border-[#E2E8F0]">
            <span className="font-mono font-semibold text-[#D35400] tabular-nums">
              {String(globalIndex + 1).padStart(2, '0')} / {String(totalCards).padStart(2, '0')}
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
              刷本章讲义题（{chapterQuestionsCount} 题）
            </button>
            {chapterExtraQuestionsCount > 0 && (
              <button
                type="button"
                onClick={() => onJumpToExtraPractice(chapter.id)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FEF5EC] text-[#D35400] border border-[#F5D6B8] hover:bg-[#FDEBD6] transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                刷本章拓展真题（{chapterExtraQuestionsCount} 题）
              </button>
            )}
          </div>
        </div>

        {/* Explicit Next-Chapter Cue */}
        <div className="rounded-xl border border-[#C5D6E8] bg-[#EEF5FB]/85 p-4 space-y-3">
          <div className="text-xs font-semibold text-[#1B4F72]">
            {nextChapter
              ? `本章卡片已读完 · 即将进入 ${nextChapter.code}：${nextChapter.title}`
              : '恭喜！全书 10 章知识卡片已全部浏览完毕'}
          </div>
          <p className="text-xs text-[#475569] leading-relaxed indent-[2em]">
            {nextChapter
              ? '可直接按键盘右方向键 →，或在触屏设备上向左滑动，无缝进入下一章。'
              : '建议立即前往「讲义刷题」与「拓展真题」检验掌握度，或按 ← 键回看前序卡片。'}
          </p>
          {nextChapter && (
            <button
              type="button"
              onClick={() => onEnterNextChapter(nextChapter.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors cursor-pointer"
            >
              <span>
                进入 {nextChapter.code}：{nextChapter.title}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>
    );
  }
);
KnowledgeDeckCard.displayName = 'KnowledgeDeckCard';
