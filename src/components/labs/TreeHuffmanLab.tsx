import React, { useMemo, useState } from 'react';
import {
  GUIDE_BINARY_TREE,
  simulateBinaryTreeTraversal,
  simulateHuffmanBuild,
} from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula, MathText } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface TreeHuffmanLabProps {
  onComplete: () => void;
}

const HUFFMAN_PRESETS = [
  {
    label: 'PPT 原题 {C:2, A:7, S:4, T:5} (WPL=35)',
    items: [
      { label: 'C', weight: 2 },
      { label: 'A', weight: 7 },
      { label: 'S', weight: 4 },
      { label: 'T', weight: 5 },
    ],
  },
  {
    label: '经典五叶 {A:5, B:9, C:12, D:13, E:16}',
    items: [
      { label: 'A', weight: 5 },
      { label: 'B', weight: 9 },
      { label: 'C', weight: 12 },
      { label: 'D', weight: 13 },
      { label: 'E', weight: 16 },
    ],
  },
];

export const TreeHuffmanLab: React.FC<TreeHuffmanLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [subMode, setSubMode] = useState<'traverse' | 'huffman'>('traverse');
  const [order, setOrder] = useState<'pre' | 'in' | 'post' | 'level'>('in');
  const [travIdx, setTravIdx] = useState(0);

  const [huffPresetIdx, setHuffPresetIdx] = useState(0);
  const [huffIdx, setHuffIdx] = useState(0);

  const travSteps = useMemo(() => simulateBinaryTreeTraversal(order), [order]);
  const curTrav = travSteps[Math.min(travIdx, travSteps.length - 1)];

  const huffSteps = useMemo(
    () => simulateHuffmanBuild(HUFFMAN_PRESETS[huffPresetIdx].items),
    [huffPresetIdx]
  );
  const curHuff = huffSteps[Math.min(huffIdx, huffSteps.length - 1)];

  const treeEdges: [string, string][] = [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'F'],
    ['C', 'G'],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubMode('traverse')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
              subMode === 'traverse'
                ? 'bg-[#1B4F72] text-white border-[#1B4F72]'
                : 'bg-white text-[#334155] border-[#DCE6F1] hover:border-[#2E86C1]'
            }`}
          >
            二叉树四大遍历动画（先/中/后/层序）
          </button>
          <button
            type="button"
            onClick={() => setSubMode('huffman')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
              subMode === 'huffman'
                ? 'bg-[#1B4F72] text-white border-[#1B4F72]'
                : 'bg-white text-[#334155] border-[#DCE6F1] hover:border-[#2E86C1]'
            }`}
          >
            哈夫曼树贪心构造与 WPL 动画
          </button>
        </div>
        <div className="text-xs text-[#5D6D7E]">
          <MathFormula tex="\text{WPL} = \sum w_i l_i = \sum \text{非叶结点权值}" />
        </div>
      </div>

      {/* Mode 1: Binary Tree Traversal */}
      {subMode === 'traverse' && curTrav && (
        <div className="bg-white rounded-xl border border-[#DCE6F1] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'pre', label: '先序 (根-左-右)' },
                  { id: 'in', label: '中序 (左-根-右)' },
                  { id: 'post', label: '后序 (左-右-根)' },
                  { id: 'level', label: '层序 (队列 BFS)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOrder(item.id);
                    setTravIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    order === item.id
                      ? 'bg-[#EEF5FB] text-[#1B4F72] border-[#2E86C1]'
                      : 'bg-[#F8FAFC] text-[#5D6D7E] border-[#DCE6F1] hover:border-[#2E86C1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#5D6D7E]">
              讲义典例树：先序 <code className="font-mono text-[#1B4F72]">ABDECFG</code> · 中序{' '}
              <code className="font-mono text-[#1B4F72]">DBEAFCG</code>
            </span>
          </div>

          <PlaybackBar
            totalSteps={travSteps.length}
            currentStep={travIdx}
            onChangeStep={setTravIdx}
            onReachEnd={onComplete}
            baseIntervalMs={900}
            label="二叉树遍历动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="bg-[#F8FAFC] rounded-xl border border-[#E2EAF2] p-3">
              <svg
                viewBox="0 0 520 250"
                className={`w-full h-auto ${isExpanded ? 'max-h-[380px]' : 'max-h-[250px]'}`}
              >
                {treeEdges.map(([u, v]) => {
                  const nu = GUIDE_BINARY_TREE[u];
                  const nv = GUIDE_BINARY_TREE[v];
                  const bothVisited =
                    curTrav.visited.includes(u) && curTrav.visited.includes(v);
                  return (
                    <line
                      key={`${u}-${v}`}
                      x1={nu.x}
                      y1={nu.y}
                      x2={nv.x}
                      y2={nv.y}
                      stroke={bothVisited ? '#2E86C1' : '#CBD5E1'}
                      strokeWidth={bothVisited ? 2.6 : 1.8}
                      style={{ transition: 'stroke 300ms ease, stroke-width 300ms ease' }}
                    />
                  );
                })}
                {Object.values(GUIDE_BINARY_TREE).map((node) => {
                  const isActive = curTrav.activeNode === node.id;
                  const visitOrder = curTrav.visited.indexOf(node.id);
                  const isVisited = visitOrder !== -1;
                  const fill = isActive ? '#D35400' : isVisited ? '#1B4F72' : '#FFFFFF';
                  const stroke = isActive ? '#B54700' : isVisited ? '#1B4F72' : '#94A3B8';
                  const textFill = isActive || isVisited ? '#FFFFFF' : '#1E293B';

                  return (
                    <g
                      key={node.id}
                      style={{
                        transform: `translate(${node.x}px, ${node.y}px)`,
                        transition: 'transform 350ms ease',
                      }}
                    >
                      <circle
                        r={isActive ? 24 : 21}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isActive ? 3 : 2}
                        style={{ transition: 'all 280ms ease' }}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={textFill}
                        fontSize="15"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {node.label}
                      </text>
                      {isVisited && (
                        <g transform="translate(18, -18)">
                          <circle r="10" fill="#1E8449" />
                          <text
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#FFFFFF"
                            fontSize="10"
                            fontWeight="700"
                            fontFamily="monospace"
                          >
                            {visitOrder + 1}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg bg-[#EEF5FB] border border-[#D4E6F1] p-3.5 text-sm text-[#1E293B] leading-relaxed">
                <span className="font-semibold text-[#1B4F72] mr-1">当前步骤：</span>
                <MathText text={curTrav.desc} />
              </div>

              <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                <div className="text-xs font-semibold text-[#5D6D7E] mb-2">
                  {curTrav.containerLabel}
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[32px] items-center">
                  {curTrav.containerItems.length === 0 ? (
                    <span className="text-xs text-[#94A3B8]">（空）</span>
                  ) : (
                    curTrav.containerItems.map((it, idx) => (
                      <span
                        key={`${it}-${idx}`}
                        className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#DCE6F1] font-mono text-xs font-bold text-[#1B4F72]"
                      >
                        {it}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-[#DCE6F1] p-3.5 bg-white">
                <div className="text-xs font-semibold text-[#5D6D7E] mb-2">已输出遍历序列</div>
                <div className="flex flex-wrap gap-1.5 min-h-[32px] items-center">
                  {curTrav.visited.length === 0 ? (
                    <span className="text-xs text-[#94A3B8]">尚未输出结点</span>
                  ) : (
                    curTrav.visited.map((v, idx) => (
                      <span
                        key={v}
                        className={`px-2.5 py-1 rounded-md font-mono text-xs font-bold border ${
                          idx === curTrav.visited.length - 1
                            ? 'bg-[#FEF5EC] text-[#D35400] border-[#F5CBA7]'
                            : 'bg-[#EAFAF1] text-[#1E8449] border-[#ABEBC6]'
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
        </div>
      )}

      {/* Mode 2: Huffman Tree Builder */}
      {subMode === 'huffman' && curHuff && (
        <div className="bg-white rounded-xl border border-[#DCE6F1] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {HUFFMAN_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setHuffPresetIdx(idx);
                    setHuffIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    huffPresetIdx === idx
                      ? 'bg-[#EEF5FB] text-[#1B4F72] border-[#2E86C1]'
                      : 'bg-[#F8FAFC] text-[#5D6D7E] border-[#DCE6F1] hover:border-[#2E86C1]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono font-semibold text-[#D35400]">
              当前累计非叶权值和 WPL = {curHuff.wplSoFar}
            </div>
          </div>

          <PlaybackBar
            totalSteps={huffSteps.length}
            currentStep={huffIdx}
            onChangeStep={setHuffIdx}
            onReachEnd={onComplete}
            baseIntervalMs={1200}
            label="哈夫曼树构造动画进度"
          />

          <div className={getWideSplitClass(isExpanded)}>
            <div className="bg-[#F8FAFC] rounded-xl border border-[#E2EAF2] p-3 overflow-x-auto">
              <svg
                viewBox="0 0 560 280"
                className={`w-full h-auto ${isExpanded ? 'max-h-[390px]' : 'max-h-[280px]'}`}
              >
                {curHuff.nodes.map((node) => {
                  if (node.parentX === undefined || node.parentY === undefined) return null;
                  const mx = (node.parentX + node.x) / 2;
                  const my = (node.parentY + node.y) / 2;
                  return (
                    <g key={`edge-${node.id}`}>
                      <line
                        x1={node.parentX}
                        y1={node.parentY}
                        x2={node.x}
                        y2={node.y}
                        stroke="#94A3B8"
                        strokeWidth="1.8"
                      />
                      {node.edgeBit && (
                        <text
                          x={mx + (node.edgeBit === '0' ? -10 : 10)}
                          y={my}
                          textAnchor="middle"
                          fill="#1B4F72"
                          fontSize="11"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          {node.edgeBit}
                        </text>
                      )}
                    </g>
                  );
                })}

                {curHuff.nodes.map((node) => {
                  const isPicked = node.highlight === 'picked';
                  const isMerged = node.highlight === 'merged';
                  const fill = isPicked
                    ? '#FEF5EC'
                    : isMerged
                      ? '#1E8449'
                      : node.isLeaf
                        ? '#1B4F72'
                        : '#FFFFFF';
                  const stroke = isPicked
                    ? '#D35400'
                    : isMerged
                      ? '#145A32'
                      : node.isLeaf
                        ? '#1B4F72'
                        : '#2E86C1';
                  const textFill = isPicked
                    ? '#D35400'
                    : isMerged || node.isLeaf
                      ? '#FFFFFF'
                      : '#1B4F72';

                  return (
                    <g
                      key={node.id}
                      style={{
                        transform: `translate(${node.x}px, ${node.y}px)`,
                        transition: 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <circle
                        r="20"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isPicked || isMerged ? 2.8 : 2}
                      />
                      <text
                        y={node.isLeaf ? -3 : 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={textFill}
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {node.weight}
                      </text>
                      {node.isLeaf && (
                        <text
                          y="10"
                          textAnchor="middle"
                          fill={isPicked ? '#9A3412' : '#D4E6F1'}
                          fontSize="10"
                          fontWeight="600"
                        >
                          {node.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg bg-[#EEF5FB] border border-[#D4E6F1] p-3.5 text-sm text-[#1E293B] leading-relaxed">
                <span className="font-semibold text-[#1B4F72] mr-1">构造步骤：</span>
                <MathText text={curHuff.desc} />
              </div>

              {curHuff.codes.length > 0 ? (
                <div className="rounded-lg border border-[#ABEBC6] bg-[#EAFAF1] p-3.5">
                  <div className="text-xs font-bold text-[#1E8449] mb-2">
                    最终哈夫曼前缀编码（左 0 右 1）与 WPL 校验：
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {curHuff.codes.map((c) => (
                      <div
                        key={c.label}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#ABEBC6] text-xs font-mono text-[#1E293B]"
                      >
                        <span className="font-bold text-[#1B4F72]">{c.label}</span> (w={c.weight}) →{' '}
                        <span className="font-bold text-[#D35400]">{c.code}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#DCE6F1] bg-[#F8FAFC] p-3.5 text-xs text-[#5D6D7E] leading-relaxed">
                  提示：逐步推进至最后一步将自动生成完整前缀编码表，并验证所有非叶结点权值之和等于 WPL。
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
