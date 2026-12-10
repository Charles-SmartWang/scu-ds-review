import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PlaybackBar } from '../PlaybackBar';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface BstBinaryLabProps {
  onComplete: () => void;
}

const SORTED_ARR = [5, 13, 19, 21, 37, 56, 64, 75, 80, 88, 92];
const TARGET_PRESETS = [
  { label: '查找成功：21', target: 21 },
  { label: '查找成功：88', target: 88 },
  { label: '查找失败：40', target: 40 },
];

interface BinaryStep {
  low: number;
  high: number;
  mid: number;
  status: 'compare' | 'found' | 'notfound';
  comparisons: number;
  desc: string;
}

function buildBinarySearchSteps(arr: number[], target: number): BinaryStep[] {
  const steps: BinaryStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  let cmp = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    cmp += 1;
    if (arr[mid] === target) {
      steps.push({
        low,
        high,
        mid,
        status: 'found',
        comparisons: cmp,
        desc: `第 ${cmp} 次比较：mid = ⌊(${low}+${high})/2⌋ = ${mid}，A[${mid}] = ${arr[mid]} == ${target}，查找成功！`,
      });
      return steps;
    } else if (target < arr[mid]) {
      steps.push({
        low,
        high,
        mid,
        status: 'compare',
        comparisons: cmp,
        desc: `第 ${cmp} 次比较：mid = ${mid}，目标 ${target} < A[${mid}](${arr[mid]})，区间左缩 → high = ${mid - 1}。`,
      });
      high = mid - 1;
    } else {
      steps.push({
        low,
        high,
        mid,
        status: 'compare',
        comparisons: cmp,
        desc: `第 ${cmp} 次比较：mid = ${mid}，目标 ${target} > A[${mid}](${arr[mid]})，区间右缩 → low = ${mid + 1}。`,
      });
      low = mid + 1;
    }
  }

  steps.push({
    low,
    high,
    mid: -1,
    status: 'notfound',
    comparisons: cmp,
    desc: `此时 low(${low}) > high(${high})，区间为空！共比较 ${cmp} 次（≤ ⌊log₂11⌋+1 = 4），查找失败。`,
  });
  return steps;
}

const BST_DELETE_STEPS = [
  {
    rootVal: '50',
    rightLeftVal: '60',
    showRightLeft: true,
    highlight: '50',
    desc: '目标：删除度为 2 的根结点 50。绝不能直接断开子树，必须寻找“中序后继”（右子树最左下角结点）！',
  },
  {
    rootVal: '50',
    rightLeftVal: '60',
    showRightLeft: true,
    highlight: '60',
    desc: '向右走一步到 70，再一路向左探底，锁定中序后继结点 60（右子树最小元素，必无左孩子）。',
  },
  {
    rootVal: '60',
    rightLeftVal: '60',
    showRightLeft: true,
    highlight: 'both',
    desc: '用中序后继的值 60 覆盖原 50 结点的值，此时 BST 左小右大顺序性质依然严格保持。',
  },
  {
    rootVal: '60',
    rightLeftVal: '',
    showRightLeft: false,
    highlight: 'done',
    desc: '删除原 60 结点（将其右孩子 65 接回 70 的左孩子位）。度为 2 删除转化为度 ≤ 1 删除，任务完成！',
  },
];

