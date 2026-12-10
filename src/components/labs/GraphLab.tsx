import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula } from '../MathText';
import { getWideEvenClass, getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface GraphLabProps {
  onComplete: () => void;
}

type GraphSubMode = 'dijkstra' | 'topo' | 'aoe';

const DIJK_NODES = [
  { id: 0, label: 'v0', x: 56, y: 120 },
  { id: 2, label: 'v2', x: 205, y: 55 },
  { id: 4, label: 'v4', x: 205, y: 190 },
  { id: 1, label: 'v1', x: 400, y: 55 },
  { id: 3, label: 'v3', x: 400, y: 190 },
];

const DIJK_EDGES = [
  { from: 0, to: 2, w: 30 },
  { from: 0, to: 4, w: 10 },
  { from: 0, to: 1, w: 100, curved: true },
  { from: 2, to: 1, w: 60 },
  { from: 2, to: 3, w: 60 },
  { from: 4, to: 3, w: 50 },
  { from: 3, to: 1, w: 10 },
];

const DIJK_ROUNDS = [
  {
    round: 1,
    picked: 4,
    uSet: [0, 4],
    rows: { v1: '100 (path=0)', v2: '30 (path=0)', v3: '∞ (-1)', v4: '10 (path=0) ★' },
    desc: '第 1 轮：从初始直接出边中选最小 dist 顶点 v4（dist=10）加入已确定集 U={v0, v4}，并尝试经 v4 松弛：v3 由 ∞ 更新为 10+50=60（path=4）。',
  },
  {
    round: 2,
    picked: 2,
    uSet: [0, 4, 2],
    rows: { v1: '100 (path=0)', v2: '30 (path=0) ★', v3: '60 (path=4)', v4: '已确定 (10)' },
    desc: '第 2 轮：未确定点中最小为 v2（dist=30），加入 U={v0, v2, v4}。经 v2 松弛：v1 由 100 更新为 30+60=90（path=2）；v3 为 30+60=90 > 60 不变。',
  },
  {
    round: 3,
    picked: 3,
    uSet: [0, 4, 2, 3],
    rows: { v1: '90 (path=2)', v2: '已确定 (30)', v3: '60 (path=4) ★', v4: '已确定 (10)' },
    desc: '第 3 轮：未确定点中最小为 v3（dist=60），加入 U={v0, v2, v3, v4}。经 v3 松弛：v1 由 90 更新为 60+10=70（path=3）！',
  },
  {
    round: 4,
    picked: 1,
    uSet: [0, 4, 2, 3, 1],
    rows: { v1: '70 (path=3) ★', v2: '已确定 (30)', v3: '已确定 (60)', v4: '已确定 (10)' },
    desc: '第 4 轮：最后选中 v1（dist=70），全部顶点确定！最短路径 v0→v4→v3→v1 总长 70。',
  },
];

const TOPO_STACK_STEPS = [
  { out: [], container: ['4'], indeg: [3, 2, 1, 0, 2, 2, 1], desc: '初始状态：仅顶点 4 入度为 0，压入栈中。' },
  { out: [4], container: ['3'], indeg: [3, 2, 0, -1, 1, 1, 1], desc: '弹出栈顶 4，删出边至 3, 5, 6；仅 3 入度降为 0 入栈。' },
  { out: [4, 3], container: ['6'], indeg: [3, 1, -1, -1, 1, 0, 1], desc: '弹出栈顶 3，删出边至 2, 6；仅 6 入度降为 0 入栈。' },
  { out: [4, 3, 6], container: ['2', '5'], indeg: [2, 0, -1, -1, 0, -1, 1], desc: '弹出栈顶 6，邻接点 1, 2, 5 入度减 1；2 先变 0 入栈，5 后变 0 压在栈顶！' },
  { out: [4, 3, 6, 5], container: ['2', '7'], indeg: [1, 0, -1, -1, -1, -1, 0], desc: '关键分歧点！栈后进先出弹出 5（而非 2），7 入度变 0 压栈顶。' },
  { out: [4, 3, 6, 5, 7], container: ['2'], indeg: [1, 0, -1, -1, -1, -1, -1], desc: '弹出栈顶 7（无出边），栈中剩 2。' },
  { out: [4, 3, 6, 5, 7, 2], container: ['1'], indeg: [0, -1, -1, -1, -1, -1, -1], desc: '弹出 2，1 入度降为 0 入栈。' },
  { out: [4, 3, 6, 5, 7, 2, 1], container: [], indeg: [-1, -1, -1, -1, -1, -1, -1], desc: '弹出 1 完成！栈拓扑序列：4, 3, 6, 5, 7, 2, 1。' },
];

const TOPO_QUEUE_STEPS = [
  { out: [], container: ['4'], indeg: [3, 2, 1, 0, 2, 2, 1], desc: '初始状态：仅顶点 4 入度为 0，入队。' },
  { out: [4], container: ['3'], indeg: [3, 2, 0, -1, 1, 1, 1], desc: '队头 4 出队，3 变 0 入队。' },
  { out: [4, 3], container: ['6'], indeg: [3, 1, -1, -1, 1, 0, 1], desc: '队头 3 出队，6 变 0 入队。' },
  { out: [4, 3, 6], container: ['2', '5'], indeg: [2, 0, -1, -1, 0, -1, 1], desc: '队头 6 出队，2 先入队、5 后入队（队头为 2）。' },
  { out: [4, 3, 6, 2], container: ['5'], indeg: [1, -1, -1, -1, 0, -1, 1], desc: '关键分歧点！队列先进先出，队头 2 先出队（1 入度减为 1）。' },
  { out: [4, 3, 6, 2, 5], container: ['1', '7'], indeg: [0, -1, -1, -1, -1, -1, 0], desc: '队头 5 出队，1 和 7 依次入度变 0 入队。' },
  { out: [4, 3, 6, 2, 5, 1], container: ['7'], indeg: [-1, -1, -1, -1, -1, -1, 0], desc: '队头 1 出队。' },
  { out: [4, 3, 6, 2, 5, 1, 7], container: [], indeg: [-1, -1, -1, -1, -1, -1, -1], desc: '队头 7 出队完成！队列拓扑序列：4, 3, 6, 2, 5, 1, 7。' },
];

const AOE_EVENTS = [
  { id: 'v1', ve: 0, vl: 0, x: 48, y: 110 },
  { id: 'v2', ve: 6, vl: 6, x: 165, y: 45 },
  { id: 'v4', ve: 4, vl: 4, x: 165, y: 175 },
  { id: 'v3', ve: 13, vl: 13, x: 295, y: 95 },
  { id: 'v5', ve: 22, vl: 22, x: 410, y: 45 },
  { id: 'v6', ve: 25, vl: 25, x: 510, y: 120 },
];

const AOE_ACTIVITIES = [
  { key: '<1,2>', from: 'v1', to: 'v2', w: 6, ee: 0, el: 0, crit: true },
  { key: '<1,4>', from: 'v1', to: 'v4', w: 4, ee: 0, el: 0, crit: true },
  { key: '<2,3>', from: 'v2', to: 'v3', w: 7, ee: 6, el: 6, crit: true },
  { key: '<4,3>', from: 'v4', to: 'v3', w: 8, ee: 4, el: 5, crit: false },
  { key: '<3,5>', from: 'v3', to: 'v5', w: 9, ee: 13, el: 13, crit: true },
  { key: '<5,6>', from: 'v5', to: 'v6', w: 3, ee: 22, el: 22, crit: true },
  { key: '<3,6>', from: 'v3', to: 'v6', w: 11, ee: 13, el: 14, crit: false },
  { key: '<4,6>', from: 'v4', to: 'v6', w: 21, ee: 4, el: 4, crit: true },
];

export const GraphLab: React.FC<GraphLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [subMode, setSubMode] = useState<GraphSubMode>('dijkstra');
  const [dijkStep, setDijkStep] = useState(0);
  const [topoStep, setTopoStep] = useState(0);

  const [aoeInputs, setAoeInputs] = useState({ ve3: '', ve6: '', el43: '', el36: '' });
  const [aoeChecked, setAoeChecked] = useState(false);

  const curDijk = DIJK_ROUNDS[dijkStep];
  const curStack = TOPO_STACK_STEPS[topoStep];
  const curQueue = TOPO_QUEUE_STEPS[topoStep];

  const getAoePos = (id: string) => AOE_EVENTS.find((e) => e.id === id)!;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF5FB] rounded-lg">
          {[
            { id: 'dijkstra', label: '① Dijkstra 单源最短路动画' },
            { id: 'topo', label: '② 拓扑排序：栈 vs 队列双轨动画' },
            { id: 'aoe', label: '③ AOE 关键路径四步表自测' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSubMode(m.id as GraphSubMode)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                subMode === m.id
                  ? 'bg-white text-[#1B4F72] shadow-xs'
                  : 'text-[#5D6D7E] hover:text-[#1B4F72]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-[#5D6D7E]">
          {subMode === 'dijkstra' && <MathFormula tex="\text{Dijkstra: } O(n^2) \text{（非负权边）}" />}
          {subMode === 'topo' && <MathFormula tex="\text{AOV 拓扑排序: } O(n + e)" />}
          {subMode === 'aoe' && <MathFormula tex="ee = ve(i),\;el = vl(j) - w_{ij}" />}
        </div>
      </div>

      {/* ==================== 1. Dijkstra ==================== */}
      {subMode === 'dijkstra' && (
        <div className="space-y-4">
          <PlaybackBar
            totalSteps={DIJK_ROUNDS.length}
            currentStep={dijkStep}
            onChangeStep={setDijkStep}
            onReachEnd={onComplete}
            baseIntervalMs={1400}
            label="Dijkstra 轮次动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="rounded-xl border border-[#DCE6F1] bg-white p-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <span className="text-sm font-bold text-[#1B4F72]">有向带权图（源点 v0 · 真题 7.4）</span>
                <span className="text-xs font-mono text-[#D35400] font-semibold">
                  本轮选入：v{curDijk.picked}
                </span>
              </div>

              <div className="mt-4 rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] overflow-x-auto">
                <svg
                  viewBox="0 0 470 245"
                  className={`w-full h-auto ${isExpanded ? 'max-h-[380px]' : 'max-h-[245px]'}`}
                >
                  <defs>
                    <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#2E86C1" />
                    </marker>
                    <marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#D35400" />
                    </marker>
                  </defs>

                  {DIJK_EDGES.map((e, i) => {
                    const a = DIJK_NODES.find((n) => n.id === e.from)!;
                    const b = DIJK_NODES.find((n) => n.id === e.to)!;
                    const isActiveOut = e.from === curDijk.picked;
                    const stroke = isActiveOut ? '#D35400' : '#2E86C1';
                    const marker = isActiveOut ? 'url(#arrow-orange)' : 'url(#arrow-blue)';

                    if (e.curved) {
                      return (
                        <g key={i}>
                          <path
                            d={`M ${a.x + 12} ${a.y - 16} Q 210 -20 ${b.x - 16} ${b.y - 14}`}
                            fill="none"
                            stroke={stroke}
                            strokeWidth={isActiveOut ? 2.8 : 1.8}
                            markerEnd={marker}
                            style={{ transition: 'stroke 300ms ease, stroke-width 300ms ease' }}
                          />
                          <text x="215" y="18" fontSize="11" fontWeight="700" fill={stroke} fontFamily="JetBrains Mono, monospace">
                            {e.w}
                          </text>
                        </g>
                      );
                    }
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const len = Math.hypot(dx, dy);
                    const x1 = a.x + (dx / len) * 21;
                    const y1 = a.y + (dy / len) * 21;
                    const x2 = b.x - (dx / len) * 24;
                    const y2 = b.y - (dy / len) * 24;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    return (
                      <g key={i}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={stroke}
                          strokeWidth={isActiveOut ? 2.8 : 1.8}
                          markerEnd={marker}
                          style={{ transition: 'stroke 300ms ease, stroke-width 300ms ease' }}
                        />
                        <rect x={mx - 12} y={my - 9} width="24" height="16" rx="3" fill="#F8FAFC" />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill={stroke}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {e.w}
                        </text>
                      </g>
                    );
                  })}

                  {DIJK_NODES.map((n) => {
                    const inU = curDijk.uSet.includes(n.id);
                    const isPicked = curDijk.picked === n.id;
                    return (
                      <g key={n.id}>
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={isPicked ? 22 : 20}
                          fill={isPicked ? '#FEF5EC' : inU ? '#EEF5FB' : '#FFFFFF'}
                          stroke={isPicked ? '#D35400' : inU ? '#1B4F72' : '#94A3B8'}
                          strokeWidth={isPicked ? 2.8 : 2}
                          style={{ transition: 'all 280ms ease' }}
                        />
                        <text
                          x={n.x}
                          y={n.y + 4}
                          textAnchor="middle"
                          fontSize="13"
                          fontWeight="700"
                          fill={isPicked ? '#D35400' : '#1B4F72'}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {n.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-4 rounded-lg bg-[#EEF5FB] border border-[#C5D6E8] px-4 py-3 text-sm text-[#1B4F72] leading-relaxed">
                {curDijk.desc}
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
              <div className="text-sm font-bold text-[#1B4F72]">标准手算列表法（实时同步至第 {dijkStep + 1} 轮）</div>
              <div className="overflow-x-auto rounded-lg border border-[#DCE6F1]">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead className="bg-[#EEF5FB] text-[#1B4F72] font-sans">
                    <tr>
                      <th className="px-3 py-2">终点</th>
                      {DIJK_ROUNDS.slice(0, dijkStep + 1).map((r) => (
                        <th key={r.round} className="px-3 py-2">
                          第 {r.round} 轮
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(['v1', 'v2', 'v3', 'v4'] as const).map((vk) => (
                      <tr key={vk}>
                        <td className="px-3 py-2.5 font-bold text-[#1B4F72]">{vk}</td>
                        {DIJK_ROUNDS.slice(0, dijkStep + 1).map((r) => {
                          const cell = r.rows[vk];
                          const star = cell.includes('★');
                          return (
                            <td
                              key={r.round}
                              className={`px-3 py-2.5 ${
                                star ? 'bg-[#FEF5EC] text-[#D35400] font-bold' : 'text-[#334155]'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="text-xs text-[#5D6D7E] leading-relaxed">
                已确定集合 <span className="font-mono font-semibold text-[#1B4F72]">U = {'{' + curDijk.uSet.map((x) => `v${x}`).join(', ') + '}'}</span>
                。带 ★ 号为本轮挑出的最小 <MathFormula tex="\text{dist}" /> 顶点。
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. Topological Sort: Stack vs Queue ==================== */}
      {subMode === 'topo' && (
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-[#1B4F72]">
              同图双轨对比：栈（LIFO）vs 队列（FIFO）拓扑排序动画
            </h3>
            <p className="text-xs text-[#5D6D7E] mt-0.5">
              顶点 1~7，11 条边按终点升序链接。注意观察第 4→5 步弹出 6 之后，2 与 5 同时入度变 0 引发的分歧！
            </p>
          </div>

          <PlaybackBar
            totalSteps={TOPO_STACK_STEPS.length}
            currentStep={topoStep}
            onChangeStep={setTopoStep}
            onReachEnd={onComplete}
            baseIntervalMs={1200}
            label="拓扑排序双轨动画进度"
          />

          <div className={getWideEvenClass(isExpanded, 'gap-5')}>
            <div className="rounded-xl border border-[#C5D6E8] bg-[#EEF5FB]/50 p-4 space-y-3">
              <div className="text-sm font-bold text-[#1B4F72]">方案 A：用栈存储入度为 0 顶点（后进先出）</div>
              <div className="text-xs font-mono">
                <div className="text-[#5D6D7E] mb-1">当前栈（左底 → 右顶）：</div>
                <div className="px-3 py-2 rounded bg-white border border-[#C5D6E8] font-bold text-[#1B4F72]">
                  [{curStack.container.join(', ') || '空'}]
                </div>
              </div>
              <div className="text-xs font-mono">
                <div className="text-[#5D6D7E] mb-1">已输出拓扑序列：</div>
                <div className="px-3 py-2 rounded bg-white border border-[#DCE6F1] font-bold text-[#D35400]">
                  {curStack.out.join(' → ') || '尚未输出'}
                </div>
              </div>
              <div className="text-xs font-mono text-[#475569]">
                入度表 in[1..7]：[{curStack.indeg.map((v) => (v < 0 ? '✓' : v)).join(', ')}]
              </div>
              <p className="text-xs text-[#1E293B] leading-relaxed">{curStack.desc}</p>
            </div>

            <div className="rounded-xl border border-[#F5D6B8] bg-[#FEF5EC]/60 p-4 space-y-3">
              <div className="text-sm font-bold text-[#D35400]">方案 B：用队列存储入度为 0 顶点（先进先出）</div>
              <div className="text-xs font-mono">
                <div className="text-[#5D6D7E] mb-1">当前队列（左头 → 右尾）：</div>
                <div className="px-3 py-2 rounded bg-white border border-[#F5D6B8] font-bold text-[#D35400]">
                  [{curQueue.container.join(', ') || '空'}]
                </div>
              </div>
              <div className="text-xs font-mono">
                <div className="text-[#5D6D7E] mb-1">已输出拓扑序列：</div>
                <div className="px-3 py-2 rounded bg-white border border-[#DCE6F1] font-bold text-[#1B4F72]">
                  {curQueue.out.join(' → ') || '尚未输出'}
                </div>
              </div>
              <div className="text-xs font-mono text-[#475569]">
                入度表 in[1..7]：[{curQueue.indeg.map((v) => (v < 0 ? '✓' : v)).join(', ')}]
              </div>
              <p className="text-xs text-[#1E293B] leading-relaxed">{curQueue.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. AOE Critical Path ==================== */}
      {subMode === 'aoe' && (
        <div className="space-y-5">
          <div className={getWideSplitClass(isExpanded)}>
            <div className="rounded-xl border border-[#DCE6F1] bg-white p-4">
              <div className="text-sm font-bold text-[#1B4F72] pb-3 border-b border-[#E2E8F0]">
                AOE 网双关键路径示意图（橙色粗箭为关键活动，总工期 25）
              </div>
              <div className="mt-4 rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] overflow-hidden">
                <svg
                  viewBox="0 0 560 230"
                  className={`w-full h-auto ${isExpanded ? 'max-h-[360px]' : 'max-h-[230px]'}`}
                >
                  <defs>
                    <marker id="aoe-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
                    </marker>
                    <marker id="aoe-crit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#D35400" />
                    </marker>
                  </defs>

                  {AOE_ACTIVITIES.map((act) => {
                    const a = getAoePos(act.from);
                    const b = getAoePos(act.to);
                    const dx = b.x - a.x;
                    const dy = b.y - a.y;
                    const len = Math.hypot(dx, dy);
                    const x1 = a.x + (dx / len) * 20;
                    const y1 = a.y + (dy / len) * 20;
                    const x2 = b.x - (dx / len) * 24;
                    const y2 = b.y - (dy / len) * 24;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    const stroke = act.crit ? '#D35400' : '#64748B';
                    return (
                      <g key={act.key}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={stroke}
                          strokeWidth={act.crit ? 2.6 : 1.5}
                          strokeDasharray={act.crit ? undefined : '4 3'}
                          markerEnd={act.crit ? 'url(#aoe-crit)' : 'url(#aoe-blue)'}
                        />
                        <rect x={mx - 11} y={my - 9} width="22" height="16" rx="3" fill="#F8FAFC" />
                        <text
                          x={mx}
                          y={my + 3}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill={stroke}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {act.w}
                        </text>
                      </g>
                    );
                  })}

                  {AOE_EVENTS.map((ev) => (
                    <g key={ev.id}>
                      <circle cx={ev.x} cy={ev.y} r="19" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="2" />
                      <text
                        x={ev.x}
                        y={ev.y + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fill="#1B4F72"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {ev.id}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className="mt-3 text-xs text-[#475569] leading-relaxed">
                两条关键路径：<strong className="text-[#D35400]">v1 → v2 → v3 → v5 → v6</strong> 与{' '}
                <strong className="text-[#D35400]">v1 → v4 → v6</strong>（总工期均为 25）。边 &lt;4,3&gt; 与 &lt;3,6&gt; 因 <MathFormula tex="ee < el" /> 均非关键活动。
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
              <div className="text-sm font-bold text-[#1B4F72]">关键数值手算自测（填完验算）</div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { k: 've3', label: 've(v3) = max(6+7, 4+8)', ans: '13' },
                  { k: 've6', label: 've(v6) 工程最短工期', ans: '25' },
                  { k: 'el43', label: '非关键活动 <4,3> 的 el', ans: '5' },
                  { k: 'el36', label: '非关键活动 <3,6> 的 el', ans: '14' },
                ].map((item) => {
                  const val = aoeInputs[item.k as keyof typeof aoeInputs];
                  const ok = aoeChecked ? val.trim() === item.ans : null;
                  return (
                    <label key={item.k} className="block">
                      <span className="text-[#475569] font-medium">{item.label}</span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => {
                          setAoeInputs((p) => ({ ...p, [item.k]: e.target.value }));
                          if (aoeChecked) setAoeChecked(false);
                        }}
                        placeholder="输入数字"
                        className={`mt-1 w-full px-3 py-2 rounded-lg border font-mono text-sm ${
                          ok === true
                            ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                            : ok === false
                              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                              : 'border-[#C5D6E8] bg-[#F8FAFC]'
                        }`}
                      />
                    </label>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAoeChecked(true);
                    if (
                      aoeInputs.ve3.trim() === '13' &&
                      aoeInputs.ve6.trim() === '25' &&
                      aoeInputs.el43.trim() === '5' &&
                      aoeInputs.el36.trim() === '14'
                    ) {
                      onComplete();
                    }
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
                >
                  验算四步表
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAoeInputs({ ve3: '13', ve6: '25', el43: '5', el36: '14' });
                    setAoeChecked(true);
                    onComplete();
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] cursor-pointer"
                >
                  填入标准值
                </button>
              </div>
              {aoeChecked && (
                <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-xs text-[#065F46] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    标准答案：<MathFormula tex="ve(v_3)=13,\;ve(v_6)=25,\;el(\langle 4,3\rangle)=5,\;el(\langle 3,6\rangle)=14" />。
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
