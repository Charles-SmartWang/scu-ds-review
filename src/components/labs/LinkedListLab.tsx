import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { PlaybackBar } from '../PlaybackBar';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface LinkedListLabProps {
  onComplete: () => void;
}

type ListDemoMode = 'insert' | 'reverse' | 'josephus';

const INSERT_STEPS = [
  {
    code: '准备新结点 s(val=25)，拟插入到 p(val=20) 之后',
    sLinkedNext: false,
    pLinkedS: false,
    desc: '初始链表 H → 10 → 20(p) → 30 → NULL。若错误地先执行 p->next = s，会直接丢失 30 的地址导致断链！',
  },
  {
    code: 'Step 1: s->next = p->next;   // 先连后！',
    sLinkedNext: true,
    pLinkedS: false,
    desc: '铁律第一步（先连后）：先让新结点 s 的 next 指向 p 原来的后继 30，此时 30 已被安全接住。',
  },
  {
    code: 'Step 2: p->next = s;         // 再断前！',
    sLinkedNext: true,
    pLinkedS: true,
    desc: '铁律第二步（再断前）：将 p->next 改指 s，插入完成：H → 10 → 20 → 25 → 30 → NULL，时间复杂度 O(1)。',
  },
];

const REVERSE_STEPS = [
  {
    reversed: [] as number[],
    current: 10,
    remaining: [20, 30, 40],
    desc: '初始状态：断开头结点 H->next = NULL，指针 p 指向原首结点 10，准备头插法原地逆置。',
  },
  {
    reversed: [10],
    current: 20,
    remaining: [30, 40],
    desc: '暂存 q = p->next (20)，将 p(10) 头插到 H 后 → H→10→NULL，再令 p = q (20)。',
  },
  {
    reversed: [20, 10],
    current: 30,
    remaining: [40],
    desc: '暂存 q = p->next (30)，将 p(20) 头插到 H 后 → H→20→10→NULL，p 移至 30。',
  },
  {
    reversed: [30, 20, 10],
    current: 40,
    remaining: [] as number[],
    desc: '暂存 q = p->next (NULL)，将 p(30) 头插到 H 后 → H→30→20→10→NULL，p 移至 40。',
  },
  {
    reversed: [40, 30, 20, 10],
    current: null as number | null,
    remaining: [] as number[],
    desc: '将 40 头插完成，p == NULL 循环结束！原地逆置完毕，时间 O(n)、辅助空间 O(1)。',
  },
];

interface JosephusStep {
  alive: number[];
  eliminated: number[];
  activeNum: number;
  count: number;
  justEliminated: number | null;
  desc: string;
}

function buildJosephusSteps(n = 8, m = 3): JosephusStep[] {
  const steps: JosephusStep[] = [];
  const alive = Array.from({ length: n }, (_, i) => i + 1);
  const eliminated: number[] = [];
  let cursor = 0;

  steps.push({
    alive: [...alive],
    eliminated: [],
    activeNum: 1,
    count: 0,
    justEliminated: null,
    desc: `PPT 第 60 页原题：n=${n} 人围成循环链表，从 1 号起报数，报到 m=${m} 出列。`,
  });

  while (alive.length > 1) {
    cursor = (cursor + m - 1) % alive.length;
    const out = alive[cursor];
    alive.splice(cursor, 1);
    eliminated.push(out);
    if (cursor >= alive.length) cursor = 0;
    steps.push({
      alive: [...alive],
      eliminated: [...eliminated],
      activeNum: alive[cursor],
      count: m,
      justEliminated: out,
      desc: `第 ${eliminated.length} 轮：报数至 ${m}，编号 ${out} 出列！剩余 ${alive.length} 人，下轮从 ${alive[cursor]} 号起报。`,
    });
  }

  steps.push({
    alive: [...alive],
    eliminated: [...eliminated],
    activeNum: alive[0],
    count: 0,
    justEliminated: null,
    desc: `全部淘汰完毕！出列序列：[${eliminated.join(', ')}]，最后留下的优胜者是 ${alive[0]} 号！`,
  });

  return steps;
}

