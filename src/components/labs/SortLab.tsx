import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  simulateBuildMinHeap,
  simulateMergeSort,
  simulateQuickSortPartition,
  simulateRadixSortLSD,
  simulateShellSort,
} from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula, MathText } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface SortLabProps {
  onComplete: () => void;
}

type SortSubMode = 'quicksort' | 'merge' | 'shell' | 'heap' | 'radix';

export const SortLab: React.FC<SortLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [subMode, setSubMode] = useState<SortSubMode>('quicksort');

  // QuickSort state
  const [qsInput, setQsInput] = useState('12, 2, 16, 30, 8, 28, 4, 10, 20, 6, 18');
  const [qsStep, setQsStep] = useState(0);

  // MergeSort state
  const [mergeInput, setMergeInput] = useState('38, 27, 43, 10, 82, 19, 55, 12');
  const [mergeStep, setMergeStep] = useState(0);

  // ShellSort state
  const [shellInput, setShellInput] = useState('49, 38, 65, 97, 76, 13, 27, 49, 55, 4');
  const [shellStep, setShellStep] = useState(0);

  // Heap state
  const [heapStep, setHeapStep] = useState(0);
  const heapItems = ['q', 'g', 'm', 'z', 'a', 'n', 'p', 'x', 'h'];

  // Radix state
  const radixInput = [73, 22, 93, 43, 55, 14, 28, 65];
  const [radixPassIdx, setRadixPassIdx] = useState(0);

  const parseNums = (raw: string, fallback: number[]) => {
    const arr = raw
      .split(/[,，\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 12);
    return arr.length >= 2 ? arr : fallback;
  };

  const qsNums = useMemo(() => parseNums(qsInput, [12, 2, 16, 30, 8]), [qsInput]);
  const qsSteps = useMemo(() => simulateQuickSortPartition(qsNums), [qsNums]);
  const curQs = qsSteps[Math.min(qsStep, Math.max(0, qsSteps.length - 1))];
  const qsMax = useMemo(() => Math.max(...qsNums.map(Math.abs), 1), [qsNums]);

  const mergeNums = useMemo(() => parseNums(mergeInput, [38, 27, 43, 10]), [mergeInput]);
  const mergeSteps = useMemo(() => simulateMergeSort(mergeNums), [mergeNums]);
  const curMerge = mergeSteps[Math.min(mergeStep, Math.max(0, mergeSteps.length - 1))];
  const mergeMax = useMemo(() => Math.max(...mergeNums.map(Math.abs), 1), [mergeNums]);

  const shellNums = useMemo(() => parseNums(shellInput, [49, 38, 65, 97, 76, 13]), [shellInput]);
  const shellSteps = useMemo(() => simulateShellSort(shellNums), [shellNums]);
  const curShell = shellSteps[Math.min(shellStep, Math.max(0, shellSteps.length - 1))];
  const shellMax = useMemo(() => Math.max(...shellNums.map(Math.abs), 1), [shellNums]);

  const heapSteps = useMemo(() => simulateBuildMinHeap(heapItems), []);
  const curHeap = heapSteps[Math.min(heapStep, heapSteps.length - 1)];

  const radixPasses = useMemo(() => simulateRadixSortLSD(radixInput), []);
  const curRadix = radixPasses[Math.min(radixPassIdx, radixPasses.length - 1)];

  const heapCoords = [
    { x: 260, y: 34 },
    { x: 140, y: 94 },
    { x: 380, y: 94 },
    { x: 80, y: 158 },
    { x: 200, y: 158 },
    { x: 320, y: 158 },
    { x: 440, y: 158 },
    { x: 48, y: 218 },
    { x: 112, y: 218 },
  ];

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF5FB] rounded-lg">
        {[
          { id: 'quicksort', label: '① 快速排序填坑动画' },
          { id: 'merge', label: '② 二路归并分治动画' },
          { id: 'shell', label: '③ 希尔排序分组动画' },
          { id: 'heap', label: '④ 建小顶堆树-数组动画' },
          { id: 'radix', label: '⑤ 链式基数排序 LSD' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSubMode(m.id as SortSubMode)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              subMode === m.id ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E] hover:text-[#1B4F72]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* ==================== 1. QuickSort Partition ==================== */}
      {subMode === 'quicksort' && curQs && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="flex-1 min-w-[260px]">
              <span className="text-xs font-medium text-[#5D6D7E]">
                待划分序列（默认学长笔记真题 9.3，取首元素为枢轴 pivot）
              </span>
              <input
                type="text"
                value={qsInput}
                onChange={(e) => {
                  setQsInput(e.target.value);
                  setQsStep(0);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
              />
            </label>
            <div className="text-xs text-[#5D6D7E]">
              <MathFormula tex="\text{平均 } O(n\log_2 n),\;\text{最坏 } O(n^2)" />
            </div>
          </div>

          <PlaybackBar
            totalSteps={qsSteps.length}
            currentStep={qsStep}
            onChangeStep={setQsStep}
            onReachEnd={onComplete}
            baseIntervalMs={1100}
            label="快速排序动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            {/* Animated Proportional Bar Chart + Array Stage */}
            <div className="overflow-x-auto rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-5">
              <div className="mb-4 flex flex-wrap items-center gap-4 text-xs font-mono">
                <span className="font-semibold text-[#D35400]">枢轴 pivot = {curQs.pivot}</span>
                <span className="text-[#1B4F72]">low = {curQs.low}</span>
                <span className="text-[#2E86C1]">high = {curQs.high}</span>
                <span className="text-[#5D6D7E]">坑位 pit = [{curQs.pitIndex}]</span>
              </div>

              <div
                className={`flex items-end gap-2 pt-6 pb-2 font-mono tabular-nums ${
                  isExpanded ? 'h-[225px]' : 'h-[195px]'
                }`}
              >
                {curQs.arr.map((val, idx) => {
                  const isPit = val === null;
                  const isDonePivot = curQs.phase === 'done' && idx === curQs.low;
                  const isLow = idx === curQs.low;
                  const isHigh = idx === curQs.high;
                  const heightPct = isPit ? 18 : Math.max(18, Math.round((Math.abs(val) / qsMax) * 100));

                  return (
                    <div key={idx} className="flex flex-col items-center justify-end h-full w-11 shrink-0">
                      <motion.div
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className={`w-9 rounded-t-md flex items-start justify-center pt-1.5 text-xs font-bold border-2 ${
                          isDonePivot
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                            : isPit
                              ? 'bg-[#FEF5EC] border-dashed border-[#D35400] text-[#D35400]'
                              : 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72]'
                        }`}
                      >
                        {isPit ? '坑' : val}
                      </motion.div>
                      <span className="text-[10px] text-[#94A3B8] mt-1">[{idx}]</span>
                      <div className="h-4 text-[10px] font-bold flex items-center gap-1">
                        {isLow && <span className="text-[#1B4F72]">L</span>}
                        {isHigh && <span className="text-[#D35400]">H</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div
                className={`rounded-lg px-4 py-3 text-sm font-medium border leading-relaxed ${
                  curQs.phase === 'done'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                }`}
              >
                {curQs.desc}
              </div>
              <div className="rounded-lg border border-[#DCE6F1] bg-[#F8FAFC] p-3.5 text-xs text-[#475569] space-y-1.5">
                <div className="font-semibold text-[#1B4F72]">挖坑填数法手算要点</div>
                <p>• 首元素取出作 pivot，左侧留出初始坑位。</p>
                <p>• high 从右往左找 &lt; pivot 填入左坑；low 从左往右找 &gt; pivot 填入右坑。</p>
                <p>• 相遇时将 pivot 填入最终坑位，一趟确定一个枢轴最终位置。</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. Merge Sort ==================== */}
      {subMode === 'merge' && curMerge && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="flex-1 min-w-[260px]">
              <span className="text-xs font-medium text-[#5D6D7E]">待归并序列（自定义整数，逗号分隔）</span>
              <input
                type="text"
                value={mergeInput}
                onChange={(e) => {
                  setMergeInput(e.target.value);
                  setMergeStep(0);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
              />
            </label>
            <div className="text-xs text-[#5D6D7E]">
              <MathFormula tex="\text{恒为 } \Theta(n\log_2 n),\;\text{空间 } O(n),\;\text{稳定}" />
            </div>
          </div>

          <PlaybackBar
            totalSteps={mergeSteps.length}
            currentStep={mergeStep}
            onChangeStep={setMergeStep}
            onReachEnd={onComplete}
            baseIntervalMs={1000}
            label="二路归并动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="overflow-x-auto rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-5">
              <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-mono">
                <span className="text-[#1B4F72] font-semibold">
                  当前活跃区间：[{curMerge.activeRange[0]} .. {curMerge.activeRange[1]}]
                </span>
                {curMerge.mid !== undefined && (
                  <span className="text-[#D35400]">中点 mid = {curMerge.mid}</span>
                )}
                <span className="text-[#059669]">
                  绿色柱 = 刚完成合并的有序段
                </span>
              </div>

              <div
                className={`flex items-end gap-2.5 pt-5 pb-1 font-mono tabular-nums ${
                  isExpanded ? 'h-[215px]' : 'h-[185px]'
                }`}
              >
                {curMerge.arr.map((val, idx) => {
                  const inRange = idx >= curMerge.activeRange[0] && idx <= curMerge.activeRange[1];
                  const isMerged = curMerge.mergedIndices.includes(idx);
                  const isLeftHalf = inRange && curMerge.mid !== undefined && idx <= curMerge.mid;
                  const heightPct = Math.max(18, Math.round((Math.abs(val) / mergeMax) * 100));

                  return (
                    <div key={idx} className="flex flex-col items-center justify-end h-full w-11 shrink-0">
                      <motion.div
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className={`w-9 rounded-t-md flex items-start justify-center pt-1.5 text-xs font-bold border-2 ${
                          isMerged
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                            : isLeftHalf
                              ? 'bg-[#EEF5FB] border-[#1B4F72] text-[#1B4F72]'
                              : inRange
                                ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                                : 'bg-white border-[#CBD5E1] text-[#94A3B8]'
                        }`}
                      >
                        {val}
                      </motion.div>
                      <span className="text-[10px] text-[#94A3B8] mt-1">[{idx}]</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              className={`rounded-lg px-4 py-3.5 text-sm font-medium border leading-relaxed ${
                curMerge.phase === 'done'
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
              }`}
            >
              <MathText text={curMerge.desc} />
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. Shell Sort ==================== */}
      {subMode === 'shell' && curShell && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="flex-1 min-w-[260px]">
              <span className="text-xs font-medium text-[#5D6D7E]">待排序序列（增量默认 d = ⌊n/2⌋, ⌊n/4⌋, ..., 1）</span>
              <input
                type="text"
                value={shellInput}
                onChange={(e) => {
                  setShellInput(e.target.value);
                  setShellStep(0);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
              />
            </label>
            <div className="text-xs text-[#5D6D7E]">
              <MathFormula tex="\text{约 } O(n^{1.3}),\;\text{空间 } O(1),\;\text{不稳定}" />
            </div>
          </div>

          <PlaybackBar
            totalSteps={shellSteps.length}
            currentStep={shellStep}
            onChangeStep={setShellStep}
            onReachEnd={onComplete}
            baseIntervalMs={950}
            label="希尔排序动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="overflow-x-auto rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-5">
              <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-mono">
                <span className="font-bold text-[#D35400]">当前步长增量 d = {curShell.gap}</span>
                <span className="text-[#1B4F72]">蓝色 = 同组（相距 d）元素</span>
                <span className="text-[#D35400]">橙色 = 发生插入前移</span>
              </div>

              <div
                className={`flex items-end gap-2 pt-5 pb-1 font-mono tabular-nums ${
                  isExpanded ? 'h-[215px]' : 'h-[185px]'
                }`}
              >
                {curShell.arr.map((val, idx) => {
                  const isMoved = curShell.movedIndices.includes(idx);
                  const inGroup = curShell.groupIndices.includes(idx);
                  const heightPct = Math.max(18, Math.round((Math.abs(val) / shellMax) * 100));

                  return (
                    <div key={idx} className="flex flex-col items-center justify-end h-full w-11 shrink-0">
                      <motion.div
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className={`w-9 rounded-t-md flex items-start justify-center pt-1.5 text-xs font-bold border-2 ${
                          curShell.phase === 'done'
                            ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                            : isMoved
                              ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                              : inGroup
                                ? 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72]'
                                : 'bg-white border-[#CBD5E1] text-[#64748B]'
                        }`}
                      >
                        {val}
                      </motion.div>
                      <span className="text-[10px] text-[#94A3B8] mt-1">[{idx}]</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              className={`rounded-lg px-4 py-3.5 text-sm font-medium border leading-relaxed ${
                curShell.phase === 'done'
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
              }`}
            >
              <MathText text={curShell.desc} />
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. Build Min-Heap ==================== */}
      {subMode === 'heap' && curHeap && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#1B4F72]">
                建小顶堆零跳步筛选（讲义真题：q, g, m, z, a, n, p, x, h）
              </h3>
              <p className="text-xs text-[#5D6D7E] mt-0.5 tabular-nums">
                从 <MathFormula tex="\lfloor n/2 \rfloor = 4" /> 倒序向下筛选 · 建堆时间复杂度 <MathFormula tex="O(n)" />
              </p>
            </div>
          </div>

          <PlaybackBar
            totalSteps={heapSteps.length}
            currentStep={heapStep}
            onChangeStep={setHeapStep}
            onReachEnd={onComplete}
            baseIntervalMs={1100}
            label="建堆动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] overflow-hidden">
              <svg
                viewBox="0 0 520 255"
                className={`w-full h-auto ${isExpanded ? 'max-h-[370px]' : 'max-h-[250px]'}`}
              >
                {curHeap.arr.map((_, idx) => {
                  const nodeNum = idx + 1;
                  const parentNum = Math.floor(nodeNum / 2);
                  if (parentNum < 1) return null;
                  const p = heapCoords[parentNum - 1];
                  const c = heapCoords[idx];
                  return (
                    <line
                      key={`he-${nodeNum}`}
                      x1={p.x}
                      y1={p.y}
                      x2={c.x}
                      y2={c.y}
                      stroke="#94A3B8"
                      strokeWidth="2"
                    />
                  );
                })}
                {curHeap.arr.map((ch, idx) => {
                  const nodeNum = idx + 1;
                  const pt = heapCoords[idx];
                  const isActive = nodeNum === curHeap.activeIdx;
                  const isSwapped = nodeNum === curHeap.swappedWith;
                  return (
                    <g key={`hn-${nodeNum}`}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive || isSwapped ? 21 : 19}
                        fill={isActive || isSwapped ? '#FEF5EC' : '#EEF5FB'}
                        stroke={isActive || isSwapped ? '#D35400' : '#1B4F72'}
                        strokeWidth={isActive || isSwapped ? 2.6 : 1.8}
                        style={{ transition: 'all 280ms ease' }}
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 5}
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight="700"
                        fill={isActive || isSwapped ? '#D35400' : '#1B4F72'}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {ch}
                      </text>
                      <text
                        x={pt.x + 22}
                        y={pt.y - 11}
                        fontSize="10"
                        fill="#64748B"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        [{nodeNum}]
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#5D6D7E] mb-2">同步一维数组状态（1-indexed）：</div>
                <div className="flex flex-wrap gap-1.5 font-mono text-sm">
                  {curHeap.arr.map((ch, idx) => {
                    const n = idx + 1;
                    const hl = n === curHeap.activeIdx || n === curHeap.swappedWith;
                    return (
                      <div
                        key={n}
                        className={`w-10 py-1.5 text-center rounded border font-bold transition-colors ${
                          hl
                            ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                            : 'bg-[#F8FAFC] border-[#DCE6F1] text-[#1B4F72]'
                        }`}
                      >
                        <div className="text-[9px] font-normal text-[#94A3B8]">[{n}]</div>
                        {ch}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="rounded-lg bg-[#EEF5FB] border border-[#C5D6E8] p-4 text-sm text-[#1B4F72] leading-relaxed">
                {curHeap.desc}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. LSD Radix Sort ==================== */}
      {subMode === 'radix' && curRadix && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#1B4F72]">
                链式基数排序 LSD（真题 9.4：[73, 22, 93, 43, 55, 14, 28, 65]）
              </h3>
              <p className="text-xs text-[#5D6D7E] mt-0.5">
                {curRadix.passName} · 复杂度 <MathFormula tex="O(d(n+r))" />
              </p>
            </div>
          </div>

          <PlaybackBar
            totalSteps={radixPasses.length}
            currentStep={radixPassIdx}
            onChangeStep={setRadixPassIdx}
            onReachEnd={onComplete}
            baseIntervalMs={1500}
            label="基数排序趟次进度"
          />

          <div
            className={`grid grid-cols-2 @[440px]:grid-cols-5 ${
              isExpanded ? '@[920px]:grid-cols-10' : ''
            } gap-2.5 font-mono text-xs tabular-nums`}
          >
            {curRadix.buckets.map((b, digit) => (
              <div
                key={digit}
                className={`rounded-lg border p-3 transition-colors ${
                  b.length > 0 ? 'bg-[#EEF5FB]/60 border-[#C5D6E8]' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="text-[11px] font-sans font-semibold text-[#5D6D7E] mb-1.5">桶 {digit}</div>
                {b.length === 0 ? (
                  <div className="text-[#94A3B8]">空</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {b.map((num, i) => (
                      <motion.span
                        key={`${digit}-${num}-${i}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-2 py-0.5 rounded bg-white border border-[#C5D6E8] font-bold text-[#1B4F72]"
                      >
                        {num}
                      </motion.span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-sm font-mono text-[#065F46]">
            本趟按桶 0~9 顺序收集结果：[{curRadix.collected.join(', ')}]
          </div>
        </div>
      )}
    </div>
  );
};
