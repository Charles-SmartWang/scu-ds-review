import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PlaybackBar } from '../PlaybackBar';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface ExternalIoLabProps {
  onComplete: () => void;
}

interface LruStep {
  req: string;
  pool: { id: string; dirty: boolean }[]; // left = MRU, right = LRU
  event: 'hit' | 'miss' | 'evict-dirty';
  ioCount: number;
  desc: string;
}

const LRU_STEPS: LruStep[] = [
  {
    req: '读 块A',
    pool: [{ id: 'A', dirty: false }],
    event: 'miss',
    ioCount: 1,
    desc: '请求读取块 A：缓冲池未命中，执行 1 次磁盘读 I/O 载入缓冲池（MRU 位置）。',
  },
  {
    req: '写 块B',
    pool: [
      { id: 'B', dirty: true },
      { id: 'A', dirty: false },
    ],
    event: 'miss',
    ioCount: 2,
    desc: '请求修改块 B：载入缓冲池并标记为「脏块 Dirty」，块 A 退至次新位置。',
  },
  {
    req: '读 块C',
    pool: [
      { id: 'C', dirty: false },
      { id: 'B', dirty: true },
      { id: 'A', dirty: false },
    ],
    event: 'miss',
    ioCount: 3,
    desc: '载入块 C：缓冲池已满（容量 3 块），当前 LRU 淘汰候选为最右侧的块 A。',
  },
  {
    req: '读 块A',
    pool: [
      { id: 'A', dirty: false },
      { id: 'C', dirty: false },
      { id: 'B', dirty: true },
    ],
    event: 'hit',
    ioCount: 3,
    desc: '命中缓冲池中的块 A！零磁盘 I/O！块 A 立即跃升至 MRU，脏块 B 成为最久未使用（LRU）。',
  },
  {
    req: '读 块D',
    pool: [
      { id: 'D', dirty: false },
      { id: 'A', dirty: false },
      { id: 'C', dirty: false },
    ],
    event: 'evict-dirty',
    ioCount: 5,
    desc: '块 D 缺页且池满！淘汰 LRU 脏块 B 前必须先写回磁盘（+1 写 I/O），再读入块 D（+1 读 I/O），共触发 2 次 I/O！',
  },
];

interface ReplStep {
  activeHeap: number[];
  frozen: number[];
  remaining: number[];
  run1: number[];
  lastOut: number | null;
  desc: string;
}

const REPL_STEPS: ReplStep[] = [
  {
    activeHeap: [12, 24, 38],
    frozen: [],
    remaining: [18, 9, 45, 30],
    run1: [],
    lastOut: null,
    desc: '内存最小堆容量 M=3，先装满前 3 个记录 {12, 24, 38}，准备生成远超 M 的初始归并段。',
  },
  {
    activeHeap: [18, 24, 38],
    frozen: [],
    remaining: [9, 45, 30],
    run1: [12],
    lastOut: 12,
    desc: '输出堆顶最小 12 至归并段 1，读入 18。因 18 ≥ 12，可继续加入当前活跃堆！',
  },
  {
    activeHeap: [24, 38],
    frozen: [9],
    remaining: [45, 30],
    run1: [12, 18],
    lastOut: 18,
    desc: '输出堆顶 18，读入 9。因 9 < 18（小于刚输出值），将 9 冻结至下一归并段，活跃堆缩为 2！',
  },
  {
    activeHeap: [38, 45],
    frozen: [9],
    remaining: [30],
    run1: [12, 18, 24],
    lastOut: 24,
    desc: '输出堆顶 24，读入 45。因 45 ≥ 24，进入活跃堆继续参与本段输出！',
  },
  {
    activeHeap: [45],
    frozen: [9, 30],
    remaining: [],
    run1: [12, 18, 24, 38],
    lastOut: 38,
    desc: '输出堆顶 38，读入 30 (<38) 冻结。随后输出最后一个活跃元素 45。',
  },
  {
    activeHeap: [9, 30],
    frozen: [],
    remaining: [],
    run1: [12, 18, 24, 38, 45],
    lastOut: 45,
    desc: '归并段 1 产出 5 个有序记录 [12,18,24,38,45]，远超堆容量 M=3（随机数据平均段长 2M）！解冻 {9,30} 开启第 2 段。',
  },
];

