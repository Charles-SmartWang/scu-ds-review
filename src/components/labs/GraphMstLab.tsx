import React, { useMemo, useState } from 'react';
import {
  FIG1126_EDGES,
  FIG1126_NODES,
  simulateGraphDfsBfs,
  simulateMst,
} from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula, MathText } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface GraphMstLabProps {
  onComplete: () => void;
}

type Mode = 'dfs' | 'bfs' | 'prim' | 'kruskal';

export const GraphMstLab: React.FC<GraphMstLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [mode, setMode] = useState<Mode>('prim');
  const [stepIdx, setStepIdx] = useState(0);

  const traverseSteps = useMemo(
    () => (mode === 'dfs' || mode === 'bfs' ? simulateGraphDfsBfs(mode, 1) : []),
    [mode]
  );
  const mstSteps = useMemo(
    () => (mode === 'prim' || mode === 'kruskal' ? simulateMst(mode) : []),
    [mode]
  );

  const isMst = mode === 'prim' || mode === 'kruskal';
  const totalSteps = isMst ? mstSteps.length : traverseSteps.length;
  const curTrav = !isMst ? traverseSteps[Math.min(stepIdx, traverseSteps.length - 1)] : null;
  const curMst = isMst ? mstSteps[Math.min(stepIdx, mstSteps.length - 1)] : null;

  const nodeMap = useMemo(() => {
    const m: Record<number, { x: number; y: number }> = {};
    FIG1126_NODES.forEach((n) => (m[n.id] = { x: n.x, y: n.y }));
    return m;
  }, []);

  const edgeMatches = (u1: number, v1: number, u2: number, v2: number) =>
    (u1 === u2 && v1 === v2) || (u1 === v2 && v1 === u2);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'dfs', label: '图 DFS 深度优先动画' },
              { id: 'bfs', label: '图 BFS 广度优先动画' },
              { id: 'prim', label: 'Prim 最小生成树（加点法）' },
              { id: 'kruskal', label: 'Kruskal 最小生成树（并查集加边）' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setStepIdx(0);
              }}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                mode === item.id
                  ? 'bg-[#1B4F72] text-white border-[#1B4F72]'
                  : 'bg-white text-[#334155] border-[#DCE6F1] hover:border-[#2E86C1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-[#5D6D7E]">
          {mode === 'prim' && <MathFormula tex="\text{Prim: } O(n^2) \text{（稠密图）}" />}
          {mode === 'kruskal' && <MathFormula tex="\text{Kruskal: } O(e\log_2 e) \text{（稀疏图）}" />}
          {(mode === 'dfs' || mode === 'bfs') && (
            <MathFormula tex="\text{邻接表遍历: } O(n + e)" />
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#DCE6F1] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5D6D7E]">
          <span>
            实验图例：教材 Fig 11.26 六顶点带权无向图（MST 总权值 = <strong className="text-[#1B4F72]">23</strong>）
          </span>
          {curMst && (
            <span className="font-mono font-bold text-[#1E8449]">
              已选边数：{curMst.selectedEdges.length} / 5 · 当前 MST 权值和 = {curMst.totalWeight}
            </span>
          )}
        </div>

        <PlaybackBar
          totalSteps={totalSteps}
          currentStep={stepIdx}
          onChangeStep={setStepIdx}
          onReachEnd={onComplete}
          baseIntervalMs={1100}
          label="图遍历与 MST 动画进度"
        />

        <div className={getWideSplitClass(isExpanded)}>
          {/* Interactive SVG Graph */}
          <div className="bg-[#F8FAFC] rounded-xl border border-[#E2EAF2] p-3">
            <svg
              viewBox="0 0 490 290"
              className={`w-full h-auto ${isExpanded ? 'max-h-[400px]' : 'max-h-[290px]'}`}
            >
              {FIG1126_EDGES.map((e) => {
                const p1 = nodeMap[e.u];
                const p2 = nodeMap[e.v];
                const mx = (p1.x + p2.x) / 2;
                const my = (p1.y + p2.y) / 2;

                let stroke = '#CBD5E1';
                let strokeWidth = 2;
                let strokeDasharray: string | undefined;

                if (curMst) {
                  const isSelected = curMst.selectedEdges.some((se) =>
                    edgeMatches(se.u, se.v, e.u, e.v)
                  );
                  const isCand =
                    curMst.candidateEdge &&
                    edgeMatches(curMst.candidateEdge.u, curMst.candidateEdge.v, e.u, e.v);
                  const isRej =
                    curMst.rejectedEdge &&
                    edgeMatches(curMst.rejectedEdge.u, curMst.rejectedEdge.v, e.u, e.v);

                  if (isCand) {
                    stroke = '#D35400';
                    strokeWidth = 4;
                  } else if (isRej) {
                    stroke = '#DC2626';
                    strokeWidth = 3;
                    strokeDasharray = '6 4';
                  } else if (isSelected) {
                    stroke = '#1E8449';
                    strokeWidth = 3.5;
                  }
                } else if (curTrav) {
                  const isTree = curTrav.treeEdges.some(([a, b]) => edgeMatches(a, b, e.u, e.v));
                  if (isTree) {
                    stroke = '#2E86C1';
                    strokeWidth = 3.5;
                  }
                }

                return (
                  <g key={`${e.u}-${e.v}`}>
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDasharray}
                      style={{ transition: 'stroke 300ms ease, stroke-width 300ms ease' }}
                    />
                    <rect
                      x={mx - 12}
                      y={my - 10}
                      width="24"
                      height="20"
                      rx="5"
                      fill="#FFFFFF"
                      stroke={stroke}
                      strokeWidth="1.2"
                    />
                    <text
                      x={mx}
                      y={my + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill={stroke === '#CBD5E1' ? '#64748B' : stroke}
                    >
                      {e.w}
                    </text>
                  </g>
                );
              })}

              {FIG1126_NODES.map((n) => {
                let fill = '#FFFFFF';
                let stroke = '#94A3B8';
                let textFill = '#1E293B';

                if (curMst) {
                  const inSet = curMst.selectedNodes.includes(n.id);
                  if (inSet) {
                    fill = '#1B4F72';
                    stroke = '#1B4F72';
                    textFill = '#FFFFFF';
                  }
                } else if (curTrav) {
                  const isCur = curTrav.currentNode === n.id;
                  const isVis = curTrav.visited.includes(n.id);
                  if (isCur) {
                    fill = '#D35400';
                    stroke = '#B54700';
                    textFill = '#FFFFFF';
                  } else if (isVis) {
                    fill = '#1B4F72';
                    stroke = '#1B4F72';
                    textFill = '#FFFFFF';
                  }
                }

                return (
                  <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                    <circle
                      r="20"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="2.4"
                      style={{ transition: 'all 280ms ease' }}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="14"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill={textFill}
                    >
                      v{n.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Side Status Panel */}
          <div className="space-y-3">
            <div className="rounded-lg bg-[#EEF5FB] border border-[#D4E6F1] p-3.5 text-sm text-[#1E293B] leading-relaxed">
              <span className="font-semibold text-[#1B4F72] mr-1">步骤说明：</span>
              <MathText text={curMst ? curMst.desc : curTrav?.desc || ''} />
            </div>

            {curTrav && (
              <>
                <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                  <div className="text-xs font-semibold text-[#5D6D7E] mb-2">
                    {curTrav.frontierLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5 min-h-[28px] items-center">
                    {curTrav.frontier.length === 0 ? (
                      <span className="text-xs text-[#94A3B8]">（空）</span>
                    ) : (
                      curTrav.frontier.map((v, i) => (
                        <span
                          key={`${v}-${i}`}
                          className="px-2.5 py-1 rounded bg-[#F8FAFC] border border-[#DCE6F1] font-mono text-xs font-bold text-[#1B4F72]"
                        >
                          v{v}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                  <div className="text-xs font-semibold text-[#5D6D7E] mb-2">遍历访问次序</div>
                  <div className="font-mono text-sm font-bold text-[#1E8449]">
                    {curTrav.visited.length > 0
                      ? curTrav.visited.map((v) => `v${v}`).join(' → ')
                      : '尚未开始'}
                  </div>
                </div>
              </>
            )}

            {curMst && (
              <>
                {curMst.componentsLabel && (
                  <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                    <div className="text-xs font-semibold text-[#5D6D7E] mb-1.5">
                      当前并查集连通分量（判环依据）
                    </div>
                    <div className="font-mono text-xs font-bold text-[#1B4F72] break-words">
                      {curMst.componentsLabel}
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                  <div className="text-xs font-semibold text-[#5D6D7E] mb-2">已收入生成树的边</div>
                  {curMst.selectedEdges.length === 0 ? (
                    <div className="text-xs text-[#94A3B8]">尚未选边</div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {curMst.selectedEdges.map((e) => (
                        <span
                          key={`${e.u}-${e.v}`}
                          className="px-2.5 py-1 rounded-md bg-[#EAFAF1] border border-[#ABEBC6] font-mono text-xs font-semibold text-[#1E8449]"
                        >
                          (v{e.u}, v{e.v})={e.w}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
