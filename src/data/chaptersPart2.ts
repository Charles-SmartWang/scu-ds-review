import { ChapterData } from '../types';

export const CHAPTERS_PART_2: ChapterData[] = [
  {
    id: 6,
    code: '第六章',
    title: '树和二叉树',
    tier: 1,
    tierLabel: '第一梯队 · 究极必考核心',
    examProfile: {
      questionTypes: '单选（4–5 题）+ 应用题必考（1–2 道）+ 编程题头号出处',
      focusAreas: '五大性质与完全二叉树编号、前/中/后/层序与唯一还原、线索二叉树前驱后继、森林转换、哈夫曼树与 $WPL$',
      scoreHint: '全卷含金量最高的得分王牌，**性质推导、哈夫曼手算与递归/层序模板**务必零失误',
    },
    intro:
      '树与二叉树是期末试卷的**“兵家必争之地”**。本课程统一约定：树的层次、深度、高度以及完全二叉树的按层编号，全部默认**从 $1$ 开始计数**。',
    sections: [
      {
        id: 'ch6-properties',
        title: '6.1 树的基本术语与二叉树五大黄金性质',
        summary:
          '**深度像“潜水”**（从水面根结点往下数），**高度像“爬楼”**（从最底叶子往上数）；牢记二叉树五大黄金性质，绝大多数结构计算题都能一秒列方程解出。',
        keyPoints: [
          '**深度 vs 高度直觉区分**：层次与深度**从根往下数**（根为 $1$）；高度**从最底叶子往上数**（叶子高度为 $1$，根的高度等于整棵树的高度）。',
          '**性质 1 & 2（满载上限）**：第 $i$ 层至多 $2^{i-1}$ 个结点；深度为 $k$ 的二叉树至多共有 **$2^k - 1$ 个结点**（满二叉树）。',
          '**性质 3（必考恒等式）**：任意二叉树中 **叶子数 $n_0 = n_2 + 1$**。推导极简：总边数 $= n - 1 = n_1 + 2n_2$，联立 $n = n_0+n_1+n_2$ 一消元即得！',
          '**性质 4（完全二叉树深度）**：$n$ 个结点的完全二叉树深度为 **$\\lfloor \\log_2 n \\rfloor + 1$**；深度为 $k$ 的完全二叉树最少有 **$2^{k-1}$ 个结点**。',
          '**性质 5（数组下标神技）**：完全二叉树按层 $1\\sim n$ 编号存进数组（[[ch9-algorithms|9.2 堆排序建堆]]正基于此！），任意结点 $i$ 的**双亲为 $\\lfloor i/2 \\rfloor$，左子 $2i$，右子 $2i+1$**。',
          '**度为 $m$ 的树通用推广**：$n_0 = 1 + n_2 + 2n_3 + \\dots + (m-1)n_m$；$n$ 个结点能构成的不同二叉树形态数也是**卡特兰数**（详见[[ch3-stack|3.1 卡特兰数]]）。',
        ],
        diagramId: 'ch6-tree-props',
        diagramCaption: '图 6-1 · 完全二叉树按层编号规律与深度/高度对照示意',
        formulas: [
          { label: '叶子与度 2 结点关系', formula: 'n_0 = n_2 + 1', note: '任意二叉树恒成立' },
          {
            label: '完全二叉树深度与最少结点',
            formula: 'k = \\lfloor \\log_2 n \\rfloor + 1, \\qquad n_{\\min}(k) = 2^{k-1}',
            note: '深度 5 至少 16 结点',
          },
          {
            label: '度为 m 的树求叶子数',
            formula: 'n_0 = 1 + \\sum_{i=2}^{m} (i - 1)\\,n_i',
            note: '由总点数减总边数一步推出',
          },
          {
            label: 'n 结点二叉树形态数',
            formula: 'b_n = \\frac{1}{n+1}\\binom{2n}{n}',
            note: 'Catalan 数，n 结点森林同样为 bₙ',
          },
        ],
      },
      {
        id: 'ch6-traversal-thread',
        title: '6.2 二叉树遍历、唯一还原与线索二叉树',
        summary:
          '含 $n$ 个结点的二叉链表白白空着 **$n+1$ 个空指针**——**线索二叉树**就是把这些空指针废物利用，顺手牵住遍历序列里的前驱和后继！',
        keyPoints: [
          '**四种遍历（时间均为 $O(n)$）**：前序 VLR、中序 LVR（[[ch8-linear-bst|8.1 BST 中序严格递增]]）、后序 LRV 与层次遍历（借助[[ch3-queue|3.2 队列]]）。高频结论：前、中、后三种遍历中**所有叶子结点的先后顺序完全相同**！',
          '**唯一还原口诀**：**前序（或后序）定根，中序劈开左右子树**；仅已知“前序 + 后序”无法区分单孩子在左还是在右，不能唯一确定一般二叉树。',
          '**线索标志位**：`tag == 0` 代表**真孩子指针**，`tag == 1` 代表指向前驱/后继的**线索**。',
          '**中序线索找后继**：`rtag == 1` 则 `rChild` 直接是后继；`rtag == 0`（有右子树）则是**右子树最左下角结点**！',
          '**中序线索找前驱**：`ltag == 1` 则 `lChild` 直接是前驱；`ltag == 0`（有左子树）则是**左子树最右下角结点**！',
        ],
        diagramId: 'ch6-thread-tree',
        diagramCaption: '图 6-2 · 中序线索二叉树（实线孩子 tag=0 vs 虚线线索 tag=1）',
        linkedLabId: 'tree',
        linkedLabLabel: '观看二叉树四种遍历动画演示',
        linkedTemplateIds: ['tpl-tree-build-basic', 'tpl-tree-checkbst', 'tpl-tree-levelorder', 'tpl-tree-complete', 'tpl-tree-isomorphic'],
      },
      {
        id: 'ch6-forest-huffman',
        title: '6.3 树/森林与二叉树转换及哈夫曼树（WPL）',
        summary:
          '**左孩子右兄弟表示法**实现森林与二叉树一一对应；**哈夫曼树**靠贪心合并给高频字符发短码、低频字符发长码，让带权路径长度 **$WPL$ 最小**。',
        keyPoints: [
          '**森林 → 二叉树三步画法**：① **加线**（兄弟相连，各树根也相连）；② **去线**（每个父亲只保留牵大儿子的连线）；③ **顺时针旋转 $45^\\circ$**（左指针指长子、右指针指右兄弟）。',
          '**哈夫曼树核心特征**：每次挑权值**最小的两棵树**合并，最终无度为 $1$ 结点，$n$ 个叶子必对应 **$2n - 1$ 个总结点**；左 $0$ 右 $1$ 得到无歧义的**最优前缀码**。',
          '**$WPL$ 验算神技**：$WPL = \\sum w_i l_i$ 恒等于**所有非叶结点（合并产生的内部结点）权值之和**！考试直接加内部结点权值最快最准。',
          '**95+ 拔高（$m$ 叉哈夫曼树）**：若 $(n-1) \\bmod (m-1) \\neq 0$，必须先补权值为 **$0$ 的虚拟叶子**凑到整除，再从最小的一批开始每次合并 $m$ 棵。',
        ],
        diagramId: 'ch6-forest-convert',
        diagramCaption: '图 6-3 · 森林转二叉树三步法（加线 → 去线 → 顺时针旋转 45°）',
        formulas: [
          {
            label: '哈夫曼树带权路径长度与总结点数',
            formula: 'WPL = \\sum_{i=1}^{n} w_i l_i = \\sum_{\\text{非叶结点 } u} w(u), \\qquad N_{\\text{total}} = 2n - 1',
            note: '非叶权值和法最快验算',
          },
        ],
        table: {
          caption: '树、森林与对应二叉树的遍历对应关系',
          headers: ['树的遍历', '森林的遍历', '对应二叉树的遍历'],
          rows: [
            ['先根遍历', '先序遍历', '先序遍历'],
            ['后根遍历', '中序遍历', '中序遍历'],
          ],
        },
        examples: [
          {
            title: '哈夫曼树构造与 WPL 验算',
            problem: '给定权值 $\\{2, 4, 5, 7, 10\\}$，求哈夫曼树的 $WPL$ 及总结点数。',
            steps: [
              '第 1 次合并：$2+4 = 6$（剩 $\\{5,6,7,10\\}$）；第 2 次合并：$5+6 = 11$（剩 $\\{7,10,11\\}$）；',
              '第 3 次合并：$7+10 = 17$（剩 $\\{11,17\\}$）；第 4 次合并：$11+17 = 28$。',
              '直接把四次合并产出的非叶结点权值相加：$6 + 11 + 17 + 28 = 62$。',
            ],
            conclusion: '$WPL = $ **$62$**，总结点数 $= 2\\times 5 - 1 =$ **$9$**。',
          },
        ],
        linkedLabId: 'tree',
        linkedLabLabel: '进入哈夫曼建树与编码动态演示',
      },
    ],
    chapterPitfalls: [
      '判断合法 BST（`checkBST`，结合[[ch8-linear-bst|8.1 BST 性质]]）绝不能只比当前结点和左右孩子，必须向下递归传递**合法上下界 $(low, high)$**！',
      '判断完全二叉树（`isCompleteTree`）：层次遍历将 `NULL` 一并入队，一旦**第一次弹出 `NULL`**，之后绝不能再出现非空结点。',
    ],
    recommendedLabs: [{ id: 'tree', label: '二叉树遍历与哈夫曼建树动画' }],
    recommendedTemplates: ['tpl-tree-build-basic', 'tpl-tree-checkbst', 'tpl-tree-levelorder', 'tpl-tree-complete', 'tpl-tree-isomorphic'],
  },
  {
    id: 7,
    code: '第七章',
    title: '图',
    tier: 1,
    tierLabel: '第一梯队 · 应用题头号大户',
    examProfile: {
      questionTypes: '单选（2–3 题）+ 应用题必考 1–2 道（8–16 分）',
      focusAreas: '邻接矩阵/邻接表、DFS/BFS 序列、Prim/Kruskal 最小生成树、Dijkstra/Floyd 最短路径、拓扑排序（栈 vs 队列）、AOE 关键路径',
      scoreHint: '四大图论算法务必列表工整、逐轮更新不跳步；关键路径必须算 **$ee$ 和 $el$ 判等**，绝不能只看顶点 $ve=vl$',
    },
    intro:
      '图 $G=(V, E)$ 用来刻画城市路网、任务依赖这类**多对多**关系。期末大题几乎铁定从遍历、最小生成树、最短路径、拓扑排序和关键路径里挑出 1–2 道重头计算题。',
    sections: [
      {
        id: 'ch7-storage-traverse',
        title: '7.1 图的存储与遍历（DFS / BFS）',
        summary:
          '**邻接矩阵**像里程方阵表（$O(n^2)$ 适合稠密图），**邻接表**像好友通讯录（$O(n+e)$ 适合稀疏图）；有邻接表时遍历**严格按链表顺序**，没给则默认按编号升序。',
        keyPoints: [
          '**握手定理（高频小题）**：无向图所有顶点**度之和 $= 2e$**；有向图**入度之和 $=$ 出度之和 $= e$**。$n$ 顶点强连通有向图最少只需 **$n$ 条边**（大有向环）。',
          '**邻接矩阵口诀“行出列入”**：有向图第 $i$ 行非零元数 $=$ **出度**，第 $i$ 列非零元数 $=$ **入度**。',
          '**邻接表结构**：顶点表 `[data | firstarc]` 挂边表 `[adjvex | weight | nextarc]`，空间 $O(n+e)$；BFS 队列框架与[[ch6-traversal-thread|6.2 二叉树层次遍历]]一脉相承。',
          '**非连通图防遗漏**：外层必须循环检查全部顶点 `!visited[i]`，触发了几次新遍历，无向图就有**几个连通分量**。',
        ],
        diagramId: 'ch7-graph-storage',
        diagramCaption: '图 7-1 · 有向图的邻接矩阵（行出列入）与邻接表存储结构对照',
        linkedLabId: 'graphMst',
        linkedLabLabel: '观看 DFS / BFS 遍历与 Prim / Kruskal 动画',
        linkedTemplateIds: ['tpl-graph-traverse', 'tpl-graph-components'],
      },
      {
        id: 'ch7-mst-sp',
        title: '7.2 最小生成树（Prim / Kruskal）与最短路径（Dijkstra / Floyd）',
        summary:
          '**最小生成树（MST）**追求连通全图的总造价最低；**最短路径**关心点到点里程最短（Dijkstra 管单源无负权，Floyd 管任意两点）。',
        keyPoints: [
          '**Prim（加点法 / 滚雪球，$O(n^2)$）**：每轮挑连接已选集 $U$ 与未选集 $V-U$ 的最便宜边把新点拉入伙，只与点数相关，适合**稠密图**。',
          '**Kruskal（加边法，$O(e\\log_2 e)$）**：所有边按权升序排队，用**并查集判环**，不成环就收下，凑齐 **$n-1$ 条边**收工，适合**稀疏图**。',
          '**Dijkstra（单源最短路，$O(n^2)$）**：每轮锁定未确定集中 `dist` 最小的顶点并松弛邻居。注意：**绝不能含负权边**！',
          '**Floyd（多源最短路，$O(n^3)$）**：依次拿每个 $v_k$ 当中转站更新矩阵。手算提速秘诀：**第 $k$ 轮的第 $k$ 行、第 $k$ 列及主对角线绝不变化，直接照抄**！',
        ],
        diagramId: 'ch7-mst-sp',
        diagramCaption: '图 7-2 · Prim 加点切分策略 vs Kruskal 边权排序并查集判环示意',
        formulas: [
          {
            label: 'Floyd 动态规划状态转移方程',
            formula: 'D^{(k)}[i][j] = \\min\\!\\Big(D^{(k-1)}[i][j],\\; D^{(k-1)}[i][k] + D^{(k-1)}[k][j]\\Big)',
            note: '依次枚举中转顶点 k = 0, 1, …, n-1',
          },
        ],
        table: {
          caption: '图论四大经典算法对比总览',
          headers: ['问题类别', '算法名称', '核心思想与依赖结构', '时间复杂度'],
          rows: [
            ['最小生成树', 'Prim（加点法）', '维护 $U$ 与 $V-U$ 间最小候选边', '$O(n^2)$（稠密图）'],
            ['最小生成树', 'Kruskal（加边法）', '边权排序 + 并查集判环', '$O(e\\log_2 e)$（稀疏图）'],
            ['单源最短路', 'Dijkstra', '贪心选最小 dist 顶点并松弛（无负权）', '$O(n^2)$'],
            ['多源最短路', 'Floyd', '依次以 $v_k$ 作中转点更新矩阵 $D^{(k)}$', '$O(n^3)$'],
          ],
        },
        linkedLabId: 'graphSp',
        linkedLabLabel: '进入 Dijkstra / 拓扑 / AOE 动画沙盘',
        linkedTemplateIds: ['tpl-graph-prim', 'tpl-graph-kruskal', 'tpl-graph-dijkstra', 'tpl-graph-floyd'],
      },
      {
        id: 'ch7-aov-aoe',
        title: '7.3 AOV 网拓扑排序与 AOE 网关键路径',
        summary:
          '**AOV 网**用顶点表示活动（仅无环 DAG 可拓扑排序）；**AOE 网**用带权边表示活动，源点到汇点的**最长路径**决定了整个工程的最短总工期。',
        keyPoints: [
          '**拓扑排序**：反复输出**入度为 $0$** 的顶点并让后继入度减 $1$；输出数 $< n$ 说明藏着有向环。注意区分用**栈（LIFO）**与用**队列（FIFO）**保存入度 $0$ 顶点时的输出顺序差异！',
          '**AOE 关键路径四步表格法**：① 正向按拓扑序求事件最早时间 $ve(j)$（取 **$\\max$**）；② 逆向按逆拓扑序求事件最迟时间 $vl(i)$（取 **$\\min$**）；③ 算每条活动 $ee(k)=ve(i)$ 与 $el(k)=vl(j)-w(i,j)$；④ 筛出 **$ee(k)=el(k)$** 的关键活动连成关键路径。',
          '**工期调度结论**：加快非关键活动**无法**缩短总工期；若存在**多条并行关键路径**，必须**同时缩短全部关键路径**才能提前竣工。',
        ],
        diagramId: 'ch7-aoe-net',
        diagramCaption: '图 7-3 · AOE 网事件 ve/vl 与关键活动（ee=el）路径示意图',
        formulas: [
          {
            label: 'AOE 事件最早与最迟时间',
            formula: 've(j) = \\max_{\\langle i, j \\rangle}\\!\\{ve(i) + w(i, j)\\}, \\qquad vl(i) = \\min_{\\langle i, j \\rangle}\\!\\{vl(j) - w(i, j)\\}',
          },
          {
            label: 'AOE 活动最早/最迟与关键判定',
            formula: 'ee(k) = ve(i), \\qquad el(k) = vl(j) - w(i, j), \\qquad \\text{关键活动} \\iff ee(k) = el(k)',
          },
        ],
        linkedLabId: 'graphSp',
        linkedLabLabel: '在动画沙盘对比拓扑栈/队列并验算 AOE 四步表',
        linkedTemplateIds: ['tpl-graph-toposort'],
      },
    ],
    chapterPitfalls: [
      '**关键路径头号失分坑**：两个关键事件（$ve=vl$）之间的直连边**未必**是关键活动，必须老实计算每条边的 **$ee$ 和 $el$ 判等**！',
      '采用**头插法**建邻接表会逆转边输入顺序，导致 DFS/BFS 序列改变，做题先看清题目是否给了邻接表。',
    ],
    recommendedLabs: [
      { id: 'graphMst', label: 'DFS/BFS 遍历与 Prim/Kruskal 动画' },
      { id: 'graphSp', label: 'Dijkstra / 拓扑 / AOE 动画' },
    ],
    recommendedTemplates: [
      'tpl-graph-traverse',
      'tpl-graph-components',
      'tpl-graph-prim',
      'tpl-graph-kruskal',
      'tpl-graph-dijkstra',
      'tpl-graph-floyd',
      'tpl-graph-toposort',
    ],
  },
  {
    id: 8,
    code: '第八章',
    title: '查找',
    tier: 1,
    tierLabel: '第一梯队 · 树表与散列必考',
    examProfile: {
      questionTypes: '单选（3–4 题）+ 应用题必考 1–2 道（AVL / B 树 / 散列 ASL）',
      focusAreas: '折半判定树、BST 删除与退化、AVL 四种旋转（右减左口径）、B-树分裂与最值、散列表线性探测 vs 链地址法 ASL',
      scoreHint: '散列 **$ASL_{\\text{succ}}$ 分母是元素数 $n$**，**$ASL_{\\text{unsucc}}$ 分母是散列模数 $p$**（绝不是表长 $m$！）',
    },
    intro:
      '查找以**平均查找长度 $ASL = \\sum_{i=1}^{n} P_i C_i$** 为核心尺子，涵盖线性查找、动态树表（BST / AVL / B 树）与 $O(1)$ 直达的散列表三大体系。',
    sections: [
      {
        id: 'ch8-linear-bst',
        title: '8.1 折半查找与二叉排序树（BST）',
        summary:
          '**折半查找**要求有序且顺序存储，每次拦腰砍半；**BST** 把“左小右大”做进动态树结构，但有序输入会退化成一根长单链！',
        keyPoints: [
          '**顺序 vs 折半**：等概率顺序查找 $ASL = \\frac{n+1}{2}$；折半查找无论成败最多比较 **$\\lfloor \\log_2 n \\rfloor + 1$ 次**，其判定树必为[[ch8-avl-btree|8.2 平衡二叉树]]。',
          '**分块查找**（块间有序、块内无序）：顺序查块 $ASL = \\frac{1}{2}\\left(\\frac{n}{s} + s\\right) + 1$；折半查块 $ASL = \\log_2\\left(\\frac{n}{s} + 1\\right) + \\frac{s}{2}$。',
          '**BST 特征与退化**：BST 的[[ch6-traversal-thread|6.2 中序遍历]]必然**严格递增**；若按有序序列插入会退化成单支链，最坏 $ASL = \\frac{n+1}{2}$（如 $\\{1,2,3,4,5\\}$ 最坏 $ASL = 3$）。',
          '**BST 删除三种情况**：① 叶子直接删；② 单分支子承父业；③ **度为 $2$** 用**中序前驱（左最大）或中序后继（右最小）**的值覆盖它，再顺手删掉替身结点！',
        ],
        diagramId: 'ch8-binary-bst',
        diagramCaption: '图 8-1 · 折半查找平衡判定树（成功内结点与失败外部方框）',
        formulas: [
          {
            label: '平均查找长度（ASL）通用定义',
            formula: 'ASL = \\sum_{i=1}^{n} P_i C_i',
            note: '等概率顺序查找与单支 BST 均为 (n+1)/2',
          },
          {
            label: '分块查找 ASL（表长 n，块长 s）',
            formula: 'ASL_{\\text{顺序查块}} = \\frac{1}{2}\\!\\left(\\frac{n}{s} + s\\right) + 1, \\qquad ASL_{\\text{折半查块}} = \\log_2\\!\\left(\\frac{n}{s} + 1\\right) + \\frac{s}{2}',
          },
        ],
        pitfalls: [
          '经典判断题：把 BST 中**度为 $2$ 的结点删除后再立刻重新插入**，新树与原树结构**一定不同**（新插只能落在新叶子），但中序遍历依然完全相同！',
        ],
        linkedLabId: 'bstBinary',
        linkedLabLabel: '折半查找区间收缩与 BST 删除动画',
        linkedTemplateIds: ['tpl-search-binary', 'tpl-search-bst'],
      },
      {
        id: 'ch8-avl-btree',
        title: '8.2 AVL 平衡旋转与 B-树 / B+ 树',
        summary:
          '**AVL 树**把任意结点左右高度差锁死在 $1$ 以内，根治 BST 退化；**B-树 / B+ 树**则面向磁盘外存，用“矮胖多路树”大幅削减磁盘 I/O（外存容量计算见[[ch10-index|10.2 文件索引]]）。',
        keyPoints: [
          '**本课程 AVL 平衡因子口径**：$BF = h(\\text{右子树}) - h(\\text{左子树})$（要求 $BF \\in \\{-1, 0, 1\\}$）。',
          '**AVL 四种旋转口诀**：插入后向上揪出**最近失衡祖先 $A$**——**LL 右单旋**（$B_R$ 挂 $A$ 左）；**RR 左单旋**（$B_L$ 挂 $A$ 右）；**LR / RL 先下层掰直再上层提拉**，最终孙辈 $C$ 上位，$C_L, C_R$ 按大小无缝挂给退位的 $B$ 和 $A$！',
          '**$m$ 阶 B-树铁律**：每结点最多 **$m-1$** 个键；除根外每内部结点至少 **$\\lceil m/2 \\rceil - 1$** 个键（至少 $\\lceil m/2 \\rceil$ 棵子树）；所有失败叶子同层。',
          '**B-树分裂与合并**：插入撑爆（达 $m$ 键）以**第 $\\lceil m/2 \\rceil$ 个中间键上移分裂**；删除下溢先向富余兄弟借位，借不到就拉父键与兄弟三方合并。',
          '**为什么数据库偏爱 B+ 树**？所有记录全沉在最底层叶子，上层纯存索引路标（扇出更高、树更矮），且**叶子串成有序链表**，极度擅长范围查询（见[[ch10-index|10.2 多条件检索建模]]）！',
        ],
        diagramId: 'ch8-avl-rotations',
        diagramCaption: '图 8-2 · AVL 四种失衡旋转（LL / RR / LR / RL）口诀速查图',
        secondaryDiagramId: 'ch8-btree-vs-bplus',
        secondaryDiagramCaption: '图 8-3 · B-树与 B+ 树结构对比（叶子有序链表与范围查询优势）',
        formulas: [
          {
            label: 'm 阶 B-树非根结点关键字数上下界',
            formula: '\\lceil m/2 \\rceil - 1 \\;\\le\\; k \\;\\le\\; m - 1',
            note: '分裂点取第 ⌈m/2⌉ 个关键字上移父结点',
          },
        ],
        linkedLabId: 'avl',
        linkedLabLabel: 'AVL 平滑位移旋转交互演示',
      },
      {
        id: 'ch8-hash',
        title: '8.3 散列表与 ASL 计算（线性探测 vs 链地址法）',
        summary:
          '散列表拿 $H(k)$ 直接算出门牌号，理想 **$O(1)$ 直达**；装填因子 $\\alpha = \\frac{n}{m}$ 决定冲突密度。',
        keyPoints: [
          '**线性探测再散列**：冲突时顺次找空房 $(H(k)+i) \\bmod m$，易引发**“聚集/堆积”**；删除绝不能直接清空，必须打**墓碑标记**防断链！',
          '**线性探测 $ASL_{\\text{succ}}$**：累加每个已存元素的探测次数，除以**元素个数 $n$**。',
          '**线性探测 $ASL_{\\text{unsucc}}$（头号丢分点）**：从每个可能初始地址 $0 \\sim p-1$ 出发，一路探查到**首个空槽（判空算 $1$ 次！）**，求和后除以**散列模数 $p$**！',
          '**链地址法（拉链法）**：同义词挂在同一槽链表。$ASL_{\\text{succ}}$ 每链第 $i$ 结点算 $i$ 次除以 $n$；$ASL_{\\text{unsucc}}$ 按关键字比较次数口径为空链 $0$ 次、非空链等于链长，求和除以模数 $p$。',
        ],
        diagramId: 'ch8-hash-collision',
        diagramCaption: '图 8-4 · 线性探测聚集现象 vs 链地址法同义词拉链对比',
        formulas: [
          { label: '装填因子与线性探测公式', formula: '\\alpha = \\frac{n}{m}, \\qquad H_i(k) = (H(k) + i) \\bmod m' },
          {
            label: '真题 8.7 线性探测 vs 链地址法结果（mod 7, m=11）',
            formula: 'ASL_{\\text{线性}}:\\; \\frac{11}{7} \\approx 1.57 \\;(\\text{成功}),\\; \\frac{34}{7} \\approx 4.86 \\;(\\text{不成功}) \\\\ ASL_{\\text{拉链}}:\\; \\frac{10}{7} \\approx 1.43 \\;(\\text{成功}),\\; \\frac{7}{7} = 1.00 \\;(\\text{不成功})',
          },
        ],
        linkedLabId: 'hash',
        linkedLabLabel: '进入散列表探测动画与 ASL 验算器',
      },
    ],
    chapterPitfalls: [
      '算 $ASL_{\\text{unsucc}}$ 切记盯死分母：**分母一定是散列模数 $p$**（如 $\\bmod 7$ 时分母为 $7$），绝不能错写成表长 $m=11$！',
      '5 阶 B-树求最少关键字数先看高度是否含失败层：含失败层高 $3$ 最少 **$5$ 键**，不含失败层高 $3$ 最少 **$17$ 键**！',
    ],
    recommendedLabs: [
      { id: 'bstBinary', label: '折半查找与 BST 删除动画' },
      { id: 'avl', label: 'AVL 旋转平滑动画' },
      { id: 'hash', label: '散列表探测动画与 ASL 验算' },
    ],
    recommendedTemplates: ['tpl-search-binary', 'tpl-search-bst'],
  },
  {
    id: 9,
    code: '第九章',
    title: '排序',
    tier: 1,
    tierLabel: '第一梯队 · 200% 必考总表与手算',
    examProfile: {
      questionTypes: '单选（3–4 题：对比表/稳定性/猜排序）+ 应用题必考 1 道',
      focusAreas: '九大内部排序时空与稳定性总表、“快些选堆”口诀、快排填坑法、建小顶堆筛选、希尔/二路归并/LSD 基数排序',
      scoreHint: '基于两两比较的排序最坏下界必为 **$\\Omega(n\\log n)$**；逆序元素反例 **$(2,3,5,1)$** 必背',
    },
    intro:
      '排序本质是**比较**与**移动**。数学已证明基于比较的排序最坏时间下界为 **$\\Omega(n\\log n)$**；**稳定性**指相等关键字排完后相对前后次序保持不变。',
    sections: [
      {
        id: 'ch9-summary-table',
        title: '9.1 九大内部排序全面对比总表与秒记口诀',
        summary:
          '背透总表 + **“快些选堆”稳定性口诀** + **看趟猜排序特征**，排序选择题基本全白送。',
        keyPoints: [
          '**稳定性秒记口诀**：**“快些选堆”**（快速、希尔、简单选择、堆排序）因跨距大跳交换全部**不稳定**；其余五种全都**稳定**！',
          '**两个特立独行的角色**：能直接推广到磁盘海量数据外排的是**归并排序**（详见[[ch10-external-sort|10.1 多路外部归并]]）；压根不比较大小、按位分桶的是**基数排序**。',
          '**看几趟结果猜排序特征**：① 前 $k+1$ 个局部有序但非全局最小 $\\Rightarrow$ **直接插入**；② 前 $k$ 个全局最小 $\\Rightarrow$ **简单选择**；③ 后 $k$ 个全局最大 $\\Rightarrow$ **起泡排序**；④ 至少 $k$ 个枢轴落最终名次 $\\Rightarrow$ **快速排序**；⑤ 每段长 $2^k$ 局部有序 $\\Rightarrow$ **二路归并**。',
        ],
        diagramId: 'ch9-sort-classify',
        diagramCaption: '图 9-1 · 九大内部排序稳定性图谱（稳定 5 种 vs 不稳定“快些选堆”）',
        table: {
          caption: '内部排序算法全量对比总表（必背）',
          headers: ['排序算法', '平均时间', '最坏时间', '最好时间', '辅助空间', '稳定性'],
          rows: [
            ['直接插入排序', '$O(n^2)$', '$O(n^2)$', '$O(n)$', '$O(1)$', '稳定'],
            ['折半插入排序', '$O(n^2)$', '$O(n^2)$', '$O(n\\log n)$', '$O(1)$', '稳定'],
            ['希尔排序', '由增量定', '$O(n^2)$', '由增量定', '$O(1)$', '不稳定'],
            ['起泡排序', '$O(n^2)$', '$O(n^2)$', '$O(n)$', '$O(1)$', '稳定'],
            ['快速排序', '$O(n\\log n)$', '$O(n^2)$', '$O(n\\log n)$', '$O(\\log n)\\sim O(n)$', '不稳定'],
            ['简单选择排序', '$O(n^2)$', '$O(n^2)$', '$O(n^2)$', '$O(1)$', '不稳定'],
            ['堆排序', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n\\log n)$', '$O(1)$', '不稳定'],
            ['二路归并排序', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n)$', '稳定'],
            ['链式基数排序', '$O(d(n+r))$', '$O(d(n+r))$', '$O(d(n+r))$', '$O(r)$', '稳定'],
          ],
        },
      },
      {
        id: 'ch9-algorithms',
        title: '9.2 快排、建堆筛选、希尔、归并与基数排序手算',
        summary:
          '掌握五种大题常客的零跳步手算动作与经典反例，手写一趟结果稳稳拿全分。',
        keyPoints: [
          '**快速排序（双指针填坑法）**：挖出 $A[\\text{low}]$ 作 `pivot`；`high` 从右找小填左坑，`low` 从左找大填右坑，相遇即放入 `pivot`——此时 **`pivot` 已稳居最终名次**！',
          '**建堆筛选（自底向上）**：堆本质是按数组存的[[ch6-properties|6.1 完全二叉树]]，直接从最后一个非叶结点 **$\\lfloor n/2 \\rfloor$ 倒序筛选至根 $1$**；升序堆排用**大顶堆**，小顶堆堆顶为全局最小（外排[[ch10-external-sort|10.1 置换选择排序]]正用最小堆！）。',
          '**希尔排序**：先按大步长 $d$ 分组插排，让极值跨步迅速归位，最后 **$d=1$ 整体扫尾**极快。',
          '**二路归并排序**：段长依次 $1\\to 2\\to 4\\to \\dots$，$n$ 个元素共需 **$\\lceil \\log_2 n \\rceil$ 趟**。',
          '**链式基数排序（LSD 低位优先）**：从**个位到最高位**依次做 $d$ 趟“分进 $0\\sim 9$ 桶 → 按桶号顺序串联收集”。',
        ],
        diagramId: 'ch9-heap-quick',
        diagramCaption: '图 9-2 · 快排双指针填坑法与小顶堆下沉筛选示意',
        formulas: [
          {
            label: '比较排序下界与归并趟数',
            formula: 'T_{\\text{cmp}}(n) = \\Omega(n\\log n), \\qquad \\text{二路归并趟数} = \\lceil \\log_2 n \\rceil',
          },
        ],
        examples: [
          {
            title: '判断反例真题：交换逆序对会使“逆序元素个数”增加吗？',
            problem: '称满足 $a_k < \\max\\{a_t \\mid 1\\le t\\le k\\}$ 的元素为逆序元素。交换逆序对 $a_i > a_j\\,(i<j)$，逆序元素个数一定不增加？',
            steps: [
              '极简反例 **$(2, 3, 5, 1)$**：仅末尾的 $1$ 小于前缀最大值，逆序元素仅 **$1$ 个**。',
              '交换逆序对 $3$ 和 $1$ 得 **$(2, 1, 5, 3)$**。',
              '新序列中 $1\\,(<2)$ 和 $3\\,(<5)$ 都是逆序元素，个数反而涨至 **$2$ 个**！',
            ],
            conclusion: '**命题错误！** 交换逆序对必减“逆序对总数”，但可能使“逆序元素个数”增加。',
          },
        ],
        linkedLabId: 'sort',
        linkedLabLabel: '五大排序算法可视化交互演示',
        linkedTemplateIds: ['tpl-quicksort-partition', 'tpl-sort-heapsort', 'tpl-sort-mergesort'],
      },
    ],
    chapterPitfalls: [
      '快速排序在**原始序列已基本有序**时退化为 **$O(n^2)$**，递归栈最坏飙到 $O(n)$。',
      '手算建堆下沉交换后，若新落点下面还有孩子，**必须继续往下筛到底**，直到满足堆性质或落为叶子！',
    ],
    recommendedLabs: [{ id: 'sort', label: '排序家族动画（快排/归并/希尔/建堆/基数）' }],
    recommendedTemplates: ['tpl-quicksort-partition', 'tpl-sort-heapsort', 'tpl-sort-mergesort'],
  },
  {
    id: 10,
    code: '第十章',
    title: '文件、外部排序与索引',
    tier: 3,
    tierLabel: '第三梯队 · 95+ 保险分与探索题素材',
    examProfile: {
      questionTypes: '单选（1–2 题）+ 10 分探索题综合建模素材',
      focusAreas: '磁盘 I/O 与缓冲池 LRU、置换选择排序（$2M$）与 $k$ 路归并趟数、主/次索引、倒排表与 B+ 树容量计算',
      scoreHint: '压轴探索题万能套路：先亮明**选型（主索引 B+ 树/桶散列 + 次索引倒排表/B+ 树）**，再定量算清**磁盘 I/O 次数**',
    },
    intro:
      '当海量数据装不进主存时，硬盘寻道比内存慢上万倍，外存算法设计的唯一核心目标就是：**千方百计减少磁盘块（Block）I/O 次数**。',
    sections: [
      {
        id: 'ch10-external-sort',
        title: '10.1 缓冲池、置换选择排序与多路外部归并',
        summary:
          '外存以**整块读写**为单位，依靠**缓冲池 LRU**、**置换选择排序（$2M$）**与 **$k$ 路归并**将磁盘 I/O 压到极限。',
        keyPoints: [
          '**缓冲池（Buffer Pool）**：在内存缓存常用磁盘块，满时按 **LRU（最近最少使用）** 淘汰；淘汰被改过的**“脏块（Dirty Block）”**前**必须先写回磁盘**，干净块可直接覆盖。',
          '**为何快排不适合 100GB 磁盘文件**？快排依赖大跨度随机跳转访问，会在磁盘上引发灾难性的**海量随机寻道 I/O**。',
          '**置换选择排序（$2M$ 秘密）**：利用大小为 $M$ 的[[ch9-algorithms|9.2 最小堆]]边吐最小值边塞新记录——新数只要大于刚吐出的数就能接在当前段后面，使平均初始归并段长达 **$2M$**，**初始段数直接减半**！',
          '**多路外部归并**：$R$ 个初始段做 $k$ 路归并只需 **$\\lceil \\log_k R \\rceil$ 趟**（如 $64$ 段做 $4$ 路归并仅需 $\\lceil \\log_4 64 \\rceil = 3$ 趟）。',
        ],
        diagramId: 'ch10-external-merge',
        diagramCaption: '图 10-1 · 外存 k 路归并（输入缓冲块 → 最小堆/败者树 → 输出块）架构图',
        formulas: [
          {
            label: '置换选择平均段长与 k 路归并趟数',
            formula: '\\overline{L}_{\\text{run}} \\approx 2M, \\qquad \\text{Passes} = \\lceil \\log_k R \\rceil',
            note: 'M 为最小堆内存容量，R 为初始归并段数',
          },
        ],
        linkedLabId: 'externalIo',
        linkedLabLabel: '缓冲池 LRU 脏块写回与置换选择排序动画',
      },
      {
        id: 'ch10-index',
        title: '10.2 文件索引技术与探索题建模模板',
        summary:
          '动态大规模数据统一靠**[[ch8-avl-btree|8.2 B+ 树]]、磁盘桶散列和倒排表**三大索引利器协同支撑高效点查与范围扫描。',
        keyPoints: [
          '**磁盘桶散列**：每个磁盘块当成一个桶，查记录 **$1$ 次 I/O** 读入整桶在内存中线性找，桶满才链去溢出桶。',
          '**主索引 vs 次索引与倒排表**：主索引建在唯一主键上（学号）；次索引建在可重复属性上（学院、成绩），经典实现是**倒排表**（把“计算机学院”学生整理成名单），多条件查询直接**求交集**！',
          '**自组织线性表**：按访问热度动态前移高频记录——**Count**（频度计数）、**Move-to-Front**（移至表头）、**Transpose**（与前驱互换）。',
        ],
        diagramId: 'ch10-inverted-index',
        diagramCaption: '图 10-2 · 主索引（B+ 树）与次索引（学院倒排表 ∩ 成绩 B+ 树）多条件检索架构',
        examples: [
          {
            title: '探索题示范：500 万条选课记录多条件检索设计',
            problem: '高频支持 ① 按学号精确查；② 查“计算机学院”且“成绩 $90\\sim 100$ 分”学生。如何设计索引？',
            steps: [
              '**主索引（学号）**：建 B+ 树主索引（或桶散列），$3\\sim 4$ 层覆盖千万级记录，仅需 **$3\\sim 4$ 次 I/O**。',
              '**次索引（学院）**：枚举值少、重复度高，建**倒排表**一步取出全部计算机学院主键集合。',
              '**次索引（成绩）**：建 **B+ 树次索引**，沿有序叶子链表横扫 $[90, 100]$ 区间，再与学院集合求交集。',
            ],
            conclusion: '外存 B+ 树高 $3$（内部 $50\\sim 100$ 叉，**根最少 $2$ 叉**；叶 $8\\sim 15$ 条）容量：**$2\\times 50\\times 8 = 800$ 至 $100\\times 100\\times 15 = 150{,}000$ 条**。',
          },
        ],
      },
    ],
    chapterPitfalls: [
      '淘汰缓冲池干净块可直接覆盖，淘汰**“脏块（Dirty Block）”前必须写回磁盘**。',
      'B+ 树最小容量计算坑：**根结点最少 $2$ 棵子树**，非根内部结点最少才是 $\\lceil m/2 \\rceil$ 棵！',
    ],
    recommendedLabs: [{ id: 'externalIo', label: 'LRU 缓冲池与置换选择 2M 动画' }],
    recommendedTemplates: [],
  },
];
