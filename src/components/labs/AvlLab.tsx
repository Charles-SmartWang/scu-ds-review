import React, { useMemo, useState } from 'react';
import { simulateAvlSequence } from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface AvlLabProps {
  onComplete: () => void;
}

const AVL_PRESETS = [
  { label: '学长笔记真题 8.5：23, 24, 27, 80, 28, 26（RR + 两次 RL 双旋）', seq: '23, 24, 27, 80, 28, 26' },
  { label: 'LL 与 LR 经典双旋：30, 20, 10, 25, 22', seq: '30, 20, 10, 25, 22' },
  { label: '连续递增触发左旋：10, 20, 30, 40, 50, 60', seq: '10, 20, 30, 40, 50, 60' },
];

export const AvlLab: React.FC<AvlLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [seqText, setSeqText] = useState(AVL_PRESETS[0].seq);
  const [stepIdx, setStepIdx] = useState(0);

  const numbers = useMemo(() => {
    return seqText
      .split(/[,，\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 11);
  }, [seqText]);

  const steps = useMemo(() => simulateAvlSequence(numbers.length > 0 ? numbers : [23, 24, 27]), [numbers]);
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const cur = steps[safeIdx];

  return (
    <div className="space-y-5">
      {/* Controls & Presets */}
      <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5D6D7E]">真题预设：</span>
          {AVL_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setSeqText(p.seq);
                setStepIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                seqText === p.seq
                  ? 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72]'
                  : 'bg-[#F8FAFC] border-[#DCE6F1] text-[#475569] hover:border-[#2E86C1]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-xs font-medium text-[#5D6D7E]">
            自定义插入序列（逗号或空格分隔，最多 11 个整数）
          </span>
          <input
            type="text"
            value={seqText}
            onChange={(e) => {
              setSeqText(e.target.value);
              setStepIdx(0);
            }}
            className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72] focus:outline-none focus:border-[#2E86C1] focus:bg-white"
          />
        </label>

        <PlaybackBar
          totalSteps={steps.length}
          currentStep={safeIdx}
          onChangeStep={setStepIdx}
          onReachEnd={onComplete}
          baseIntervalMs={1350}
          label="AVL 旋转动画进度"
        />
      </div>

      {/* Two-Zone Sandbox: SVG Tree Stage (Left) + Step Timeline & Legend (Right) */}
      <div className={getWideSplitClass(isExpanded)}>
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="text-sm font-bold text-[#1B4F72]">
              AVL 旋转动态结构图（本班口径：<MathFormula tex="BF = h_R - h_L" />）
            </div>
            <div className="text-xs font-mono tabular-nums text-[#5D6D7E]">
              步骤 {safeIdx + 1} / {steps.length}
            </div>
          </div>

          {/* Interactive SVG Tree with Smooth Node Translation */}
          <div className="mt-4 rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] overflow-x-auto">
            <svg
              viewBox="0 0 560 320"
              className={`w-full h-auto ${isExpanded ? 'max-h-[420px]' : 'max-h-[280px]'}`}
            >
              {/* Edges */}
              {cur?.nodes.map((node) =>
                node.parentX !== undefined && node.parentY !== undefined ? (
                  <line
                    key={`e-${node.val}`}
                    x1={node.parentX}
                    y1={node.parentY}
                    x2={node.x}
                    y2={node.y}
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                ) : null
              )}

              {/* Smoothly Gliding Nodes */}
              {cur?.nodes.map((node) => {
                const isUnbalanced = node.highlight === 'unbalanced';
                const isRotated = node.highlight === 'rotated';
                const isInserted = node.highlight === 'inserted';
                const fill = isUnbalanced
                  ? '#FEF2F2'
                  : isRotated
                    ? '#ECFDF5'
                    : isInserted
                      ? '#FEF5EC'
                      : '#EEF5FB';
                const stroke = isUnbalanced
                  ? '#DC2626'
                  : isRotated
                    ? '#059669'
                    : isInserted
                      ? '#D35400'
                      : '#1B4F72';

                return (
                  <g
                    key={`n-${node.val}`}
                    style={{
                      transform: `translate(${node.x}px, ${node.y}px)`,
                      transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r={isUnbalanced || isRotated ? 22 : 20}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isUnbalanced || isRotated ? 2.6 : 2.1}
                      style={{ transition: 'all 300ms ease' }}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill={stroke}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.val}
                    </text>
                    <text
                      x={24}
                      y={-10}
                      fontSize="11"
                      fontWeight="600"
                      fill={Math.abs(node.bf) > 1 ? '#DC2626' : '#5D6D7E'}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      BF={node.bf > 0 ? `+${node.bf}` : node.bf}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {cur && (
            <div className="mt-4 space-y-2.5">
              <div
                className={`rounded-lg px-4 py-3 text-sm font-medium border ${
                  cur.phase === 'imbalance'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : cur.phase === 'rotated'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                }`}
              >
                {cur.desc}
              </div>
              <div className="text-xs font-mono text-[#5D6D7E] flex items-center justify-between px-1">
                <span>中序遍历验算（必严格递增）：[{cur.inorder.join(', ')}]</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Timeline & Rotation Quick Guide */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE6F1] bg-white p-4">
            <div className="text-xs font-bold text-[#1B4F72] mb-2.5">步骤跳转时间轴</div>
            <div
              className={`space-y-1.5 overflow-y-auto pr-1 ${
                isExpanded ? 'max-h-[340px]' : 'max-h-[260px]'
              }`}
            >
              {steps.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    idx === safeIdx
                      ? 'bg-[#EEF5FB] text-[#1B4F72] font-semibold'
                      : 'text-[#475569] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="font-mono mr-1.5 tabular-nums">{idx + 1}.</span>
                  {s.phase === 'insert' && `插入 ${s.insertedVal}（平衡）`}
                  {s.phase === 'imbalance' && (
                    <span className="text-[#DC2626]">
                      插入 {s.insertedVal} → {s.rotationType} 失衡
                    </span>
                  )}
                  {s.phase === 'rotated' && (
                    <span className="text-[#059669]">执行 {s.rotationType} 旋转恢复平衡</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5D6B8] bg-[#FEF5EC] p-4 text-xs text-[#7C2D12] space-y-1.5">
            <div className="font-bold text-[#D35400]">四种旋转冲突子树挂接铁律</div>
            <p>• LL 右单旋：B 上位，B 原右子树挂 A 左子</p>
            <p>• RR 左单旋：B 上位，B 原左子树挂 A 右子</p>
            <p>• LR 双旋：C 上位，<MathFormula tex="C_L" /> 挂 B 右子，<MathFormula tex="C_R" /> 挂 A 左子</p>
            <p>• RL 双旋：C 上位，<MathFormula tex="C_L" /> 挂 A 右子，<MathFormula tex="C_R" /> 挂 B 左子</p>
          </div>
        </div>
      </div>
    </div>
  );
};