export const BstBinaryLab: React.FC<BstBinaryLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [mode, setMode] = useState<'binary' | 'bstDel'>('binary');
  const [target, setTarget] = useState(21);
  const [stepIdx, setStepIdx] = useState(0);

  const binarySteps = useMemo(() => buildBinarySearchSteps(SORTED_ARR, target), [target]);
  const totalSteps = mode === 'binary' ? binarySteps.length : BST_DELETE_STEPS.length;
  const safeIdx = Math.min(stepIdx, totalSteps - 1);

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 bg-[#EEF5FB] rounded-xl">
        <button
          type="button"
          onClick={() => {
            setMode('binary');
            setStepIdx(0);
          }}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'binary' ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ① 折半查找区间收缩动画
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('bstDel');
            setStepIdx(0);
          }}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'bstDel' ? 'bg-white text-[#D35400] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ② BST 删除度 2 结点动画
        </button>
      </div>

      {mode === 'binary' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {TARGET_PRESETS.map((p) => (
            <button
              key={p.target}
              type="button"
              onClick={() => {
                setTarget(p.target);
                setStepIdx(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                target === p.target
                  ? 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72] font-semibold'
                  : 'bg-[#F8FAFC] border-[#DCE6F1] text-[#475569]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <PlaybackBar
        totalSteps={totalSteps}
        currentStep={safeIdx}
        onChangeStep={setStepIdx}
        onReachEnd={onComplete}
        baseIntervalMs={1100}
        label={mode === 'binary' ? '折半收缩步进' : 'BST 删除步进'}
      />

      {mode === 'binary' ? (
        (() => {
          const st = binarySteps[safeIdx];
          return (
            <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
              <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 overflow-x-auto">
                <div className="flex items-end gap-1 min-w-[420px] font-mono">
                  {SORTED_ARR.map((val, idx) => {
                    const inRange = idx >= st.low && idx <= st.high;
                    const isMid = idx === st.mid;
                    const isLow = idx === st.low;
                    const isHigh = idx === st.high;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center">
                        <span className="h-4 text-[9px] font-bold text-[#D35400]">
                          {isMid ? 'mid' : ''}
                        </span>
                        <motion.div
                          animate={{ scale: isMid ? 1.08 : 1 }}
                          className={`w-full h-10 rounded-lg border flex items-center justify-center text-xs font-bold transition-colors ${
                            isMid && st.status === 'found'
                              ? 'bg-[#ECFDF5] border-[#059669] text-[#059669] ring-2 ring-[#059669]/25'
                              : isMid
                                ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400] ring-2 ring-[#D35400]/25'
                                : inRange
                                  ? 'bg-white border-[#2E86C1] text-[#1B4F72]'
                                  : 'bg-[#E2E8F0]/60 border-[#CBD5E1] text-[#94A3B8]'
                          }`}
                        >
                          {val}
                        </motion.div>
                        <span className="text-[10px] text-[#64748B] mt-0.5 tabular-nums">{idx}</span>
                        <span className="h-3.5 text-[9px] font-bold text-[#1B4F72]">
                          {isLow && isHigh ? 'L/H' : isLow ? 'low' : isHigh ? 'high' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div
                  className={`rounded-xl px-3.5 py-3 text-xs sm:text-[13px] leading-relaxed border ${
                    st.status === 'found'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : st.status === 'notfound'
                        ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                        : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                  }`}
                >
                  {st.desc}
                </div>
                <div className="rounded-xl border border-[#DCE6F1] bg-white px-3.5 py-2.5 text-xs font-mono text-[#475569] flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                  <span>low = <strong className="text-[#1B4F72]">{st.low}</strong></span>
                  <span>high = <strong className="text-[#1B4F72]">{st.high}</strong></span>
                  <span>mid = <strong className="text-[#D35400]">{st.mid >= 0 ? st.mid : '—'}</strong></span>
                  <span>比较次数 = <strong className="text-[#1B4F72]">{st.comparisons}</strong></span>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        (() => {
          const st = BST_DELETE_STEPS[safeIdx];
          return (
            <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
              <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5">
                <svg
                  viewBox="0 0 380 185"
                  className={`w-full mx-auto h-auto ${isExpanded ? 'max-w-[500px]' : 'max-w-[380px]'}`}
                >
                  {/* Edges */}
                  <line x1="190" y1="34" x2="105" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
                  <line x1="190" y1="34" x2="275" y2="82" stroke="#94A3B8" strokeWidth="1.8" />
                  <line x1="105" y1="82" x2="65" y2="132" stroke="#94A3B8" strokeWidth="1.5" />
                  <line x1="275" y1="82" x2="320" y2="132" stroke="#94A3B8" strokeWidth="1.5" />
                  {st.showRightLeft ? (
                    <>
                      <line x1="275" y1="82" x2="225" y2="132" stroke="#D35400" strokeWidth="1.8" />
                      <line x1="225" y1="132" x2="255" y2="168" stroke="#94A3B8" strokeWidth="1.5" />
                    </>
                  ) : (
                    <line x1="275" y1="82" x2="232" y2="134" stroke="#059669" strokeWidth="2.2" />
                  )}

                  {/* Root node */}
                  <circle
                    cx="190"
                    cy="34"
                    r="18"
                    fill={
                      st.highlight === 'done' || st.highlight === 'both'
                        ? '#ECFDF5'
                        : st.highlight === '50'
                          ? '#FEF2F2'
                          : '#EEF5FB'
                    }
                    stroke={
                      st.highlight === 'done' || st.highlight === 'both'
                        ? '#059669'
                        : st.highlight === '50'
                          ? '#DC2626'
                          : '#1B4F72'
                    }
                    strokeWidth="2.2"
                  />
                  <text x="190" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B4F72" fontFamily="monospace">
                    {st.rootVal}
                  </text>

                  {/* Left subtree: 30, 20 */}
                  <circle cx="105" cy="82" r="16" fill="#FFFFFF" stroke="#2E86C1" strokeWidth="1.6" />
                  <text x="105" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B4F72" fontFamily="monospace">30</text>
                  <circle cx="65" cy="132" r="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
                  <text x="65" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569" fontFamily="monospace">20</text>

                  {/* Right subtree: 70, 80 */}
                  <circle cx="275" cy="82" r="16" fill="#FFFFFF" stroke="#2E86C1" strokeWidth="1.6" />
                  <text x="275" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B4F72" fontFamily="monospace">70</text>
                  <circle cx="320" cy="132" r="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
                  <text x="320" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569" fontFamily="monospace">80</text>

                  {/* Inorder successor 60 and its right child 65 */}
                  {st.showRightLeft ? (
                    <>
                      <circle
                        cx="225"
                        cy="132"
                        r="16"
                        fill={st.highlight === '60' || st.highlight === 'both' ? '#FEF5EC' : '#FFFFFF'}
                        stroke={st.highlight === '60' || st.highlight === 'both' ? '#D35400' : '#2E86C1'}
                        strokeWidth="2.2"
                      />
                      <text x="225" y="136" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D35400" fontFamily="monospace">
                        60
                      </text>
                      <circle cx="255" cy="168" r="13" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.4" />
                      <text x="255" y="172" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569" fontFamily="monospace">65</text>
                    </>
                  ) : (
                    <>
                      <circle cx="232" cy="134" r="15" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                      <text x="232" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46" fontFamily="monospace">65</text>
                    </>
                  )}
                </svg>
              </div>
              <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-2.5 text-xs text-[#1B4F72] leading-relaxed">
                {st.desc}
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
};
