import React from 'react';
import { DiagramId } from '../../types';

export const renderDiagramPart1 = (id: DiagramId): React.ReactNode | null => {
  switch (id) {
    /* 图 1-1: 逻辑结构 vs 物理存储 */
    case 'ch1-struct':
      return (
        <svg viewBox="0 0 480 170" className="w-full h-auto" role="img" aria-label="逻辑结构与物理存储对照图">
          {/* Left box: 逻辑结构 */}
          <rect x="8" y="8" width="224" height="154" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.3" />
          <text x="120" y="27" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">四大逻辑结构（抽象关系）</text>
          {/* Linear */}
          <text x="24" y="48" fontSize="9.5" fontWeight="600" fill="#5D6D7E">线性 1:1</text>
          {[76, 108, 140, 172].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="45" r="9" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.2" />
              <text x={x} y="48" textAnchor="middle" fontSize="9" fill="#1B4F72" fontFamily="monospace">a{i + 1}</text>
              {i < 3 && <line x1={x + 9} y1="45" x2={x + 23} y2="45" stroke="#2E86C1" strokeWidth="1.2" />}
            </g>
          ))}
          {/* Tree */}
          <text x="24" y="92" fontSize="9.5" fontWeight="600" fill="#5D6D7E">树形 1:N</text>
          <line x1="115" y1="74" x2="90" y2="100" stroke="#2E86C1" strokeWidth="1.2" />
          <line x1="115" y1="74" x2="140" y2="100" stroke="#2E86C1" strokeWidth="1.2" />
          <circle cx="115" cy="74" r="8.5" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.3" />
          <circle cx="90" cy="100" r="7.5" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.2" />
          <circle cx="140" cy="100" r="7.5" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.2" />
          <text x="172" y="92" fontSize="9.5" fontWeight="600" fill="#5D6D7E">集合 / 图 N:M</text>
          {/* Graph */}
          <line x1="88" y1="130" x2="128" y2="122" stroke="#D35400" strokeWidth="1.2" />
          <line x1="88" y1="130" x2="122" y2="148" stroke="#D35400" strokeWidth="1.2" />
          <line x1="128" y1="122" x2="122" y2="148" stroke="#D35400" strokeWidth="1.2" />
          <line x1="128" y1="122" x2="165" y2="138" stroke="#D35400" strokeWidth="1.2" />
          {[
            [88, 130],
            [128, 122],
            [122, 148],
            [165, 138],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="6.5" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.2" />
          ))}
          <text x="24" y="138" fontSize="9.5" fontWeight="600" fill="#5D6D7E">图状 N:M</text>

          {/* Right box: 物理存储 */}
          <rect x="248" y="8" width="224" height="154" rx="10" fill="#FFFFFF" stroke="#F5D6B8" strokeWidth="1.3" />
          <text x="360" y="27" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D35400">核心物理存储（内存映像）</text>

          <text x="262" y="50" fontSize="9.5" fontWeight="700" fill="#1B4F72">顺序存储（连续地址 · 密度100%）</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={262 + i * 48} y="58" width="48" height="24" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.2" />
              <text x={286 + i * 48} y="74" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72" fontFamily="monospace">a{i + 1}</text>
            </g>
          ))}

          <text x="262" y="106" fontSize="9.5" fontWeight="700" fill="#D35400">链式存储（离散地址 · 指针衔接）</text>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={262 + i * 68} y="114" width="48" height="24" rx="4" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.2" />
              <line x1={294 + i * 68} y1="114" x2={294 + i * 68} y2="138" stroke="#F5D6B8" strokeWidth="1" />
              <text x={278 + i * 68} y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412" fontFamily="monospace">a{i + 1}</text>
              {i < 2 && <line x1={310 + i * 68} y1="126" x2={328 + i * 68} y2="126" stroke="#D35400" strokeWidth="1.4" />}
            </g>
          ))}
          <text x="360" y="153" textAnchor="middle" fontSize="9" fill="#5D6D7E">另有：索引存储（关键字+地址）与散列存储</text>
        </svg>
      );

    /* 图 1-2: 渐进复杂度阶梯与 O / Ω / Θ 夹逼 */
    case 'ch1-growth':
      return (
        <svg viewBox="0 0 480 165" className="w-full h-auto" role="img" aria-label="时间复杂度增长率曲线图">
          {/* Axes */}
          <line x1="42" y1="142" x2="232" y2="142" stroke="#1B4F72" strokeWidth="1.4" />
          <line x1="42" y1="142" x2="42" y2="18" stroke="#1B4F72" strokeWidth="1.4" />
          <text x="228" y="156" fontSize="10" fill="#1B4F72" fontFamily="monospace">n</text>
          <text x="28" y="24" fontSize="10" fill="#1B4F72" fontFamily="monospace">T(n)</text>

          {/* Curves */}
          <path d="M 42 135 L 220 135" fill="none" stroke="#94A3B8" strokeWidth="1.5" />
          <text x="224" y="138" fontSize="9" fill="#64748B" fontFamily="monospace">O(1)</text>

          <path d="M 42 134 Q 100 120 220 116" fill="none" stroke="#059669" strokeWidth="1.8" />
          <text x="224" y="119" fontSize="9" fill="#059669" fontFamily="monospace">log n</text>

          <path d="M 42 134 L 220 84" fill="none" stroke="#2E86C1" strokeWidth="1.8" />
          <text x="224" y="87" fontSize="9" fill="#2E86C1" fontFamily="monospace">n</text>

          <path d="M 42 134 Q 130 100 212 46" fill="none" stroke="#1B4F72" strokeWidth="1.8" />
          <text x="215" y="49" fontSize="9" fill="#1B4F72" fontFamily="monospace">n log n</text>

          <path d="M 42 134 Q 115 105 162 24" fill="none" stroke="#D35400" strokeWidth="2" />
          <text x="166" y="29" fontSize="9" fill="#D35400" fontFamily="monospace">n²</text>

          <path d="M 42 134 Q 88 120 112 22" fill="none" stroke="#DC2626" strokeWidth="2.2" />
          <text x="115" y="25" fontSize="9" fontWeight="700" fill="#DC2626" fontFamily="monospace">2ⁿ</text>

          {/* Right: Θ sandwich illustration */}
          <rect x="268" y="12" width="204" height="142" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="370" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">紧确界 Θ(g(n)) 夹逼示意</text>
          <line x1="286" y1="136" x2="454" y2="136" stroke="#64748B" strokeWidth="1.2" />
          <line x1="286" y1="136" x2="286" y2="40" stroke="#64748B" strokeWidth="1.2" />
          <line x1="340" y1="136" x2="340" y2="44" stroke="#D35400" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="340" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D35400" fontFamily="monospace">n₀</text>
          <path d="M 288 124 Q 350 96 448 52" fill="none" stroke="#2E86C1" strokeWidth="1.6" strokeDasharray="4 2" />
          <text x="415" y="50" fontSize="9" fill="#2E86C1" fontFamily="monospace">c₂g(n) 上界O</text>
          <path d="M 288 128 Q 350 112 448 76" fill="none" stroke="#1B4F72" strokeWidth="2.2" />
          <text x="424" y="74" fontSize="9" fontWeight="700" fill="#1B4F72" fontFamily="monospace">f(n)</text>
          <path d="M 288 132 Q 350 124 448 102" fill="none" stroke="#059669" strokeWidth="1.6" strokeDasharray="4 2" />
          <text x="412" y="114" fontSize="9" fill="#059669" fontFamily="monospace">c₁g(n) 下界Ω</text>
        </svg>
      );

    /* 图 2-1: 顺序表搬移 vs 链表存储 */
    case 'ch2-seq-vs-link':
      return (
        <svg viewBox="0 0 480 155" className="w-full h-auto" role="img" aria-label="顺序表插删搬移与链表对比图">
          <rect x="8" y="8" width="464" height="64" rx="9" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="20" y="25" fontSize="10.5" fontWeight="700" fill="#1B4F72">顺序表在 pos=3 插入 x：后面元素需从表尾倒序右移，平均移动 n/2 次</text>
          {[
            { idx: 0, val: 'a₁' },
            { idx: 1, val: 'a₂' },
            { idx: 2, val: 'x', hi: true },
            { idx: 3, val: 'a₃→', shift: true },
            { idx: 4, val: 'a₄→', shift: true },
            { idx: 5, val: 'a₅→', shift: true },
          ].map((c) => (
            <g key={c.idx}>
              <rect
                x={20 + c.idx * 72}
                y="34"
                width="64"
                height="26"
                rx="4"
                fill={c.hi ? '#FEF5EC' : c.shift ? '#EEF5FB' : '#F8FAFC'}
                stroke={c.hi ? '#D35400' : '#2E86C1'}
                strokeWidth={c.hi ? 1.8 : 1.1}
              />
              <text
                x={52 + c.idx * 72}
                y="51"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={c.hi ? '#D35400' : '#1B4F72'}
                fontFamily="monospace"
              >
                {c.val}
              </text>
            </g>
          ))}

          <rect x="8" y="82" width="464" height="64" rx="9" fill="#FFFFFF" stroke="#F5D6B8" strokeWidth="1.2" />
          <text x="20" y="99" fontSize="10.5" fontWeight="700" fill="#D35400">单链表空间开销对比：当 n(E + P) &lt; D·E 时单链表更省内存（仅改 2 条指针）</text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={22 + i * 108} y="109" width="76" height="26" rx="5" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.2" />
              <line x1={74 + i * 108} y1="109" x2={74 + i * 108} y2="135" stroke="#F5D6B8" strokeWidth="1.1" />
              <text x={48 + i * 108} y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412" fontFamily="monospace">
                E 字节
              </text>
              <text x={86 + i * 108} y="126" textAnchor="middle" fontSize="9" fill="#D35400" fontFamily="monospace">P</text>
              {i < 3 && <line x1={98 + i * 108} y1="122" x2={128 + i * 108} y2="122" stroke="#D35400" strokeWidth="1.5" />}
            </g>
          ))}
        </svg>
      );

    /* 图 2-2: 双向链表对称指针恒等式 */
    case 'ch2-dlist':
      return (
        <svg viewBox="0 0 480 135" className="w-full h-auto" role="img" aria-label="双向链表对称指针恒等式图">
          <defs>
            <marker id="dl-b" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#1B4F72" />
            </marker>
            <marker id="dl-o" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#D35400" />
            </marker>
          </defs>
          <text x="240" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">
            双向链表黄金恒等式：p == p-&gt;lLink-&gt;rLink == p-&gt;rLink-&gt;lLink
          </text>
          {[
            { x: 24, name: '前驱', label: 'p->lLink', hi: false },
            { x: 186, name: '当前 p', label: 'p', hi: true },
            { x: 348, name: '后继', label: 'p->rLink', hi: false },
          ].map((nd) => (
            <g key={nd.name}>
              <rect
                x={nd.x}
                y="46"
                width="108"
                height="44"
                rx="7"
                fill={nd.hi ? '#EEF5FB' : '#FFFFFF'}
                stroke={nd.hi ? '#1B4F72' : '#94A3B8'}
                strokeWidth={nd.hi ? 2 : 1.3}
              />
              <line x1={nd.x + 28} y1="46" x2={nd.x + 28} y2="90" stroke="#CBD5E1" strokeWidth="1" />
              <line x1={nd.x + 80} y1="46" x2={nd.x + 80} y2="90" stroke="#CBD5E1" strokeWidth="1" />
              <text x={nd.x + 14} y="72" textAnchor="middle" fontSize="9" fill="#D35400" fontFamily="monospace">l</text>
              <text x={nd.x + 54} y="72" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">{nd.name}</text>
              <text x={nd.x + 94} y="72" textAnchor="middle" fontSize="9" fill="#1B4F72" fontFamily="monospace">r</text>
              <text x={nd.x + 54} y="108" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#5D6D7E">{nd.label}</text>
            </g>
          ))}
          {/* rLink arrows (top) */}
          <path d="M 132 58 Q 159 42 184 58" fill="none" stroke="#1B4F72" strokeWidth="1.8" markerEnd="url(#dl-b)" />
          <path d="M 294 58 Q 321 42 346 58" fill="none" stroke="#1B4F72" strokeWidth="1.8" markerEnd="url(#dl-b)" />
          {/* lLink arrows (bottom) */}
          <path d="M 186 78 Q 159 94 134 78" fill="none" stroke="#D35400" strokeWidth="1.8" markerEnd="url(#dl-o)" />
          <path d="M 348 78 Q 321 94 296 78" fill="none" stroke="#D35400" strokeWidth="1.8" markerEnd="url(#dl-o)" />
          <text x="240" y="127" textAnchor="middle" fontSize="9.5" fill="#5D6D7E">
            蓝线 = rLink（向右） · 橙线 = lLink（向左），删除 p 只需修改前后两条对称指针
          </text>
        </svg>
      );

    /* 图 3-1: 两栈共享空间 */
    case 'ch3-shared-stack':
      return (
        <svg viewBox="0 0 480 130" className="w-full h-auto" role="img" aria-label="两栈共享存储空间示意图">
          <text x="240" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">
            两栈共享数组 S[0..M-1] · 栈满判据：top₁ + 1 == top₂
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const isS1 = i <= 2;
            const isS2 = i >= 5;
            return (
              <g key={i}>
                <rect
                  x={28 + i * 53}
                  y="44"
                  width="53"
                  height="34"
                  fill={isS1 ? '#EEF5FB' : isS2 ? '#FEF5EC' : '#FFFFFF'}
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />
                <text
                  x={54 + i * 53}
                  y="65"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={isS1 ? '#1B4F72' : isS2 ? '#D35400' : '#CBD5E1'}
                  fontFamily="monospace"
                >
                  {isS1 ? `a${i + 1}` : isS2 ? `b${8 - i}` : '空'}
                </text>
                <text x={54 + i * 53} y="92" textAnchor="middle" fontSize="9.5" fill="#64748B" fontFamily="monospace">
                  [{i}]
                </text>
              </g>
            );
          })}
          <text x="160" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">top₁=2 → 栈1右长</text>
          <text x="320" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D35400">← 栈2左长 top₂=5</text>
          <text x="240" y="116" textAnchor="middle" fontSize="10" fill="#059669" fontWeight="600">
            当前剩余空闲槽位 = top₂ - top₁ - 1 = 5 - 2 - 1 = 2 格
          </text>
        </svg>
      );

    /* 图 3-2: 循环队列牺牲一格判满 */
    case 'ch3-circ-queue':
      return (
        <svg viewBox="0 0 480 155" className="w-full h-auto" role="img" aria-label="循环队列判满与元素个数示意图">
          {/* Circle queue on left */}
          <circle cx="115" cy="78" r="52" fill="none" stroke="#CBD5E1" strokeWidth="1.8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const ang = (-90 + i * 45) * (Math.PI / 180);
            const cx = 115 + 52 * Math.cos(ang);
            const cy = 78 + 52 * Math.sin(ang);
            const filled = i >= 5 || i < 2; // front=5, rear=2 -> 5 elements!
            return (
              <g key={i}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="12"
                  fill={filled ? '#EEF5FB' : i === 2 ? '#FEF5EC' : '#FFFFFF'}
                  stroke={i === 5 ? '#1B4F72' : i === 2 ? '#D35400' : '#94A3B8'}
                  strokeWidth={i === 5 || i === 2 ? 2.2 : 1.2}
                />
                <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={filled ? '#1B4F72' : '#94A3B8'} fontFamily="monospace">
                  {i}
                </text>
              </g>
            );
          })}
          <text x="115" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">M = 8</text>
          <text x="115" y="90" textAnchor="middle" fontSize="9" fill="#D35400">F=5, R=2</text>

          {/* Right: Formula breakdown */}
          <rect x="202" y="14" width="268" height="128" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="218" y="36" fontSize="11" fontWeight="700" fill="#1B4F72">为什么必须“牺牲一个存储单元”？</text>
          <text x="218" y="57" fontSize="10" fill="#334155">• 若存满 M 个，front == rear 与队空条件完全冲突</text>
          <text x="218" y="76" fontSize="10" fill="#D35400" fontWeight="600">• 牺牲 1 格后：队满 (rear + 1) % M == front</text>
          <text x="218" y="95" fontSize="10" fill="#1B4F72" fontWeight="600">• 元素个数：(rear - front + M) % M</text>
          <text x="218" y="114" fontSize="10" fill="#059669" fontFamily="monospace">特例验算：(2 - 5 + 8) % 8 = 5 个（槽 5,6,7,0,1）</text>
          <text x="218" y="132" fontSize="9.5" fill="#5D6D7E">蓝圈 = 队头 front · 橙圈 = 待插位 rear</text>
        </svg>
      );

    /* 图 4-1: 串的块链存储 vs 空串/空格串 */
    case 'ch4-string-block':
      return (
        <svg viewBox="0 0 480 140" className="w-full h-auto" role="img" aria-label="串的块链存储与空串对比图">
          <text x="240" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">
            块链存储（每结点存 4 字符）大幅提升存储密度
          </text>
          {[
            { x: 24, chars: ['D', 'A', 'T', 'A'] },
            { x: 176, chars: ['_', 'S', 'T', 'R'] },
            { x: 328, chars: ['U', 'C', '#', '#'] },
          ].map((blk, bi) => (
            <g key={bi}>
              <rect x={blk.x} y="34" width="122" height="32" rx="6" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.3" />
              {blk.chars.map((c, ci) => (
                <g key={ci}>
                  <line x1={blk.x + (ci + 1) * 24} y1="34" x2={blk.x + (ci + 1) * 24} y2="66" stroke="#C5D6E8" strokeWidth="1" />
                  <text
                    x={blk.x + ci * 24 + 12}
                    y="54"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={c === '#' ? '#94A3B8' : '#1B4F72'}
                    fontFamily="monospace"
                  >
                    {c}
                  </text>
                </g>
              ))}
              <text x={blk.x + 109} y="54" textAnchor="middle" fontSize="9" fill="#D35400" fontFamily="monospace">
                {bi === 2 ? '^' : 'ptr'}
              </text>
              {bi < 2 && <line x1={blk.x + 122} y1="50" x2={blk.x + 150} y2="50" stroke="#D35400" strokeWidth="1.6" />}
            </g>
          ))}

          <rect x="24" y="84" width="206" height="44" rx="8" fill="#F8FAFC" stroke="#C5D6E8" strokeWidth="1.1" />
          <text x="127" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">空串 &quot;&quot; （长度 = 0）</text>
          <text x="127" y="119" textAnchor="middle" fontSize="9.5" fill="#5D6D7E">不含任何字符，是任意串的子串</text>

          <rect x="250" y="84" width="206" height="44" rx="8" fill="#FEF5EC" stroke="#F5D6B8" strokeWidth="1.1" />
          <text x="353" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">空格串 &quot;   &quot; （长度 = 3 &gt; 0）</text>
          <text x="353" y="119" textAnchor="middle" fontSize="9.5" fill="#7C2D12">由空格字符构成，绝不等价于空串！</text>
        </svg>
      );

    /* 图 4-2: KMP 真前后缀对齐原理图 */
    case 'ch4-kmp-prefix':
      return (
        <svg viewBox="0 0 480 150" className="w-full h-auto" role="img" aria-label="KMP 真前后缀对齐原理图">
          <text x="240" y="19" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1B4F72">
            KMP 核心思想：用前串最长相等真前后缀直接右滑，主串指针 i 永不回溯
          </text>
          {/* Main string */}
          <text x="18" y="54" fontSize="10" fontWeight="700" fill="#5D6D7E">主串 T</text>
          <rect x="64" y="36" width="110" height="26" rx="4" fill="#F8FAFC" stroke="#CBD5E1" />
          <rect x="174" y="36" width="120" height="26" rx="4" fill="#ECFDF5" stroke="#059669" strokeWidth="1.5" />
          <text x="234" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">已匹配真后缀 (长 k)</text>
          <rect x="294" y="36" width="38" height="26" rx="4" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.6" />
          <text x="313" y="53" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">T[i]</text>
          <rect x="332" y="36" width="130" height="26" rx="4" fill="#F8FAFC" stroke="#CBD5E1" />

          {/* Pattern before shift */}
          <text x="18" y="88" fontSize="10" fontWeight="700" fill="#1B4F72">失配前</text>
          <rect x="64" y="70" width="120" height="24" rx="4" fill="#EEF5FB" stroke="#2E86C1" strokeWidth="1.4" />
          <text x="124" y="86" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">真前缀 (长 k)</text>
          <rect x="184" y="70" width="110" height="24" rx="4" fill="#ECFDF5" stroke="#059669" />
          <text x="239" y="86" textAnchor="middle" fontSize="10" fill="#065F46">真后缀 (长 k)</text>
          <rect x="294" y="70" width="38" height="24" rx="4" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.5" />
          <text x="313" y="86" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626">P[j]</text>

          {/* Pattern after shift */}
          <text x="18" y="128" fontSize="10" fontWeight="700" fill="#D35400">右滑后</text>
          <rect x="174" y="110" width="120" height="24" rx="4" fill="#EEF5FB" stroke="#2E86C1" strokeWidth="1.6" />
          <text x="234" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B4F72">原真前缀直接对齐!</text>
          <rect x="294" y="110" width="56" height="24" rx="4" fill="#FEF5EC" stroke="#D35400" strokeWidth="1.6" />
          <text x="322" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#D35400">P[next[j]]</text>

          {/* Vertical lock line at i */}
          <line x1="313" y1="28" x2="313" y2="142" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="408" y="126" fontSize="10" fontWeight="700" fill="#D35400">右滑 j - next[j] 格</text>
        </svg>
      );

    /* 图 5-1: 下三角与三对角矩阵一维压缩 */
    case 'ch5-matrix-compress':
      return (
        <svg viewBox="0 0 480 155" className="w-full h-auto" role="img" aria-label="对称矩阵与三对角矩阵一维压缩图">
          {/* Left: Lower triangular 4x4 */}
          <rect x="10" y="10" width="220" height="135" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="120" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">对称 / 下三角矩阵（存下三角）</text>
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const lower = r >= c;
              const k = (r * (r + 1)) / 2 + c;
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={44 + c * 38}
                    y={38 + r * 22}
                    width="34"
                    height="19"
                    rx="3"
                    fill={lower ? '#EEF5FB' : '#F8FAFC'}
                    stroke={lower ? '#2E86C1' : '#E2E8F0'}
                  />
                  <text
                    x={61 + c * 38}
                    y={51 + r * 22}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={lower ? '700' : '400'}
                    fill={lower ? '#1B4F72' : '#CBD5E1'}
                    fontFamily="monospace"
                  >
                    {lower ? `B[${k}]` : '对称'}
                  </text>
                </g>
              );
            })
          )}
          <text x="120" y="138" textAnchor="middle" fontSize="9.5" fill="#5D6D7E" fontFamily="monospace">0-idx: k = i(i+1)/2 + j</text>

          {/* Right: Tridiagonal 4x4 */}
          <rect x="248" y="10" width="222" height="135" rx="10" fill="#FFFFFF" stroke="#F5D6B8" strokeWidth="1.2" />
          <text x="359" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">三对角矩阵（|i-j| ≤ 1，共 3n-2 元）</text>
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const band = Math.abs(r - c) <= 1;
              const k = 2 * r + c;
              return (
                <g key={`${r}-${c}`}>
                  <rect
                    x={283 + c * 38}
                    y={38 + r * 22}
                    width="34"
                    height="19"
                    rx="3"
                    fill={band ? '#FEF5EC' : '#F8FAFC'}
                    stroke={band ? '#D35400' : '#E2E8F0'}
                  />
                  <text
                    x={300 + c * 38}
                    y={51 + r * 22}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={band ? '700' : '400'}
                    fill={band ? '#9A3412' : '#CBD5E1'}
                    fontFamily="monospace"
                  >
                    {band ? `B[${k}]` : '0'}
                  </text>
                </g>
              );
            })
          )}
          <text x="359" y="138" textAnchor="middle" fontSize="9.5" fill="#7C2D12" fontFamily="monospace">0-idx: k = 2i + j</text>
        </svg>
      );

    /* 图 5-2: 十字链表五域与广义表树形层次 */
    case 'ch5-crosslist-glist':
      return (
        <svg viewBox="0 0 480 148" className="w-full h-auto" role="img" aria-label="十字链表结点结构与广义表树形层次图">
          {/* Left: Cross-list 5-field node */}
          <rect x="10" y="10" width="224" height="128" rx="10" fill="#FFFFFF" stroke="#C5D6E8" strokeWidth="1.2" />
          <text x="122" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1B4F72">稀疏矩阵十字链表 5 域结点</text>
          {['row', 'col', 'val', 'down', 'right'].map((f, i) => (
            <g key={f}>
              <rect
                x={22 + i * 40}
                y="48"
                width="40"
                height="28"
                fill={i < 3 ? '#EEF5FB' : '#FEF5EC'}
                stroke={i < 3 ? '#1B4F72' : '#D35400'}
                strokeWidth="1.2"
              />
              <text x={42 + i * 40} y="66" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={i < 3 ? '#1B4F72' : '#D35400'} fontFamily="monospace">
                {f}
              </text>
            </g>
          ))}
          <text x="122" y="99" textAnchor="middle" fontSize="9.5" fill="#475569">down 指向同列下一非零元</text>
          <text x="122" y="116" textAnchor="middle" fontSize="9.5" fill="#475569">right 指向同行下一非零元（循环链表）</text>

          {/* Right: Generalized list LS = ((a,b,c), (d,e,f)) */}
          <rect x="246" y="10" width="224" height="128" rx="10" fill="#FFFFFF" stroke="#F5D6B8" strokeWidth="1.2" />
          <text x="358" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#D35400">广义表 LS=((a,b,c),(d,e,f))</text>
          <line x1="358" y1="48" x2="306" y2="78" stroke="#2E86C1" strokeWidth="1.4" />
          <line x1="358" y1="48" x2="410" y2="78" stroke="#2E86C1" strokeWidth="1.4" />
          <circle cx="358" cy="48" r="12" fill="#EEF5FB" stroke="#1B4F72" strokeWidth="1.5" />
          <text x="358" y="52" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B4F72">LS</text>
          <rect x="268" y="76" width="76" height="22" rx="5" fill="#FEF5EC" stroke="#D35400" />
          <text x="306" y="91" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9A3412" fontFamily="monospace">(a,b,c)</text>
          <rect x="372" y="76" width="76" height="22" rx="5" fill="#FEF5EC" stroke="#D35400" />
          <text x="410" y="91" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9A3412" fontFamily="monospace">(d,e,f)</text>
          <text x="358" y="122" textAnchor="middle" fontSize="9.5" fill="#5D6D7E">长度 = 2 · 深度 = 2 · Tail 必带外层括号</text>
        </svg>
      );

    default:
      return null;
  }
};
