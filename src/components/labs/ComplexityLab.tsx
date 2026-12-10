import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PlaybackBar } from '../PlaybackBar';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface ComplexityLabProps {
  onComplete: () => void;
}

const N_VALUES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16];

export const ComplexityLab: React.FC<ComplexityLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [stepIdx, setStepIdx] = useState(3); // Default to n=4 famous exam trap!
  const n = N_VALUES[Math.min(stepIdx, N_VALUES.length - 1)];

  const metrics = useMemo(() => {
    const log2n = Math.log2(n);
    return [
      {
        label: '20 log₂n',
        order: 'O(log n)',
        value: Number((20 * log2n).toFixed(1)),
        color: '#059669',
        bg: '#ECFDF5',
      },
      {
        label: '5n',
        order: 'O(n)',
        value: 5 * n,
        color: '#2E86C1',
        bg: '#EEF5FB',
      },
      {
        label: '3n log₂n',
        order: 'O(n log n)',
        value: Number((3 * n * log2n).toFixed(1)),
        color: '#1B4F72',
        bg: '#E8F1F8',
      },
      {
        label: '2n²',
        order: 'O(n²)',
        value: 2 * n * n,
        color: '#D35400',
        bg: '#FEF5EC',
      },
      {
        label: '2ⁿ',
        order: 'O(2ⁿ)',
        value: Math.pow(2, n),
        color: '#DC2626',
        bg: '#FEF2F2',
      },
    ];
  }, [n]);

  const maxLogScale = Math.log10(Math.max(...metrics.map((m) => m.value), 10) + 1);
  const sortedByValue = useMemo(
    () => [...metrics].sort((a, b) => a.value - b.value),
    [metrics]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {[
            { label: 'n = 4（考题反直觉陷阱）', idx: 3 },
            { label: 'n = 8（超越点附近）', idx: 6 },
            { label: 'n = 16（指数爆炸）', idx: 10 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setStepIdx(preset.idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                stepIdx === preset.idx
                  ? 'bg-[#EEF5FB] border-[#2E86C1] text-[#1B4F72] font-semibold'
                  : 'bg-[#F8FAFC] border-[#DCE6F1] text-[#475569] hover:border-[#2E86C1]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono font-bold text-[#1B4F72] tabular-nums">
          当前输入规模 n = {n}
        </span>
      </div>

      <PlaybackBar
        totalSteps={N_VALUES.length}
        currentStep={stepIdx}
        onChangeStep={setStepIdx}
        onReachEnd={onComplete}
        baseIntervalMs={950}
        label="规模 n 递增演进"
      />

      {/* Animated Bar Comparison (Left) + Exam Trap & Ranking Summary (Right) */}
      <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-[#5D6D7E]">
            <span>各函数执行代价对比（对数比例尺展示，右侧为精确数值）</span>
            <span className="font-mono">n = {n}</span>
          </div>

          <div className="space-y-2.5">
            {metrics.map((m) => {
              const pct = Math.max(
                6,
                Math.min(100, (Math.log10(m.value + 1) / Math.max(maxLogScale, 1)) * 100)
              );
              const rank = sortedByValue.findIndex((x) => x.label === m.label) + 1;
              return (
                <div key={m.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#1B4F72] w-20">{m.label}</span>
                      <span className="text-[11px] text-[#5D6D7E]">{m.order}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-[11px] text-[#5D6D7E]">第 {rank} 快</span>
                      <span className="font-bold" style={{ color: m.color }}>
                        {m.value.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="h-3 rounded-full bg-[#F8FAFC] border border-[#DCE6F1] overflow-hidden">
                    <motion.div
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div
            className={`rounded-xl px-3.5 py-3 text-xs sm:text-[13px] leading-relaxed border ${
              n <= 4
                ? 'bg-[#FEF5EC] border-[#F5D6B8] text-[#9A3412]'
                : n >= 12
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
            }`}
          >
            {n === 4 && (
              <span>
                <strong>高频陷阱验证（n=4）：</strong>
                此时指数函数 2⁴ = 16 竟小于 5n = 20、2n² = 32 和 20log₂n = 40！渐进增长率阶梯仅在 n 足够大时才成立。
              </span>
            )}
            {n < 4 && (
              <span>
                小规模输入（n={n}）下常数系数主导运行时间，大 O 渐进结论尚未显现。请点击播放观察 n 增大后的反超过程。
              </span>
            )}
            {n > 4 && n < 12 && (
              <span>
                随着 n 增至 {n}，2ⁿ = {Math.pow(2, n)} 开始迅速反超线性与二次项，渐进阶梯逐渐拉开差距。
              </span>
            )}
            {n >= 12 && (
              <span>
                <strong>指数爆炸（n={n}）：</strong>
                2ⁿ 已飙升至 {Math.pow(2, n).toLocaleString()}，远超 2n² = {2 * n * n} 与 20log₂n ≈ {(20 * Math.log2(n)).toFixed(1)}，彻底验证渐进增长率阶梯！
              </span>
            )}
          </div>

          <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 text-xs text-[#475569] space-y-1.5">
            <div className="font-semibold text-[#1B4F72]">当前 n = {n} 实际速度排序（快 → 慢）</div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {sortedByValue.map((item, idx) => (
                <span
                  key={item.label}
                  className="px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#DCE6F1] text-[#1E293B]"
                >
                  {idx + 1}. {item.label} ({item.value.toLocaleString()})
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
