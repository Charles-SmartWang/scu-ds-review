import React, { useState } from 'react';
import { BookOpen, CheckCircle2, RotateCcw, X, ArrowRight } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import { EXAM_QUESTIONS } from '../data/questions';
import { EXTRA_SCU_QUESTIONS } from '../data/extraQuestions';
import { ALGORITHM_TEMPLATES } from '../data/templates';
import { StudyProgressState } from '../types';
import { MathText } from './MathText';

interface ProgressDrawerProps {
  open: boolean;
  progress: StudyProgressState;
  onClose: () => void;
  onReset: () => void;
  onJumpToChapter: (chapterId: number) => void;
  onJumpToGuideWrongBook: () => void;
  onJumpToExtraWrongBook: () => void;
  onJumpToQuestionGuide: (chapterId: number, sectionId: string) => void;
}

export const ProgressDrawer: React.FC<ProgressDrawerProps> = ({
  open,
  progress,
  onClose,
  onReset,
  onJumpToChapter,
  onJumpToGuideWrongBook,
  onJumpToExtraWrongBook,
  onJumpToQuestionGuide,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const guideWrong = EXAM_QUESTIONS.filter((q) => progress.wrongQuestionIds.includes(q.id));
  const extraWrong = EXTRA_SCU_QUESTIONS.filter((q) => progress.wrongQuestionIds.includes(q.id));

  const guideAnswered = EXAM_QUESTIONS.filter((q) => Boolean(progress.answeredQuestions[q.id]));
  const guideCorrect = guideAnswered.filter((q) => progress.answeredQuestions[q.id]?.isCorrect).length;

  const extraAnswered = EXTRA_SCU_QUESTIONS.filter((q) => Boolean(progress.answeredQuestions[q.id]));
  const extraCorrect = extraAnswered.filter((q) => progress.answeredQuestions[q.id]?.isCorrect).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/35 backdrop-blur-[1px]">
      <div
        className="w-full max-w-md bg-white h-full border-l border-[#DCE6F1] flex flex-col shadow-xl"
        role="dialog"
        aria-label="错题本与本地复习进度"
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1B4F72]">复习进度与双题库错题本</h2>
            <p className="text-xs text-[#5D6D7E] mt-0.5">讲义核心题与 SCU 拓展题独立统计，本地自动保存</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#5D6D7E] hover:bg-[#F8FAFC] hover:text-[#1B4F72] cursor-pointer"
            aria-label="关闭抽屉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Separated Stats Grid */}
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-xl border border-[#C5D6E8] bg-[#EEF5FB]/60 p-3.5">
              <div className="text-xs text-[#1B4F72] font-medium">讲义同步题答对</div>
              <div className="mt-1 text-xl font-bold text-[#1B4F72]">
                {guideCorrect} / {EXAM_QUESTIONS.length}
              </div>
              <div className="text-[11px] text-[#5D6D7E] mt-0.5">
                已答 {guideAnswered.length} · 错题 {guideWrong.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#F5D6B8] bg-[#FEF5EC]/80 p-3.5">
              <div className="text-xs text-[#9A3412] font-medium">SCU 拓展题答对</div>
              <div className="mt-1 text-xl font-bold text-[#D35400]">
                {extraCorrect} / {EXTRA_SCU_QUESTIONS.length}
              </div>
              <div className="text-[11px] text-[#7C2D12] mt-0.5">
                已答 {extraAnswered.length} · 错题 {extraWrong.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#DCE6F1] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#5D6D7E]">章节讲义掌握</div>
              <div className="mt-1 text-lg font-bold text-[#1B4F72]">
                {progress.masteredChapters.length} / {CHAPTERS.length}
              </div>
            </div>
            <div className="rounded-xl border border-[#DCE6F1] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#5D6D7E]">交互演示 / 模板</div>
              <div className="mt-1 text-lg font-bold text-[#059669]">
                {progress.completedLabs.length}/13 · {progress.masteredTemplates.length}/{ALGORITHM_TEMPLATES.length}
              </div>
            </div>
          </div>

          {/* 1. In-Guide Wrong Question Book */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-bold text-[#1B4F72]">讲义同步错题（{guideWrong.length}）</h3>
              {guideWrong.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToGuideWrongBook();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4F72] hover:underline cursor-pointer"
                >
                  重刷讲义错题
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {guideWrong.length === 0 ? (
              <div className="rounded-lg border border-[#DCE6F1] bg-[#F8FAFC] p-3.5 text-xs text-[#5D6D7E]">
                讲义核心题库暂无错题记录。
              </div>
            ) : (
              <div className="space-y-2">
                {guideWrong.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-[#C5D6E8] bg-[#EEF5FB]/40 p-3 space-y-1.5"
                  >
                    <div className="text-[11px] text-[#1B4F72] font-medium">
                      讲义同步 · 第 {q.chapterId} 章 · {q.source}
                    </div>
                    <div className="text-xs text-[#1E293B] line-clamp-2 leading-relaxed">
                      <MathText text={q.prompt} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToQuestionGuide(q.chapterId, q.sectionId);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B4F72] hover:text-[#2E86C1] cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      回看对应讲义考点
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Out-of-Guide SCU Extra Wrong Question Book */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-sm font-bold text-[#D35400]">讲义外 SCU 拓展错题（{extraWrong.length}）</h3>
              {extraWrong.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToExtraWrongBook();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400] hover:underline cursor-pointer"
                >
                  重刷拓展错题
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {extraWrong.length === 0 ? (
              <div className="rounded-lg border border-[#F5D6B8] bg-[#FEF5EC]/40 p-3.5 text-xs text-[#7C2D12]">
                讲义外 SCU 拓展题库暂无错题记录。
              </div>
            ) : (
              <div className="space-y-2">
                {extraWrong.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-[#F5D6B8] bg-[#FEF5EC]/60 p-3 space-y-1.5"
                  >
                    <div className="text-[11px] text-[#9A3412] font-medium">
                      讲义外拓展 · 第 {q.chapterId} 章 · {q.source}
                    </div>
                    <div className="text-xs text-[#1E293B] line-clamp-2 leading-relaxed">
                      <MathText text={q.prompt} />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToQuestionGuide(q.chapterId, q.sectionId);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D35400] hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      回看关联讲义考点
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Per-chapter mastery overview */}
          <div>
            <h3 className="text-sm font-bold text-[#1B4F72] mb-2.5">全书 10 章掌握清单</h3>
            <div className="space-y-1.5">
              {CHAPTERS.map((ch) => {
                const mastered = progress.masteredChapters.includes(ch.id);
                const chGuide = EXAM_QUESTIONS.filter((q) => q.chapterId === ch.id);
                const chExtra = EXTRA_SCU_QUESTIONS.filter((q) => q.chapterId === ch.id);
                const gRight = chGuide.filter((q) => progress.answeredQuestions[q.id]?.isCorrect).length;
                const eRight = chExtra.filter((q) => progress.answeredQuestions[q.id]?.isCorrect).length;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onJumpToChapter(ch.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#E2E8F0] hover:border-[#2E86C1] hover:bg-[#F8FAFC] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#1E293B]">
                      {mastered ? (
                        <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-[#CBD5E1] inline-block" />
                      )}
                      <span>
                        {ch.code} {ch.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#5D6D7E]">
                      讲义 {gRight}/{chGuide.length} · 拓展 {eRight}/{chExtra.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Reset */}
        <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5D6D7E] hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置全部本地复习进度
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#DC2626] font-medium">确认清空所有进度与错题？</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded border border-[#DCE6F1] bg-white text-[#475569] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 rounded bg-[#DC2626] text-white font-semibold cursor-pointer"
                >
                  确认清空
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
