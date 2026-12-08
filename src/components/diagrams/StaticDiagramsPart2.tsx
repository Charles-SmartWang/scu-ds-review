import React from 'react';
import { DiagramId } from '../../types';

export const renderDiagramPart2 = (id: DiagramId): React.ReactNode | null => {
  switch (id) {
    /* 图 6-1: 完全二叉树按层编号与深度/高度 */
    case 'ch6-tree-props':
      return (
        <svg viewBox="0 0 480 156" className="w-full h-auto" role="img" aria-label="完全二叉树按层编号与深度高度对照图">
          {/* Tree edges */}
          {[
            [170, 32, 105, 76],
            [170, 32, 235, 76],
            [105, 76, 70, 124],
            [105, 76, 140, 124],
            [235, 76, 200, 124],
          ].map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94A3B8" strokeWidth="1.6" />
          ))}
          {[
            { x: 170, y: 32, n: '1', leaf: false },
            { x: 105, y: 76, n: '2', leaf: false },
            { x: 235, y: 76, n: '3', leaf: false },
            { x: 70, y: 124, n: '4', leaf: true },
            { x: 140, y: 124, n: '5', leaf: true },
            { x: 200, y: 124, n: '6', leaf: true },
          ].map((nd) => (
            <g key={nd.n}>
              <circle
                cx={nd.x}
                cy={nd.y}
                r="14"
                fill={nd.leaf ? '#FEF5EC' : '#EEF5FB'}
                stroke={nd.leaf ? '#D35400' : '#1B4F72'}
                strokeWidth="1.6"
              />
              <text x={nd.x} y={nd.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={nd.leaf ? '#D35400' : '#1B4F72'} fontFamily="monospace">
                {nd.n}
              </text>
            </g>
          ))}
          {/* Level annotations */}
          <text x="20" y="36" fontSize="9.5" fill="#1B4F72">第1层 (深1/高3)</text>
          <text x="20" y="80" fontSize="9.5" fill="#1B4F72">第2层 (深2/高2)</text>
          <text x="20" y="128" fontSize="9.5" fill="#D35400">第3层 (深3/高1)</text>

          {/* Right legend */}
          <rect x="284" y="16" width="186" height="126" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="298" y="37" fontSize="10.5" fontWeight="700" fill="#1B4F72">完全二叉树编号黄金规律</text>
          <text x="298" y="58" fontSize="10" fill="#334155">• 结点 i 的双亲 = ⌊i / 2⌋</text>
          <text x="298" y="76" fontSize="10" fill="#334155">• 左孩子 = 2i，右孩子 = 2i + 1</text>
          <text x="298" y="94" fontSize="10" fill="#D35400" fontWeight="600">• 叶子数 n₀ = n₂ + 1</text>
          <text x="298" y="112" fontSize="9.5" fill="#059669" fontFamily="monospace">例：n=6 ⇒ n₂=2, n₁=1, n₀=3</text>
          <text x="298" y="130" fontSize="9.5" fill="#5D6D7E">完全二叉树度为 1 结点至多 1 个</text>
        </svg>
      );

    /* 图 6-2: 中序线索二叉树 */
    case 'ch6-thread-tree':
      return (
        <svg viewBox="0 0 480 152" className="w-full h-auto" role="img" aria-label="中序线索二叉树示意图">
          <defs>
            <marker id="th-o" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#D35400" />
            </marker>
          </defs>
          <text x="240" y="18" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">
            中序序列：D → B → E → A → C（实线=孩子 tag=0，虚线=线索 tag=1）
          </text>
          {/* Solid child edges */}
          <line x1="190" y1="44" x2="120" y2="82" stroke="#1B4F72" strokeWidth="1.8" />
          <line x1="190" y1="44" x2="260" y2="82" stroke="#1B4F72" strokeWidth="1.8" />
          <line x1="120" y1="82" x2="80" y2="126" stroke="#1B4F72" strokeWidth="1.8" />
          <line x1="120" y1="82" x2="160" y2="126" stroke="#1B4F72" strokeWidth="1.8" />

          {/* Dashed thread pointers */}
          <path d="M 92 124 Q 108 112 114 96" fill="none" stroke="#D35400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#th-o)" />
          <path d="M 148 124 Q 134 112 128 96" fill="none" stroke="#D35400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#th-o)" />
          <path d="M 172 120 Q 200 94 194 60" fill="none" stroke="#D35400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#th-o)" />
          <path d="M 248 80 Q 225 60 206 48" fill="none" stroke="#D35400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#th-o)" />

          {[
            { x: 190, y: 44, t: 'A' },
            { x: 120, y: 82, t: 'B' },
            { x: 260, y: 82, t: 'C' },
            { x: 80, y: 126, t: 'D' },
            { x: 160, y: 126, t: 'E' },
          ].map((nd) => (
            <g key={nd.t}>
              <circle cx={nd.x} cy={nd.y} r="13" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.6" />
              <text x={nd.x} y={nd.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72" fontFamily="monospace">{nd.t}</text>
            </g>
          ))}

          <rect x="298" y="34" width="172" height="104" rx="9" fill="#FEF5EC" stroke="#F5D6B8" strokeWidth="1.2" />
          <text x="310" y="54" fontSize="10" fontWeight="700" fill="#D35400">中序后继快速判定：</text>
          <text x="310" y="74" fontSize="9.5" fill="#7C2D12">1. rtag == 1 ⇒ rChild 即后继</text>
          <text x="310" y="92" fontSize="9.5" fill="#7C2D12">2. rtag == 0 ⇒ 右子树最左下角</text>
          <text x="310" y="112" fontSize="9.5" fill="#1B4F72" fontWeight="600">n 结点二叉链表共 n+1 空域</text>
          <text x="310" y="128" fontSize="9" fill="#5D6D7E">例：E 的后继虚线直指 A</text>
        </svg>
      );

    /* 图 6-3: 森林转二叉树三步法 */
    case 'ch6-forest-convert':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="森林转二叉树三步法图">
          {/* Step 1: Forest + sibling lines */}
          <rect x="8" y="10" width="144" height="124" rx="9" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="80" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">① 兄弟与树根加线</text>
          <line x1="46" y1="54" x2="26" y2="96" stroke="#1B4F72" strokeWidth="1.5" />
          <line x1="46" y1="54" x2="66" y2="96" stroke="#CBD5E1" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="46" y1="54" x2="112" y2="54" stroke="#D35400" strokeWidth="1.6" strokeDasharray="4 2" />
          <line x1="26" y1="96" x2="66" y2="96" stroke="#D35400" strokeWidth="1.6" strokeDasharray="4 2" />
          <line x1="112" y1="54" x2="112" y2="96" stroke="#1B4F72" strokeWidth="1.5" />
          {[
            [46, 54, 'A'],
            [26, 96, 'B'],
            [66, 96, 'C'],
            [112, 54, 'D'],
            [112, 96, 'E'],
          ].map(([x, y, l]) => (
            <g key={String(l)}>
              <circle cx={Number(x)} cy={Number(y)} r="10" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.3" />
              <text x={Number(x)} y={Number(y) + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B4F72">{l}</text>
            </g>
          ))}
          <text x="80" y="124" textAnchor="middle" fontSize="8.5" fill="#D35400">橙虚线=兄弟相连</text>

          <text x="163" y="76" textAnchor="middle" fontSize="14" fontWeight="700" fill="#D35400">→</text>

          {/* Step 2: Keep first child */}
          <rect x="174" y="10" width="132" height="124" rx="9" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="240" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">② 仅留长子去其余</text>
          <line x1="210" y1="54" x2="196" y2="96" stroke="#1B4F72" strokeWidth="1.6" />
          <line x1="210" y1="54" x2="268" y2="54" stroke="#D35400" strokeWidth="1.6" />
          <line x1="196" y1="96" x2="236" y2="96" stroke="#D35400" strokeWidth="1.6" />
          <line x1="268" y1="54" x2="268" y2="96" stroke="#1B4F72" strokeWidth="1.6" />
          {[
            [210, 54, 'A'],
            [196, 96, 'B'],
            [236, 96, 'C'],
            [268, 54, 'D'],
            [268, 96, 'E'],
          ].map(([x, y, l]) => (
            <g key={String(l)}>
              <circle cx={Number(x)} cy={Number(y)} r="10" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.3" />
              <text x={Number(x)} y={Number(y) + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B4F72">{l}</text>
            </g>
          ))}
          <text x="240" y="124" textAnchor="middle" fontSize="8.5" fill="#5D6D7E">抹去 A-C 非长子连线</text>

          <text x="317" y="76" textAnchor="middle" fontSize="14" fontWeight="700" fill="#D35400">→</text>

          {/* Step 3: Rotate 45 deg -> Binary Tree */}
          <rect x="328" y="10" width="144" height="124" rx="9" fill="#FEF5EC" stroke="#F5D6B8" />
          <text x="400" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400">③ 顺时针旋45°成二叉树</text>
          <line x1="396" y1="48" x2="360" y2="78" stroke="#1B4F72" strokeWidth="1.6" />
          <line x1="396" y1="48" x2="434" y2="78" stroke="#D35400" strokeWidth="1.6" />
          <line x1="360" y1="78" x2="384" y2="108" stroke="#D35400" strokeWidth="1.6" />
          <line x1="434" y1="78" x2="412" y2="108" stroke="#1B4F72" strokeWidth="1.6" />
          {[
            [396, 48, 'A'],
            [360, 78, 'B'],
            [384, 108, 'C'],
            [434, 78, 'D'],
            [412, 108, 'E'],
          ].map(([x, y, l]) => (
            <g key={String(l)}>
              <circle cx={Number(x)} cy={Number(y)} r="10" fill="#FFFFFF" stroke="#D35400" strokeWidth="1.4" />
              <text x={Number(x)} y={Number(y) + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9A3412">{l}</text>
            </g>
          ))}
          <text x="400" y="127" textAnchor="middle" fontSize="8.5" fill="#7C2D12">左孩子右兄弟一一对应</text>
        </svg>
      );

    /* 图 7-1: 邻接矩阵 vs 邻接表 */
    case 'ch7-graph-storage':
      return (
        <svg viewBox="0 0 480 150" className="w-full h-auto" role="img" aria-label="邻接矩阵与邻接表结构对照图">
          {/* Left: Adjacency Matrix */}
          <rect x="8" y="10" width="218" height="130" rx="10" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="117" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">邻接矩阵 O(n²) · 行出列入</text>
          {[
            ['', 'v₀', 'v₁', 'v₂'],
            ['v₀', '0', '1', '1'],
            ['v₁', '0', '0', '1'],
            ['v₂', '1', '0', '0'],
          ].map((row, r) =>
            row.map((val, c) => (
              <g key={`${r}-${c}`}>
                <rect
                  x={42 + c * 38}
                  y={38 + r * 21}
                  width="38"
                  height="21"
                  fill={r === 0 || c === 0 ? '#EEF5FB' : val === '1' ? '#FEF5EC' : '#FFFFFF'}
                  stroke="#CBD5E1"
                />
                <text
                  x={61 + c * 38}
                  y={52 + r * 21}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={val === '1' || r === 0 || c === 0 ? '700' : '400'}
                  fill={val === '1' ? '#D35400' : '#1B4F72'}
                  fontFamily="monospace"
                >
                  {val}
                </text>
              </g>
            ))
          )}
          <text x="117" y="133" textAnchor="middle" fontSize="9" fill="#5D6D7E">第 i 行和 = 出度，第 i 列和 = 入度</text>

          {/* Right: Adjacency List */}
          <rect x="238" y="10" width="234" height="130" rx="10" fill="#FFFFFF" stroke="#F5D6B8" />
          <text x="355" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">邻接表 O(n+e) · 稀疏图首选</text>
          {[
            { v: 'v₀', edges: ['1', '2'] },
            { v: 'v₁', edges: ['2'] },
            { v: 'v₂', edges: ['0'] },
          ].map((row, ri) => (
            <g key={row.v}>
              <rect x="252" y={42 + ri * 28} width="42" height="22" rx="4" fill="#EEF5FB" stroke="#1B4F72" />
              <text x="273" y={57 + ri * 28} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">{row.v}</text>
              {row.edges.map((e, ei) => (
                <g key={e}>
                  <line x1={294 + ei * 62} y1={53 + ri * 28} x2={314 + ei * 62} y2={53 + ri * 28} stroke="#D35400" strokeWidth="1.4" />
                  <rect x={314 + ei * 62} y={42 + ri * 28} width="42" height="22" rx="4" fill="#FEF5EC" stroke="#D35400" />
                  <text x={335 + ei * 62} y={57 + ri * 28} textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412" fontFamily="monospace">→{e}</text>
                </g>
              ))}
              <text x={304 + row.edges.length * 62} y={57 + ri * 28} fontSize="9.5" fill="#94A3B8" fontFamily="monospace">^NULL</text>
            </g>
          ))}
          <text x="355" y="133" textAnchor="middle" fontSize="9" fill="#7C2D12">链表顺序决定 DFS/BFS 遍历先后次序</text>
        </svg>
      );

    /* 图 7-2: Prim 加点 vs Kruskal 加边 */
    case 'ch7-mst-sp':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="Prim加点法与Kruskal加边法对比图">
          <rect x="8" y="10" width="224" height="124" rx="10" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="120" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">Prim（加点法 · 切分最小跨边）</text>
          <ellipse cx="78" cy="78" rx="44" ry="34" fill="#EEF5FB" stroke="#2E86C1" strokeDasharray="4 3" />
          <text x="78" y="57" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1B4F72">已选集 U</text>
          <circle cx="64" cy="84" r="10" fill="#1B4F72" />
          <text x="64" y="88" textAnchor="middle" fontSize="9.5" fill="#FFF" fontFamily="monospace">A</text>
          <circle cx="96" cy="92" r="10" fill="#1B4F72" />
          <text x="96" y="96" textAnchor="middle" fontSize="9.5" fill="#FFF" fontFamily="monospace">B</text>
          <line x1="106" y1="88" x2="174" y2="72" stroke="#D35400" strokeWidth="2.4" />
          <text x="142" y="72" fontSize="9.5" fontWeight="700" fill="#D35400">min=2</text>
          <circle cx="184" cy="70" r="11" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.6" />
          <text x="184" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D35400" fontFamily="monospace">C</text>
          <text x="120" y="125" textAnchor="middle" fontSize="9" fill="#5D6D7E">每次扩充 U，复杂度 O(n²)，宜稠密图</text>

          <rect x="248" y="10" width="224" height="124" rx="10" fill="#FFFFFF" stroke="#F5D6B8" />
          <text x="360" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">Kruskal（加边法 · 并查集判环）</text>
          {[
            { x: 266, w: '1', ok: true },
            { x: 314, w: '2', ok: true },
            { x: 362, w: '3', ok: false },
            { x: 410, w: '4', ok: true },
          ].map((e) => (
            <g key={e.w}>
              <rect
                x={e.x}
                y="46"
                width="42"
                height="36"
                rx="6"
                fill={e.ok ? '#ECFDF5' : '#FEF2F2'}
                stroke={e.ok ? '#059669' : '#DC2626'}
                strokeWidth="1.4"
              />
              <text x={e.x + 21} y="62" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={e.ok ? '#065F46' : '#DC2626'} fontFamily="monospace">
                w={e.w}
              </text>
              <text x={e.x + 21} y="76" textAnchor="middle" fontSize="8.5" fill={e.ok ? '#059669' : '#DC2626'}>
                {e.ok ? '✓ 选入' : '✕ 成环'}
              </text>
            </g>
          ))}
          <text x="360" y="106" textAnchor="middle" fontSize="9.5" fill="#7C2D12">按边权升序扫描，选满 n-1 条边即止</text>
          <text x="360" y="125" textAnchor="middle" fontSize="9" fill="#5D6D7E">复杂度 O(e log₂e)，宜稀疏图</text>
        </svg>
      );

    /* 图 7-3: AOE 关键路径 */
    case 'ch7-aoe-net':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="AOE网络关键路径示意图">
          <defs>
            <marker id="aoe-r" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#D35400" />
            </marker>
            <marker id="aoe-g" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#94A3B8" />
            </marker>
          </defs>
          <text x="240" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">
            AOE 网络：橙色加粗边为关键活动（ee = el，机动时间 = 0）
          </text>
          {/* Edges */}
          <line x1="68" y1="74" x2="178" y2="46" stroke="#D35400" strokeWidth="2.4" markerEnd="url(#aoe-r)" />
          <text x="120" y="52" fontSize="9.5" fontWeight="700" fill="#D35400">a₁=6 (关键)</text>

          <line x1="68" y1="74" x2="178" y2="104" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#aoe-g)" />
          <text x="116" y="105" fontSize="9.5" fill="#64748B">a₂=4</text>

          <line x1="210" y1="46" x2="320" y2="74" stroke="#D35400" strokeWidth="2.4" markerEnd="url(#aoe-r)" />
          <text x="274" y="52" fontSize="9.5" fontWeight="700" fill="#D35400">a₃=5 (关键)</text>

          <line x1="210" y1="104" x2="320" y2="74" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#aoe-g)" />
          <text x="274" y="105" fontSize="9.5" fill="#64748B">a₄=3</text>

          <line x1="354" y1="74" x2="414" y2="74" stroke="#D35400" strokeWidth="2.4" markerEnd="url(#aoe-r)" />
          <text x="384" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D35400">a₅=2</text>

          {[
            { x: 52, y: 74, v: 'v₀', t: '0/0' },
            { x: 194, y: 46, v: 'v₁', t: '6/6' },
            { x: 194, y: 104, v: 'v₂', t: '4/8' },
            { x: 338, y: 74, v: 'v₃', t: '11/11' },
            { x: 432, y: 74, v: 'v₄', t: '13/13' },
          ].map((nd) => (
            <g key={nd.v}>
              <circle cx={nd.x} cy={nd.y} r="15" fill={nd.v === 'v₂' ? '#F8FAFC' : '#FEF5EC'} stroke={nd.v === 'v₂' ? '#94A3B8' : '#D35400'} strokeWidth="1.6" />
              <text x={nd.x} y={nd.y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">{nd.v}</text>
              <text x={nd.x} y={nd.y + 26} textAnchor="middle" fontSize="8.5" fill="#5D6D7E" fontFamily="monospace">ve/vl:{nd.t}</text>
            </g>
          ))}
        </svg>
      );

    /* 图 8-1: 折半查找判定树 */
    case 'ch8-binary-bst':
      return (
        <svg viewBox="0 0 480 148" className="w-full h-auto" role="img" aria-label="折半查找平衡判定树示意图">
          <text x="240" y="18" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">
            折半查找判定树（圆=成功内结点，方框=失败外部结点，必为平衡树）
          </text>
          <line x1="240" y1="42" x2="132" y2="78" stroke="#2E86C1" strokeWidth="1.6" />
          <line x1="240" y1="42" x2="348" y2="78" stroke="#2E86C1" strokeWidth="1.6" />
          <line x1="132" y1="78" x2="78" y2="112" stroke="#2E86C1" strokeWidth="1.4" />
          <line x1="132" y1="78" x2="186" y2="112" stroke="#2E86C1" strokeWidth="1.4" />
          <line x1="348" y1="78" x2="294" y2="112" stroke="#2E86C1" strokeWidth="1.4" />
          <line x1="348" y1="78" x2="402" y2="112" stroke="#2E86C1" strokeWidth="1.4" />

          {[
            [240, 42, '56'],
            [132, 78, '19'],
            [348, 78, '80'],
            [78, 112, '13'],
            [186, 112, '37'],
            [294, 112, '64'],
            [402, 112, '88'],
          ].map(([x, y, val]) => (
            <g key={String(val)}>
              <circle cx={Number(x)} cy={Number(y)} r="13" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.5" />
              <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">{val}</text>
            </g>
          ))}
          {/* Failure external squares */}
          {[56, 100, 164, 208, 272, 316, 380, 424].map((x, i) => (
            <rect key={i} x={x - 6} y="132" width="12" height="10" rx="2" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.2" />
          ))}
        </svg>
      );

    /* 图 8-2: AVL 四种旋转速查 */
    case 'ch8-avl-rotations':
      return (
        <svg viewBox="0 0 480 156" className="w-full h-auto" role="img" aria-label="AVL 四种旋转速查示意图">
          {[
            { x: 8, title: 'LL 右单旋', sub: 'B上位 · B_R挂A左', color: '#1B4F72', pts: [[56, 48, 'A'], [36, 78, 'B'], [22, 108, 'C']] },
            { x: 126, title: 'RR 左单旋', sub: 'B上位 · B_L挂A右', color: '#2E86C1', pts: [[164, 48, 'A'], [184, 78, 'B'], [198, 108, 'C']] },
            { x: 244, title: 'LR 先左后右', sub: 'C上位 · 左B右A', color: '#D35400', pts: [[302, 48, 'A'], [274, 78, 'B'], [298, 108, 'C']] },
            { x: 362, title: 'RL 先右后左', sub: 'C上位 · 左A右B', color: '#059669', pts: [[400, 48, 'A'], [428, 78, 'B'], [404, 108, 'C']] },
          ].map((box) => (
            <g key={box.title}>
              <rect x={box.x} y="8" width="110" height="140" rx="9" fill="#FFFFFF" stroke="#DCE6F1" strokeWidth="1.2" />
              <text x={box.x + 55} y="27" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={box.color}>{box.title}</text>
              <line x1={Number(box.pts[0][0])} y1={Number(box.pts[0][1])} x2={Number(box.pts[1][0])} y2={Number(box.pts[1][1])} stroke={box.color} strokeWidth="1.8" />
              <line x1={Number(box.pts[1][0])} y1={Number(box.pts[1][1])} x2={Number(box.pts[2][0])} y2={Number(box.pts[2][1])} stroke={box.color} strokeWidth="1.8" />
              {box.pts.map(([cx, cy, lbl]) => (
                <g key={String(lbl)}>
                  <circle cx={Number(cx)} cy={Number(cy)} r="10.5" fill="#F8FAFC" stroke={box.color} strokeWidth="1.6" />
                  <text x={Number(cx)} y={Number(cy) + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={box.color} fontFamily="monospace">{lbl}</text>
                </g>
              ))}
              <text x={box.x + 55} y="136" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">{box.sub}</text>
            </g>
          ))}
        </svg>
      );

    /* 图 8-3: B-树 vs B+树 */
    case 'ch8-btree-vs-bplus':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="B-树与B+树结构对比图">
          <rect x="8" y="10" width="218" height="124" rx="10" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="117" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">B-树（各层均存记录）</text>
          <rect x="82" y="40" width="70" height="22" rx="4" fill="#EEF5FB" stroke="#1B4F72" />
          <text x="117" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">20 | 50</text>
          <line x1="94" y1="62" x2="54" y2="86" stroke="#94A3B8" strokeWidth="1.3" />
          <line x1="117" y1="62" x2="117" y2="86" stroke="#94A3B8" strokeWidth="1.3" />
          <line x1="140" y1="62" x2="180" y2="86" stroke="#94A3B8" strokeWidth="1.3" />
          {['10', '35', '70'].map((v, i) => (
            <g key={v}>
              <rect x={34 + i * 63} y="86" width="40" height="20" rx="4" fill="#F8FAFC" stroke="#2E86C1" />
              <text x={54 + i * 63} y="100" textAnchor="middle" fontSize="9.5" fill="#1B4F72" fontFamily="monospace">{v}</text>
            </g>
          ))}
          <text x="117" y="124" textAnchor="middle" fontSize="9" fill="#5D6D7E">关键字不重复 · 失败叶全在最底层</text>

          <rect x="244" y="10" width="228" height="124" rx="10" fill="#FFFFFF" stroke="#F5D6B8" />
          <text x="358" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">B+ 树（内点纯路标 · 叶子串链表）</text>
          <rect x="320" y="40" width="76" height="22" rx="4" fill="#FEF5EC" stroke="#D35400" />
          <text x="358" y="55" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412" fontFamily="monospace">20 | 50</text>
          <line x1="336" y1="62" x2="290" y2="86" stroke="#D35400" strokeWidth="1.3" />
          <line x1="358" y1="62" x2="358" y2="86" stroke="#D35400" strokeWidth="1.3" />
          <line x1="380" y1="62" x2="426" y2="86" stroke="#D35400" strokeWidth="1.3" />
          {['10,20', '35,50', '70,85'].map((v, i) => (
            <g key={v}>
              <rect x={262 + i * 68} y="86" width="54" height="20" rx="4" fill="#ECFDF5" stroke="#059669" />
              <text x={289 + i * 68} y="100" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065F46" fontFamily="monospace">{v}</text>
              {i < 2 && <line x1={316 + i * 68} y1="96" x2={330 + i * 68} y2="96" stroke="#059669" strokeWidth="1.8" />}
            </g>
          ))}
          <text x="358" y="124" textAnchor="middle" fontSize="9" fill="#059669" fontWeight="600">叶子有序链表极度适合范围查询！</text>
        </svg>
      );

    /* 图 8-4: 散列冲突解决对比 */
    case 'ch8-hash-collision':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="线性探测与链地址法散列冲突对比图">
          <rect x="8" y="10" width="224" height="124" rx="10" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="120" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">线性探测（易产生聚集堆积）</text>
          {['14', '21', '28', '空', '11'].map((v, i) => (
            <g key={i}>
              <rect x={22 + i * 40} y="48" width="38" height="28" fill={v === '空' ? '#F8FAFC' : '#FEF5EC'} stroke={v === '空' ? '#CBD5E1' : '#D35400'} />
              <text x={41 + i * 40} y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill={v === '空' ? '#94A3B8' : '#9A3412'} fontFamily="monospace">{v}</text>
              <text x={41 + i * 40} y="89" textAnchor="middle" fontSize="8.5" fill="#64748B" fontFamily="monospace">[{i}]</text>
            </g>
          ))}
          <text x="120" y="110" textAnchor="middle" fontSize="9" fill="#D35400">同义词 14,21,28 顺次占槽 [0][1][2]</text>
          <text x="120" y="124" textAnchor="middle" fontSize="9" fill="#5D6D7E">ASL 不成功分母 = 模数 p（非 m）</text>

          <rect x="248" y="10" width="224" height="124" rx="10" fill="#FFFFFF" stroke="#A7F3D0" />
          <text x="360" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#059669">链地址法（无堆积 · 删除方便）</text>
          {[
            { slot: '0', list: ['14', '21', '28'] },
            { slot: '1', list: [] },
            { slot: '4', list: ['11'] },
          ].map((row, ri) => (
            <g key={row.slot}>
              <rect x="262" y={40 + ri * 26} width="26" height="20" rx="3" fill="#EEF5FB" stroke="#1B4F72" />
              <text x="275" y={54 + ri * 26} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B4F72" fontFamily="monospace">{row.slot}</text>
              {row.list.length === 0 ? (
                <text x="304" y={54 + ri * 26} fontSize="9" fill="#94A3B8" fontFamily="monospace">→ NULL (0次比较)</text>
              ) : (
                row.list.map((v, vi) => (
                  <g key={v}>
                    <line x1={288 + vi * 46} y1={50 + ri * 26} x2={302 + vi * 46} y2={50 + ri * 26} stroke="#059669" strokeWidth="1.3" />
                    <rect x={302 + vi * 46} y={40 + ri * 26} width="32" height="20" rx="3" fill="#ECFDF5" stroke="#059669" />
                    <text x={318 + vi * 46} y={54 + ri * 26} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46" fontFamily="monospace">{v}</text>
                  </g>
                ))
              )}
            </g>
          ))}
          <text x="360" y="126" textAnchor="middle" fontSize="9" fill="#065F46">非同义词绝不互相干扰！</text>
        </svg>
      );

    /* 图 9-1: 九大排序稳定性图谱 */
    case 'ch9-sort-classify':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="九大内部排序稳定性与分类图谱">
          <rect x="8" y="10" width="224" height="124" rx="10" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.3" />
          <text x="120" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">稳定排序（5 种 · 相对次序不变）</text>
          {['直接插入排序 O(n²)', '折半插入排序 O(n²)', '起泡排序 O(n²)', '二路归并 O(n log n) · 外部推广', '链式基数排序 O(d(n+r))'].map((s, i) => (
            <text key={s} x="24" y={52 + i * 16} fontSize="9.8" fill="#065F46">✓ {s}</text>
          ))}

          <rect x="248" y="10" width="224" height="124" rx="10" fill="#FEF5EC" stroke="#F5D6B8" strokeWidth="1.3" />
          <text x="360" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D35400">不稳定排序（口诀：快些选堆）</text>
          {[
            '快 · 快速排序 O(n log n) ~ O(n²)',
            '些 · 希尔排序（跳跃分组插排）',
            '选 · 简单选择排序 O(n²)',
            '堆 · 堆排序 O(n log n) 空间O(1)',
          ].map((s, i) => (
            <text key={s} x="264" y={54 + i * 18} fontSize="9.8" fontWeight="600" fill="#9A3412">✕ {s}</text>
          ))}
          <text x="360" y="126" textAnchor="middle" fontSize="9" fill="#7C2D12">共性：均存在长距离跨元素交换</text>
        </svg>
      );

    /* 图 9-2: 快排双指针填坑与堆筛选 */
    case 'ch9-heap-quick':
      return (
        <svg viewBox="0 0 480 146" className="w-full h-auto" role="img" aria-label="快排填坑与小顶堆筛选示意图">
          <rect x="8" y="10" width="224" height="126" rx="10" fill="#FFFFFF" stroke="#C5D6E8" />
          <text x="120" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">快排双指针填坑（pivot=49）</text>
          {['[坑]', '38', '65', '97', '27'].map((v, i) => (
            <g key={i}>
              <rect
                x={20 + i * 40}
                y="46"
                width="36"
                height="26"
                rx="4"
                fill={i === 0 ? '#FEF5EC' : i === 4 ? '#ECFDF5' : '#EEF5FB'}
                stroke={i === 0 ? '#D35400' : i === 4 ? '#059669' : '#2E86C1'}
                strokeDasharray={i === 0 ? '3 2' : undefined}
              />
              <text x={38 + i * 40} y="63" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={i === 0 ? '#D35400' : '#1B4F72'} fontFamily="monospace">{v}</text>
            </g>
          ))}
          <path d="M 198 76 Q 118 104 40 76" fill="none" stroke="#059669" strokeWidth="1.8" />
          <text x="120" y="105" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#059669">high 找到 27 &lt; 49 填入左坑！</text>
          <text x="120" y="124" textAnchor="middle" fontSize="9" fill="#5D6D7E">左右交替直至 low == high 归位 pivot</text>

          <rect x="248" y="10" width="224" height="126" rx="10" fill="#FFFFFF" stroke="#F5D6B8" />
          <text x="360" y="28" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">堆筛选：从 ⌊n/2⌋ 倒推至根 1</text>
          <line x1="360" y1="52" x2="316" y2="90" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="360" y1="52" x2="404" y2="90" stroke="#D35400" strokeWidth="1.8" />
          <circle cx="360" cy="52" r="13" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.6" />
          <text x="360" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400" fontFamily="monospace">50</text>
          <circle cx="316" cy="90" r="13" fill="#EEF5FB" stroke="#2E86C1" strokeWidth="1.4" />
          <text x="316" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">30</text>
          <circle cx="404" cy="90" r="13" fill="#ECFDF5" stroke="#059669" strokeWidth="1.8" />
          <text x="404" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46" fontFamily="monospace">15</text>
          <text x="360" y="124" textAnchor="middle" fontSize="9" fill="#7C2D12">小顶堆：50 与更小孩子 15 交换下沉</text>
        </svg>
      );

    /* 图 10-1: 外存 k 路归并 I/O 架构 */
    case 'ch10-external-merge':
      return (
        <svg viewBox="0 0 480 144" className="w-full h-auto" role="img" aria-label="外存k路归并I/O缓冲区架构图">
          <text x="240" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">
            外存 k 路归并（减少磁盘 I/O）：Passes = ⌈log_k R⌉
          </text>
          {/* Disk Runs */}
          {['段 1', '段 2', '段 k'].map((r, i) => (
            <g key={r}>
              <rect x="18" y={34 + i * 34} width="66" height="24" rx="5" fill="#F8FAFC" stroke="#94A3B8" />
              <text x="51" y={50 + i * 34} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">{r}</text>
              <line x1="84" y1={46 + i * 34} x2="122" y2={46 + i * 34} stroke="#2E86C1" strokeWidth="1.5" />
              <rect x="122" y={34 + i * 34} width="66" height="24" rx="5" fill="#EEF5FB" stroke="#2E86C1" />
              <text x="155" y={50 + i * 34} textAnchor="middle" fontSize="9" fontWeight="600" fill="#1B4F72">输入缓冲{i + 1}</text>
              <line x1="188" y1={46 + i * 34} x2="232" y2="80" stroke="#D35400" strokeWidth="1.4" />
            </g>
          ))}
          {/* Loser tree / min heap */}
          <rect x="232" y="54" width="90" height="52" rx="9" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.6" />
          <text x="277" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400">内存最小堆</text>
          <text x="277" y="92" textAnchor="middle" fontSize="9" fill="#9A3412">败者树选极小</text>
          <line x1="322" y1="80" x2="354" y2="80" stroke="#059669" strokeWidth="1.8" />
          {/* Output buffer -> Disk */}
          <rect x="354" y="62" width="110" height="36" rx="7" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x="409" y="78" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46">输出缓冲块</text>
          <text x="409" y="92" textAnchor="middle" fontSize="8.5" fill="#059669">满块顺序写回磁盘</text>
        </svg>
      );

    /* 图 10-2: 主索引 + 次索引倒排表求交集 */
    case 'ch10-inverted-index':
      return (
        <svg viewBox="0 0 480 146" className="w-full h-auto" role="img" aria-label="主索引B+树与次索引倒排表求交集架构图">
          <text x="240" y="19" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">
            多条件检索建模：学院倒排表 ∩ 成绩 B+ 树区间扫描 → 学号回表
          </text>
          <rect x="14" y="34" width="150" height="44" rx="8" fill="#EEF5FB" stroke="#1B4F72" />
          <text x="89" y="52" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B4F72">次索引①：学院倒排表</text>
          <text x="89" y="68" textAnchor="middle" fontSize="9" fill="#475569" fontFamily="monospace">计算机 → [01, 04, 09]</text>

          <rect x="14" y="88" width="150" height="44" rx="8" fill="#FEF5EC" stroke="#D35400" />
          <text x="89" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D35400">次索引②：成绩 B+ 树</text>
          <text x="89" y="122" textAnchor="middle" fontSize="9" fill="#7C2D12" fontFamily="monospace">[90,100] → [04, 07, 09]</text>

          <line x1="164" y1="56" x2="212" y2="82" stroke="#1B4F72" strokeWidth="1.5" />
          <line x1="164" y1="110" x2="212" y2="82" stroke="#D35400" strokeWidth="1.5" />

          <rect x="212" y="60" width="96" height="44" rx="8" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x="260" y="78" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46">主键求交集 ∩</text>
          <text x="260" y="94" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669" fontFamily="monospace">[04, 09]</text>

          <line x1="308" y1="82" x2="344" y2="82" stroke="#059669" strokeWidth="1.8" />

          <rect x="344" y="52" width="122" height="60" rx="8" fill="#FFFFFF" stroke="#2E86C1" strokeWidth="1.5" />
          <text x="405" y="73" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">主索引：学号 B+树</text>
          <text x="405" y="90" textAnchor="middle" fontSize="9" fill="#5D6D7E">3~4 次磁盘 I/O</text>
          <text x="405" y="104" textAnchor="middle" fontSize="9" fill="#059669">精准定位完整记录</text>
        </svg>
      );

    default:
      return null;
  }
};