export const ExternalIoLab: React.FC<ExternalIoLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [mode, setMode] = useState<'lru' | 'repl'>('lru');
  const [stepIdx, setStepIdx] = useState(0);

  const totalSteps = mode === 'lru' ? LRU_STEPS.length : REPL_STEPS.length;
  const safeIdx = Math.min(stepIdx, totalSteps - 1);

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 bg-[#EEF5FB] rounded-xl">
        <button
          type="button"
          onClick={() => {
            setMode('lru');
            setStepIdx(0);
          }}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'lru' ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ① 缓冲池 LRU 与脏块写回
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('repl');
            setStepIdx(0);
          }}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'repl' ? 'bg-white text-[#D35400] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ② 置换选择排序 (2M 段长)
        </button>
      </div>

      <PlaybackBar
        totalSteps={totalSteps}
        currentStep={safeIdx}
        onChangeStep={setStepIdx}
        onReachEnd={onComplete}
        baseIntervalMs={1200}
        label={mode === 'lru' ? 'LRU 缓冲池步进' : '置换选择步进'}
      />

      {mode === 'lru' ? (
        (() => {
          const st = LRU_STEPS[safeIdx];
          return (
            <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
              <div className="rounded-xl border border-[#DCE6F1] bg-white p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1B4F72]">
                    当前操作：<strong className="text-[#D35400]">{st.req}</strong>
                  </span>
                  <span className="font-mono text-[#5D6D7E] tabular-nums">
                    累计磁盘 I/O：<strong className="text-[#1B4F72]">{st.ioCount}</strong> 次
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[0, 1, 2].map((slot) => {
                    const blk = st.pool[slot];
                    return (
                      <motion.div
                        key={blk ? blk.id : `empty-${slot}`}
                        layout
                        className={`rounded-xl border p-3 text-center ${
                          !blk
                            ? 'bg-[#F8FAFC] border-dashed border-[#CBD5E1] text-[#94A3B8]'
                            : blk.dirty
                              ? 'bg-[#FEF5EC] border-[#D35400] text-[#9A3412]'
                              : 'bg-[#EEF5FB]/50 border-[#2E86C1] text-[#1B4F72]'
                        }`}
                      >
                        <div className="text-[10px] text-[#5D6D7E] mb-1">
                          {slot === 0 ? 'MRU（最新）' : slot === 2 ? 'LRU（最旧）' : '中间槽'}
                        </div>
                        <div className="font-mono text-base font-bold">
                          {blk ? `块 ${blk.id}` : '空槽'}
                        </div>
                        <div className="text-[10px] mt-1 font-medium">
                          {blk ? (blk.dirty ? '脏块 Dirty' : '干净 Clean') : '—'}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div
                  className={`rounded-xl px-3.5 py-3 text-xs sm:text-[13px] leading-relaxed border ${
                    st.event === 'hit'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      : st.event === 'evict-dirty'
                        ? 'bg-[#FEF5EC] border-[#F5D6B8] text-[#9A3412]'
                        : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                  }`}
                >
                  {st.desc}
                </div>
                <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 text-xs text-[#475569] space-y-1">
                  <div className="font-semibold text-[#1B4F72]">I/O 代价规律</div>
                  <p>• 命中缓冲池：0 次磁盘 I/O，并将该块移至 MRU。</p>
                  <p>• 淘汰干净块：1 次读 I/O；淘汰脏块：1 写 + 1 读 = 2 次 I/O。</p>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        (() => {
          const st = REPL_STEPS[safeIdx];
          return (
            <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
              <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg bg-[#F8FAFC] border border-[#C5D6E8] p-2.5">
                    <div className="text-[11px] font-semibold text-[#1B4F72] mb-1.5">
                      活跃最小堆（M=3）
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono">
                      {st.activeHeap.map((v, i) => (
                        <span
                          key={v}
                          className={`px-2 py-1 rounded font-bold ${
                            i === 0
                              ? 'bg-[#1B4F72] text-white'
                              : 'bg-white text-[#1B4F72] border border-[#C5D6E8]'
                          }`}
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#F8FAFC] border border-[#F5D6B8] p-2.5">
                    <div className="text-[11px] font-semibold text-[#D35400] mb-1.5">
                      冻结区（留给下段）
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono">
                      {st.frozen.length === 0 ? (
                        <span className="text-[#94A3B8] font-sans">暂无冻结</span>
                      ) : (
                        st.frozen.map((v) => (
                          <span
                            key={v}
                            className="px-2 py-1 rounded bg-[#FEF5EC] border border-[#F5D6B8] text-[#D35400] font-bold"
                          >
                            ❄ {v}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className="font-sans text-[11px] font-semibold text-[#059669]">
                      归并段 1 输出：
                    </span>
                    {st.run1.length === 0 ? (
                      <span className="text-[#94A3B8] font-sans">待输出</span>
                    ) : (
                      st.run1.map((v) => (
                        <span
                          key={v}
                          className="px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-bold"
                        >
                          {v}
                        </span>
                      ))
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-[#5D6D7E]">
                    待读：[{st.remaining.join(', ') || '空'}]
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-xs sm:text-[13px] text-[#1B4F72] leading-relaxed">
                  {st.desc}
                </div>
                <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 text-xs text-[#475569] space-y-1">
                  <div className="font-semibold text-[#1B4F72]">2M 初始段长核心条件</div>
                  <p>• 新读入记录 ≥ 刚输出值：直接进活跃堆参与本段。</p>
                  <p>• 新读入记录 &lt; 刚输出值：冻结至下段，随机数据平均段长可达 2M。</p>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
};
