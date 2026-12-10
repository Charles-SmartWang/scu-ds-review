import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { computeKmpNext, simulateBfMatch, simulateKmpMatch } from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface KmpLabProps {
  onComplete: () => void;
}

const PRESETS = [
  { label: 'PPT 原题：abaabcac', text: 'acabaabaabcacaabc', pattern: 'abaabcac' },
  { label: 'BF 最坏退化：aaab', text: 'aaaaaaaaab', pattern: 'aaab' },
  { label: '汇编真题：AABAA', text: 'AABAACAABAA', pattern: 'AABAA' },
  { label: '全同陷阱：aaaaa', text: 'aaabaaaaa', pattern: 'aaaaa' },
];

export const KmpLab: React.FC<KmpLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [text, setText] = useState(PRESETS[0].text);
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [mode, setMode] = useState<'bf' | 'kmp' | 'quiz'>('kmp');
  const [userNext, setUserNext] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const stageScrollRef = useRef<HTMLDivElement | null>(null);

  const cleanPattern = pattern.trim() || 'abaabcac';
  const cleanText = text.trim() || 'acabaabaabcacaabc';

  const { next, details } = useMemo(() => computeKmpNext(cleanPattern), [cleanPattern]);
  const bfSteps = useMemo(() => simulateBfMatch(cleanText, cleanPattern), [cleanText, cleanPattern]);
  const kmpSteps = useMemo(() => simulateKmpMatch(cleanText, cleanPattern), [cleanText, cleanPattern]);

  const matchSteps = mode === 'bf' ? bfSteps : kmpSteps;
  const currentStep = matchSteps[Math.min(stepIdx, Math.max(0, matchSteps.length - 1))];

  const bfCompares = useMemo(
    () => bfSteps.filter((s) => s.status === 'match' || s.status === 'mismatch' || s.status === 'found').length,
    [bfSteps],
  );
  const bfBacktracks = useMemo(
    () => bfSteps.filter((s) => s.status === 'mismatch' && s.j > 0).length,
    [bfSteps],
  );
  const kmpCompares = useMemo(
    () => kmpSteps.filter((s) => s.status === 'match' || s.status === 'mismatch' || s.status === 'found').length,
    [kmpSteps],
  );

  // Automatically center-focus the moving comparison column (i / j) inside the horizontal viewport
  useEffect(() => {
    if (mode === 'quiz' || !currentStep || !stageScrollRef.current) return;
    const container = stageScrollRef.current;
    const cellPitch = 36; // w-8 (32px) + gap-1 (4px)
    const leadingOffset = 76; // p-4 (16px) + w-14 (56px) + gap-1 (4px)
    const focusCol =
      currentStep.status === 'found'
        ? currentStep.alignOffset + Math.floor(cleanPattern.length / 2)
        : Math.max(0, currentStep.i);
    const focusCenterX = leadingOffset + focusCol * cellPitch + 16;
    const targetScrollLeft = Math.max(0, focusCenterX - container.clientWidth / 2);
    container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
  }, [mode, stepIdx, currentStep, cleanPattern.length]);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setText(p.text);
    setPattern(p.pattern);
    setUserNext({});
    setChecked(false);
    setStepIdx(0);
  };

  const handleVerify = () => {
    setChecked(true);
    const allCorrect = next.every((val, idx) => String(val) === (userNext[idx] || '').trim());
    if (allCorrect) onComplete();
  };

  const handleAutoFill = () => {
    const filled: Record<number, string> = {};
    next.forEach((v, i) => {
      filled[i] = String(v);
    });
    setUserNext(filled);
    setChecked(true);
    onComplete();
  };

  const correctCount = checked
    ? next.filter((val, idx) => String(val) === (userNext[idx] || '').trim()).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Preset & Input Deck */}
      <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5D6D7E]">真题预设：</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  pattern === p.pattern && text === p.text
                    ? 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72]'
                    : 'bg-[#F8FAFC] border-[#DCE6F1] text-[#475569] hover:border-[#2E86C1]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF5FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('bf');
                setStepIdx(0);
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'bf' ? 'bg-white text-[#B91C1C] shadow-xs' : 'text-[#5D6D7E]'
              }`}
            >
              ① BF 朴素回溯动画
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('kmp');
                setStepIdx(0);
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'kmp' ? 'bg-white text-[#D35400] shadow-xs' : 'text-[#5D6D7E]'
              }`}
            >
              ② KMP 不回溯动画
            </button>
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'quiz' ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
              }`}
            >
              ③ 手算填表验算 next[]
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 @[640px]:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-medium text-[#5D6D7E]">模式串 P（0-indexed，最长 14 字符）</span>
            <input
              type="text"
              maxLength={14}
              value={pattern}
              onChange={(e) => {
                setPattern(e.target.value);
                setUserNext({});
                setChecked(false);
                setStepIdx(0);
              }}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72] focus:outline-none focus:border-[#2E86C1] focus:bg-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5D6D7E]">主串 T（供 BF 与 KMP 同步对比演示）</span>
            <input
              type="text"
              maxLength={28}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setStepIdx(0);
              }}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72] focus:outline-none focus:border-[#2E86C1] focus:bg-white"
            />
          </label>
        </div>

        {/* Side-by-side Live Cost Comparison Strip */}
        <div className="grid grid-cols-1 @[560px]:grid-cols-2 gap-2.5 pt-1 text-xs">
          <div
            className={`rounded-lg border px-3.5 py-2 flex items-center justify-between ${
              mode === 'bf' ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
            }`}
          >
            <span className="font-semibold">BF 朴素匹配（主串回溯）</span>
            <span className="font-mono tabular-nums font-bold">
              比较 {bfCompares} 次 · 回溯 {bfBacktracks} 次
            </span>
          </div>
          <div
            className={`rounded-lg border px-3.5 py-2 flex items-center justify-between ${
              mode === 'kmp' ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
            }`}
          >
            <span className="font-semibold">KMP 算法（主串 0 回溯）</span>
            <span className="font-mono tabular-nums font-bold">
              比较 {kmpCompares} 次 · 回溯 0 次
            </span>
          </div>
        </div>
      </div>

      {mode === 'quiz' ? (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#1B4F72]">
                填表自测：0-indexed 原始 <MathFormula tex="\text{next}[j]" /> 数组
              </h3>
              <p className="text-xs text-[#5D6D7E] mt-0.5">
                本课程约定：<MathFormula tex="\text{next}[0] = -1,\;\text{next}[1] = 0" />；<MathFormula tex="j \ge 2" /> 时取前串最长相等真前后缀长度。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleVerify}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
              >
                逐格验算
              </button>
              <button
                type="button"
                onClick={handleAutoFill}
                className="px-3 py-2 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
              >
                显示答案与推导
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserNext({});
                  setChecked(false);
                }}
                className="p-2 rounded-lg border border-[#DCE6F1] text-[#5D6D7E] hover:text-[#1B4F72] cursor-pointer"
                aria-label="重置"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center font-mono text-sm tabular-nums">
              <tbody>
                <tr className="bg-[#EEF5FB] text-[#1B4F72]">
                  <th className="px-3 py-2.5 text-xs font-sans font-semibold border border-[#C5D6E8] w-28">
                    下标 j
                  </th>
                  {details.map((d) => (
                    <td key={d.index} className="px-2 py-2.5 font-semibold border border-[#C5D6E8]">
                      {d.index}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="px-3 py-2.5 text-xs font-sans font-semibold bg-[#F8FAFC] text-[#334155] border border-[#DCE6F1]">
                    P[j]
                  </th>
                  {details.map((d) => (
                    <td key={d.index} className="px-2 py-2.5 font-bold text-[#1B4F72] border border-[#DCE6F1]">
                      {d.char}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="px-3 py-2.5 text-xs font-sans font-semibold bg-[#F8FAFC] text-[#D35400] border border-[#DCE6F1]">
                    填入 next[j]
                  </th>
                  {details.map((d) => {
                    const val = userNext[d.index] ?? '';
                    const isRight = checked ? val.trim() === String(d.nextVal) : null;
                    return (
                      <td key={d.index} className="p-1.5 border border-[#DCE6F1]">
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => {
                            setUserNext((prev) => ({ ...prev, [d.index]: e.target.value }));
                            if (checked) setChecked(false);
                          }}
                          placeholder="?"
                          className={`w-12 text-center py-1.5 rounded border font-mono text-sm focus:outline-none ${
                            isRight === true
                              ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold'
                              : isRight === false
                                ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] font-bold'
                                : 'border-[#C5D6E8] bg-white text-[#1E293B] focus:border-[#2E86C1]'
                          }`}
                        />
                      </td>
                    );
                  })}
                </tr>
                {checked && (
                  <tr className="bg-[#F8FAFC] text-xs">
                    <th className="px-3 py-2 font-sans font-semibold text-[#5D6D7E] border border-[#DCE6F1]">
                      标准 next[j]
                    </th>
                    {details.map((d) => (
                      <td key={d.index} className="px-2 py-2 font-bold text-[#1B4F72] border border-[#DCE6F1]">
                        {d.nextVal}
                      </td>
                    ))}
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {checked && (
            <div className="space-y-3">
              <div
                className={`rounded-lg px-4 py-3 text-sm flex items-center gap-2 ${
                  correctCount === next.length
                    ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF5EC] border border-[#F5D6B8] text-[#9A3412]'
                }`}
              >
                {correctCount === next.length ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" />
                )}
                <span className="font-medium tabular-nums">
                  验算结果：{correctCount} / {next.length} 格正确。
                  {correctCount === next.length && ' 1-indexed 口径只需全表 +1：[' + next.map((x) => x + 1).join(', ') + ']'}
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#DCE6F1]">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-[#EEF5FB] text-[#1B4F72]">
                    <tr>
                      <th className="px-3 py-2">位置 j</th>
                      <th className="px-3 py-2">前串 P[0..j-1]</th>
                      <th className="px-3 py-2">最长相等真前后缀</th>
                      <th className="px-3 py-2">next[j]</th>
                      <th className="px-3 py-2">失配右滑步长 <MathFormula tex="j - \text{next}[j]" /></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {details.map((d) => (
                      <tr key={d.index}>
                        <td className="px-3 py-2 font-mono font-semibold text-[#1B4F72]">
                          j={d.index} ('{d.char}')
                        </td>
                        <td className="px-3 py-2 font-mono">{d.prefixSubstr}</td>
                        <td className="px-3 py-2 font-mono text-[#D35400]">{d.longestMatch}</td>
                        <td className="px-3 py-2 font-mono font-bold">{d.nextVal}</td>
                        <td className="px-3 py-2 font-mono text-[#5D6D7E]">
                          {d.index} - ({d.nextVal}) = {d.index - d.nextVal} 格
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Step-by-step Matching Visualizer for BF (Backtracking) vs KMP (No Backtracking) */
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              {mode === 'bf' ? (
                <>
                  <h3 className="text-base font-bold text-[#991B1B]">
                    BF 朴素匹配动画（失配时主串回溯 <MathFormula tex="i = i - j + 1" />，模式串仅右移 1 格）
                  </h3>
                  <p className="text-xs text-[#5D6D7E] mt-0.5 font-mono">
                    无需预处理数组 · 最好 <MathFormula tex="O(m)" /> · 最坏 <MathFormula tex="O(n \times m)" />
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-base font-bold text-[#1B4F72]">
                    KMP 主串不回溯匹配动画（失配平滑右滑 <MathFormula tex="j - \text{next}[j]" /> 格）
                  </h3>
                  <p className="text-xs text-[#5D6D7E] mt-0.5 font-mono">
                    next = [{next.join(', ')}] · 复杂度 <MathFormula tex="O(n + m)" />
                  </p>
                </>
              )}
            </div>
          </div>

          <PlaybackBar
            totalSteps={matchSteps.length}
            currentStep={stepIdx}
            onChangeStep={setStepIdx}
            onReachEnd={onComplete}
            baseIntervalMs={900}
            label={mode === 'bf' ? 'BF 朴素匹配动画进度' : 'KMP 匹配动画进度'}
          />

          {currentStep && (
            <>
              {/* Visual Alignment Stage with Auto-Focus Horizontal Tracking & Smooth Motion Slide */}
              <div
                ref={stageScrollRef}
                className="overflow-x-auto rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-4 scroll-smooth"
              >
                <div className="relative inline-block space-y-2 font-mono pr-16">
                  {/* Moving i-pointer track above Text Row */}
                  <div className="flex items-center gap-1 h-5">
                    <span className="w-14 text-[10px] font-sans font-semibold text-[#1B4F72] shrink-0">
                      聚焦指针
                    </span>
                    <div className="relative flex-1 h-5">
                      <motion.div
                        animate={{ x: Math.max(0, currentStep.i) * 36 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className="absolute left-0 top-0 w-8 flex flex-col items-center justify-center"
                      >
                        <span
                          className={`text-[10px] font-bold leading-none ${
                            currentStep.status === 'mismatch'
                              ? 'text-[#DC2626]'
                              : currentStep.status === 'found'
                                ? 'text-[#059669]'
                                : 'text-[#1B4F72]'
                          }`}
                        >
                          i={currentStep.i}
                        </span>
                        <span
                          className={`text-[10px] leading-none ${
                            currentStep.status === 'mismatch' ? 'text-[#DC2626]' : 'text-[#1B4F72]'
                          }`}
                        >
                          ▼
                        </span>
                      </motion.div>
                    </div>
                  </div>

                  {/* Text Row */}
                  <div className="flex items-center gap-1">
                    <span className="w-14 text-xs font-sans font-semibold text-[#5D6D7E] shrink-0">主串 T</span>
                    {cleanText.split('').map((ch, idx) => {
                      const isCurI = idx === currentStep.i;
                      const inFoundWindow =
                        currentStep.status === 'found' &&
                        idx >= currentStep.alignOffset &&
                        idx < currentStep.alignOffset + cleanPattern.length;
                      return (
                        <div key={idx} className="flex flex-col items-center w-8 shrink-0">
                          <span className="text-[10px] text-[#94A3B8] mb-0.5 tabular-nums">{idx}</span>
                          <div
                            className={`w-8 h-9 rounded flex items-center justify-center text-sm font-bold border transition-all ${
                              inFoundWindow
                                ? 'bg-[#ECFDF5] border-[#059669] text-[#059669]'
                                : isCurI
                                  ? currentStep.status === 'mismatch'
                                    ? 'bg-[#FEF2F2] border-[#DC2626] text-[#DC2626] ring-2 ring-[#DC2626]/25 scale-105'
                                    : 'bg-[#EEF5FB] border-[#1B4F72] text-[#1B4F72] ring-2 ring-[#1B4F72]/25 scale-105'
                                  : 'bg-white border-[#DCE6F1] text-[#334155]'
                            }`}
                          >
                            {ch}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pattern Row smoothly sliding via Motion transform (cell 32px + gap 4px = 36px per step) */}
                  <div className="flex items-center gap-1">
                    <span className="w-14 text-xs font-sans font-semibold text-[#D35400] shrink-0">模式 P</span>
                    <motion.div
                      animate={{ x: Math.max(0, currentStep.alignOffset) * 36 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      className="flex items-center gap-1"
                    >
                      {cleanPattern.split('').map((ch, idx) => {
                        const isCurJ = idx === currentStep.j;
                        const matchedPrefix = currentStep.j > idx;
                        return (
                          <div key={idx} className="flex flex-col items-center w-8 shrink-0">
                            <div
                              className={`w-8 h-9 rounded flex items-center justify-center text-sm font-bold border transition-all ${
                                isCurJ
                                  ? currentStep.status === 'mismatch'
                                    ? 'bg-[#FEF2F2] border-[#DC2626] text-[#DC2626] ring-2 ring-[#DC2626]/25 scale-105'
                                    : 'bg-[#FEF5EC] border-[#D35400] text-[#D35400] ring-2 ring-[#D35400]/25 scale-105'
                                  : matchedPrefix
                                    ? 'bg-[#ECFDF5] border-[#059669] text-[#059669]'
                                    : 'bg-white border-[#C5D6E8] text-[#1B4F72]'
                              }`}
                            >
                              {ch}
                            </div>
                            <span className="text-[10px] text-[#94A3B8] mt-0.5 tabular-nums">
                              {mode === 'bf' ? `j=${idx}` : next[idx]}
                            </span>
                            <span
                              className={`h-3.5 text-[10px] font-bold leading-none ${
                                isCurJ ? 'text-[#D35400]' : 'text-transparent'
                              }`}
                            >
                              ▲j
                            </span>
                          </div>
                        );
                      })}
                    </motion.div>
                  </div>
                </div>
              </div>

              <div className={getWideSplitClass(isExpanded)}>
                <div
                  className={`rounded-lg px-4 py-3 text-sm font-medium border leading-relaxed ${
                    currentStep.status === 'found'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : currentStep.status === 'mismatch'
                        ? 'bg-[#FEF5EC] border-[#F5D6B8] text-[#9A3412]'
                        : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                  }`}
                >
                  {currentStep.desc}
                </div>

                {isExpanded && (
                  <div className="rounded-lg border border-[#DCE6F1] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-mono text-[#334155] space-y-1.5 tabular-nums">
                    <div className="font-sans font-semibold text-[#1B4F72]">
                      当前指针与 {mode === 'kmp' ? 'next[] 速查' : '回溯状态'}
                    </div>
                    <div>
                      i = <strong className="text-[#1B4F72]">{currentStep.i}</strong> · j ={' '}
                      <strong className="text-[#D35400]">{currentStep.j}</strong> · 对齐偏移 ={' '}
                      <strong>{currentStep.alignOffset}</strong>
                    </div>
                    {mode === 'kmp' && (
                      <div className="text-[11px] text-[#5D6D7E] break-all">
                        next = [{next.join(', ')}]
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