export const LinkedListLab: React.FC<LinkedListLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [mode, setMode] = useState<ListDemoMode>('josephus');
  const [stepIdx, setStepIdx] = useState(0);

  const josephusSteps = useMemo(() => buildJosephusSteps(8, 3), []);

  const totalSteps =
    mode === 'insert'
      ? INSERT_STEPS.length
      : mode === 'reverse'
        ? REVERSE_STEPS.length
        : josephusSteps.length;

  const safeIdx = Math.min(stepIdx, totalSteps - 1);

  const switchMode = (next: ListDemoMode) => {
    setMode(next);
    setStepIdx(0);
  };

  return (
    <div className="space-y-4">
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF5FB] rounded-xl">
        {[
          { id: 'josephus', label: '① 约瑟夫循环链表 (n=8,m=3)' },
          { id: 'insert', label: '② 后插“先连后断前”' },
          { id: 'reverse', label: '③ 头插原地逆置' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchMode(tab.id as ListDemoMode)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === tab.id ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <PlaybackBar
        totalSteps={totalSteps}
        currentStep={safeIdx}
        onChangeStep={setStepIdx}
        onReachEnd={onComplete}
        baseIntervalMs={1150}
        label="链表演示进度"
      />

      {mode === 'josephus' && (
        <div>
          {(() => {
            const st = josephusSteps[safeIdx];
            const total = 8;
            return (
              <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
                <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 flex flex-col items-center">
                  <svg
                    viewBox="0 0 320 210"
                    className={`w-full h-auto ${isExpanded ? 'max-w-[440px]' : 'max-w-[320px]'}`}
                  >
                    <circle
                      cx="160"
                      cy="105"
                      r="72"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    {Array.from({ length: total }, (_, idx) => {
                      const num = idx + 1;
                      const angle = (-90 + (idx * 360) / total) * (Math.PI / 180);
                      const cx = 160 + 72 * Math.cos(angle);
                      const cy = 105 + 72 * Math.sin(angle);
                      const isAlive = st.alive.includes(num);
                      const isJustOut = st.justEliminated === num;
                      const isWinner = st.alive.length === 1 && st.alive[0] === num;
                      const isNextStart = isAlive && st.activeNum === num && !isWinner;

                      const fill = isWinner
                        ? '#059669'
                        : isJustOut
                          ? '#DC2626'
                          : isNextStart
                            ? '#D35400'
                            : isAlive
                              ? '#1B4F72'
                              : '#E2E8F0';
                      const textFill = isAlive || isJustOut ? '#FFFFFF' : '#94A3B8';

                      return (
                        <g key={num}>
                          <motion.circle
                            cx={cx}
                            cy={cy}
                            r={isJustOut || isWinner ? 18 : 15}
                            fill={fill}
                            animate={{ scale: isJustOut || isWinner ? 1.08 : 1 }}
                            transition={{ duration: 0.2 }}
                          />
                          <text
                            x={cx}
                            y={cy + 4}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill={textFill}
                            fontFamily="monospace"
                          >
                            {num}
                          </text>
                        </g>
                      );
                    })}
                    <text
                      x="160"
                      y="102"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#1B4F72"
                    >
                      {st.alive.length === 1 ? `优胜者: ${st.alive[0]}` : `剩余 ${st.alive.length} 人`}
                    </text>
                    <text
                      x="160"
                      y="118"
                      textAnchor="middle"
                      fontSize="10"
                      fill="#5D6D7E"
                    >
                      m = 3 报数淘汰
                    </text>
                  </svg>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-xs sm:text-[13px] text-[#1B4F72] leading-relaxed">
                    {st.desc}
                  </div>
                  <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5">
                    <div className="text-[11px] font-semibold text-[#5D6D7E] mb-2">
                      已出列淘汰序列（共 {st.eliminated.length} / {total - 1} 人）：
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                      {st.eliminated.length === 0 ? (
                        <span className="text-[#94A3B8] font-sans">（尚未开始）</span>
                      ) : (
                        st.eliminated.map((v, i) => (
                          <span
                            key={v}
                            className={`px-2 py-0.5 rounded font-bold ${
                              i === st.eliminated.length - 1
                                ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                                : 'bg-[#F8FAFC] text-[#475569] border border-[#DCE6F1]'
                            }`}
                          >
                            {v}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {mode === 'insert' && (
        <div>
          {(() => {
            const st = INSERT_STEPS[safeIdx];
            return (
              <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
                <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5">
                  <svg viewBox="0 0 460 148" className="w-full h-auto">
                    <defs>
                      <marker id="ll-arrow-blue" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                        <path d="M0,0 L0,6 L7,3 z" fill="#1B4F72" />
                      </marker>
                      <marker id="ll-arrow-orange" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                        <path d="M0,0 L0,6 L7,3 z" fill="#D35400" />
                      </marker>
                      <marker id="ll-arrow-green" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                        <path d="M0,0 L0,6 L7,3 z" fill="#059669" />
                      </marker>
                    </defs>

                    {/* Existing nodes: H, 10, 20(p), 30 */}
                    {[
                      { x: 14, label: 'H', sub: '头结点' },
                      { x: 102, label: '10', sub: '' },
                      { x: 190, label: '20', sub: 'p' },
                      { x: 356, label: '30', sub: 'p->next' },
                    ].map((node) => (
                      <g key={node.label}>
                        <rect
                          x={node.x}
                          y={26}
                          width={58}
                          height={32}
                          rx={6}
                          fill={node.sub === 'p' ? '#EEF5FB' : '#FFFFFF'}
                          stroke={node.sub === 'p' ? '#1B4F72' : '#94A3B8'}
                          strokeWidth={node.sub === 'p' ? 2 : 1.3}
                        />
                        <line x1={node.x + 38} y1={26} x2={node.x + 38} y2={58} stroke="#CBD5E1" strokeWidth="1" />
                        <text x={node.x + 19} y={46} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B4F72" fontFamily="monospace">
                          {node.label}
                        </text>
                        {node.sub && (
                          <text x={node.x + 29} y={17} textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400">
                            {node.sub}
                          </text>
                        )}
                      </g>
                    ))}

                    {/* H->10 and 10->20 */}
                    <line x1="72" y1="42" x2="99" y2="42" stroke="#1B4F72" strokeWidth="1.8" markerEnd="url(#ll-arrow-blue)" />
                    <line x1="160" y1="42" x2="187" y2="42" stroke="#1B4F72" strokeWidth="1.8" markerEnd="url(#ll-arrow-blue)" />

                    {/* Old link p -> 30 (fades when p->next = s) */}
                    <line
                      x1="248"
                      y1="42"
                      x2="352"
                      y2="42"
                      stroke={st.pLinkedS ? '#CBD5E1' : '#1B4F72'}
                      strokeWidth={st.pLinkedS ? 1.2 : 1.8}
                      strokeDasharray={st.pLinkedS ? '4 4' : undefined}
                      markerEnd={st.pLinkedS ? undefined : 'url(#ll-arrow-blue)'}
                    />
                    {st.pLinkedS && (
                      <text x="300" y="36" textAnchor="middle" fontSize="10" fill="#94A3B8">
                        原链断开
                      </text>
                    )}

                    {/* New node s(25) below */}
                    <g>
                      <rect
                        x={272}
                        y={96}
                        width={58}
                        height={32}
                        rx={6}
                        fill="#FEF5EC"
                        stroke="#D35400"
                        strokeWidth="2"
                      />
                      <line x1="310" y1="96" x2="310" y2="128" stroke="#F5D6B8" strokeWidth="1" />
                      <text x="291" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D35400" fontFamily="monospace">
                        25
                      </text>
                      <text x="301" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400">
                        新结点 s
                      </text>
                    </g>

                    {/* Step 1: s->next = p->next */}
                    {st.sLinkedNext && (
                      <path
                        d="M 330 112 Q 372 112 378 62"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="2.2"
                        markerEnd="url(#ll-arrow-green)"
                      />
                    )}
                    {st.sLinkedNext && (
                      <text x="394" y="106" fontSize="10" fontWeight="700" fill="#059669">
                        ① 先连后
                      </text>
                    )}

                    {/* Step 2: p->next = s */}
                    {st.pLinkedS && (
                      <path
                        d="M 238 58 Q 245 108 269 112"
                        fill="none"
                        stroke="#D35400"
                        strokeWidth="2.2"
                        markerEnd="url(#ll-arrow-orange)"
                      />
                    )}
                    {st.pLinkedS && (
                      <text x="200" y="108" fontSize="10" fontWeight="700" fill="#D35400">
                        ② 再断前
                      </text>
                    )}
                  </svg>
                </div>
                <div className="space-y-3">
                  <div className="font-mono text-xs font-semibold text-[#1B4F72] bg-white border border-[#DCE6F1] rounded-xl px-3.5 py-2.5">
                    {st.code}
                  </div>
                  <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-xs sm:text-[13px] text-[#1B4F72] leading-relaxed">
                    {st.desc}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {mode === 'reverse' && (
        <div>
          {(() => {
            const st = REVERSE_STEPS[safeIdx];
            return (
              <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
                <div className="rounded-xl border border-[#DCE6F1] bg-white p-4 space-y-3 font-mono text-xs">
                  <div>
                    <div className="text-[11px] font-sans font-semibold text-[#059669] mb-1.5">
                      已逆置链表（头结点 H 之后）
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-1.5 rounded-lg bg-[#1B4F72] text-white font-bold">H</span>
                      <span className="text-[#1B4F72]">→</span>
                      {st.reversed.map((val) => (
                        <React.Fragment key={val}>
                          <motion.span
                            layout
                            className="px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#059669] text-[#065F46] font-bold"
                          >
                            {val}
                          </motion.span>
                          <span className="text-[#059669]">→</span>
                        </React.Fragment>
                      ))}
                      <span className="text-[#94A3B8]">NULL</span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#E2E8F0]">
                    <div className="text-[11px] font-sans font-semibold text-[#D35400] mb-1.5">
                      待处理原链表（当前指针 p 与暂存 q）
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {st.current !== null ? (
                        <>
                          <span className="px-2.5 py-1.5 rounded-lg bg-[#FEF5EC] border-2 border-[#D35400] text-[#D35400] font-bold">
                            p:{st.current}
                          </span>
                          {st.remaining.map((val, i) => (
                            <React.Fragment key={val}>
                              <span className="text-[#94A3B8]">→</span>
                              <span className="px-2.5 py-1.5 rounded-lg bg-white border border-[#C5D6E8] text-[#1B4F72] font-bold">
                                {i === 0 ? `q:${val}` : val}
                              </span>
                            </React.Fragment>
                          ))}
                          <span className="text-[#94A3B8]">→ NULL</span>
                        </>
                      ) : (
                        <span className="text-[#059669] font-sans font-semibold">
                          p == NULL（原链表全部摘取头插完成！）
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-xs sm:text-[13px] text-[#1B4F72] leading-relaxed">
                  {st.desc}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
