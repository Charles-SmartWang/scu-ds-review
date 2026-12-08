import { ChapterData } from '../types';

export const CHAPTERS_PART_1: ChapterData[] = [
  {
    id: 1,
    code: '第一章',
    title: '绪论与算法分析',
    tier: 3,
    tierLabel: '第三梯队 · 概念与复杂度地基',
    examProfile: {
      questionTypes: '单项选择题（2–4 题）',
      focusAreas: '逻辑结构 vs 物理存储、ADT 特性、渐进记号（$O / \\Omega / \\Theta$）与最好/平均/最坏关系',
      scoreHint: '选择题里的送分地基：分清**“逻辑关系”与“内存摆法”**，警惕小数据量下的反直觉陷阱',
    },
    intro:
      '如果把写程序比作经营一座仓库，**数据结构**研究的是“货物怎么按关系摆放才顺手”，**算法分析**研究的则是“取货、理货到底要花多少时间”。本章大题不多，却是选择题最爱挖坑的概念辨析区。',
    sections: [
      {
        id: 'ch1-structures',
        title: '1.1 数据的逻辑结构、物理结构与 ADT',
        summary:
          '**逻辑结构**是画在草稿纸上的抽象关系 $DataStructure = (D, S)$，与计算机硬件无关；**物理（存储）结构**则是把这些关系真正落进内存格子里的具体方案。',
        keyPoints: [
          '**数据结构三要素**：逻辑结构 + 存储结构 + 运算集合。注意：它只关心元素之间的组织关系与操作，与“存的是学号还是价格”这类**具体业务内容无关**。',
          '**四大逻辑结构**（人脑里的关系图）：集合结构（彼此无序）、**线性结构**（一对一排队：[[ch2-seqlist|2.1 线性表]] / [[ch3-stack|3.1 栈]] / [[ch3-queue|3.2 队列]] / [[ch4-basic|4.1 串]]）、**树形结构**（一对多层级）、**图状结构**（多对多网状）。',
          '**四大物理存储结构**（内存里的安放法）：**顺序存储**像连号座位（无指针，存储密度 $100\\%$，按号直达 $O(1)$）；**链式存储**像寻宝纸条（靠指针找下一站，插删不搬家但只能顺藤摸瓜）；另有**索引存储**与[[ch8-hash|8.3 散列存储]]。',
          '**抽象数据类型（ADT）** = 数据对象 + 数据关系 + 基本操作。它像自动售货机的外部面板——只声明“投币就能出饮料”（**抽象性、封装性、数学模型化**），隐藏底层实现细节，注意它**不包含面向对象的继承性**。',
        ],
        diagramId: 'ch1-struct',
        diagramCaption: '图 1-1 · 四大逻辑结构（抽象关系）与核心物理存储（内存映像）对照示意',
        formulas: [
          {
            label: '存储密度定义',
            formula: '\\text{存储密度} = \\frac{\\text{数据本身占用的存储空间}}{\\text{结点占用的总存储空间}}',
            note: '顺序存储无指针域，存储密度达 100%',
          },
        ],
        table: {
          caption: '逻辑结构与物理存储速查对照',
          headers: ['分类维度', '具体类别', '核心特征与典型代表'],
          rows: [
            ['逻辑结构', '线性结构', '一对一排队关系：顺序表、链表、栈、队列、串'],
            ['逻辑结构', '非线性结构', '集合、树形（一对多）、图状（多对多）、广义表'],
            ['存储结构', '顺序存储', '物理地址连续，支持 $O(1)$ 随机存取，存储密度 $100\\%$'],
            ['存储结构', '链式存储', '地址任意、靠指针衔接，插删不搬家但需额外指针空间'],
          ],
        },
        pitfalls: [
          '高频文字陷阱：“链式结构”描述的是内存怎么存，属于**物理存储结构**，绝不是逻辑结构分类！',
          '逻辑上是非线性的结构，物理上照样可以用顺序数组存：例如用一维数组按层编号存完全二叉树（详见[[ch6-properties|6.1 完全二叉树编号]]），既没有空槽，还能直接乘除 $2$ 找父子结点。',
        ],
      },
      {
        id: 'ch1-complexity',
        title: '1.2 算法五大特性与渐进复杂度分析',
        summary:
          '合格算法须满足**有穷、确定、可行、零或多个输入、至少一个输出**五条底线；**渐进复杂度**则忽略硬件快慢，专门刻画数据规模 $n$ 暴涨时耗时曲线的增长趋势。',
        keyPoints: [
          '**三大渐进记号直观记法**：大 $O$ 是**“天花板”**（渐进上界，$\\approx \\le$）；大 $\\Omega$ 是**“地板”**（渐进下界，$\\approx \\ge$）；大 $\\Theta$ 是**“上下贴身包夹”**（紧确界，$\\approx =$，代表不多不少恰好同阶，如 $3n^2+5n=\\Theta(n^2)$ 但 $\\neq \\Theta(n^3)$）。',
          '**极限比较法**（考场最稳）：算 $L = \\lim_{n \\to \\infty} \\frac{f(n)}{g(n)}$。$L=0 \\Rightarrow$ **上界 $O(g)$**；$L=\\infty \\Rightarrow$ **下界 $\\Omega(g)$**；$L$ 为正的有限常数 $\\Rightarrow$ **同阶紧确界 $\\Theta(g)$**。',
          '**常见增长阶梯**（从极快到灾难级）：$O(1) < O(\\log n) < O(n) < O(n\\log n) < O(n^2) < O(n^3) < O(2^n) < O(n!)$。',
          '**基本操作**必须满足“执行耗时与具体数值无关”；**问题的上界**定义为目前已知**最优算法**的上界。',
        ],
        diagramId: 'ch1-growth',
        diagramCaption: '图 1-2 · 常见时间复杂度增长阶梯与紧确界 Θ(g(n)) 夹逼示意',
        formulas: [
          {
            label: '二分递归式',
            formula: 'T(n) = T\\!\\left(\\frac{n}{2}\\right) + \\Theta(1) \\;\\Longrightarrow\\; T(n) = \\Theta(\\log n)',
            note: '每次规模砍半（折半查找）',
          },
          {
            label: '分治归并式',
            formula: 'T(n) = 2T\\!\\left(\\frac{n}{2}\\right) + \\Theta(n) \\;\\Longrightarrow\\; T(n) = \\Theta(n\\log n)',
            note: '拆两半分别算再线性合并（二路归并）',
          },
          {
            label: '极限增长率判别',
            formula: 'L = \\lim_{n \\to \\infty} \\frac{f(n)}{g(n)}',
            note: 'L=0 为 O，L=∞ 为 Ω，非零常数为 Θ',
          },
          {
            label: '平均与最坏推导',
            formula: 'T_{\\text{avg}}(n) = \\Theta(f(n)) \\;\\Longrightarrow\\; T_{\\text{worst}}(n) = \\Omega(f(n))',
            note: '最坏情况绝不可能比平均情况更快',
          },
        ],
        pitfalls: [
          '**小规模输入反直觉陷阱**：增长率结论只在 $n$ 足够大时成立！当 $n=4$ 时，指数函数 $2^4=16$ 反而小于 $5n=20$、$2n^2=32$ 和 $20\\log_2 n=40$，做题切忌不代值瞎猜。',
          '航空管制、自动驾驶等**实时安全系统**最核心指标永远是**“最坏情况上界”**，而非平均情况。',
          '顺序查找最好情况是首元素命中（$\\Theta(1)$），平均与最坏均为 $\\Theta(n)$，可见**最好情况可渐进优于平均与最坏**。',
        ],
        linkedLabId: 'complexity',
        linkedLabLabel: '时间复杂度增长阶梯与 n=4 反直觉陷阱动画',
      },
    ],
    chapterPitfalls: [
      '算法可以有 **$0$ 个输入**，但必须至少有 **$1$ 个输出**；死循环 `while(1)` 违背有穷性；`if-else` 分支只要条件明确就不违背确定性。',
      '“最好情况”是指在**固定规模 $n$** 下让算法跑得最顺的特殊数据分布，绝不是把输入规模 $n$ 缩成 $1$。',
    ],
    recommendedLabs: [{ id: 'complexity', label: '复杂度增长阶梯与 n=4 陷阱动画' }],
    recommendedTemplates: [],
  },
  {
    id: 2,
    code: '第二章',
    title: '线性表',
    tier: 2,
    tierLabel: '第二梯队 · 选择主力与编程常客',
    examProfile: {
      questionTypes: '单项选择题（2–3 题）+ 12 分编程题高频备选',
      focusAreas: '顺序表与链表时空对比、单链表插删/逆置/合并、双链表黄金恒等式、约瑟夫循环链表',
      scoreHint: '写链表代码牢记**“先接稳后半段，再改前半段”**并做好判空，彻底杜绝断链与野指针',
    },
    intro:
      '线性表是最朴素的“一字排开”结构：由 $n\\,(n \\ge 0)$ 个同类型元素排成有限序列 $(a_1, a_2, \\dots, a_n)$。刷题和写代码第一件防错大事，就是看清题干给的是**位序（从 $1$ 开始）**还是**数组下标（从 $0$ 开始）**。',
    sections: [
      {
        id: 'ch2-seqlist',
        title: '2.1 顺序表与链表全面对比',
        summary:
          '**顺序表**像连号座位，按号直达 $O(1)$ 但插队要集体挪座；**链表**靠指针把分散结点串联起来，已知前驱时改两根指针就能 **$O(1)$ 插删**。',
        keyPoints: [
          '**顺序表插入**（合法位序 $1 \\le \\text{pos} \\le \\text{len} + 1$）：为防覆盖尚未移动的元素，必须**从表尾倒着往后挪**；等概率平均移动 $\\frac{n}{2}$ 次，时间 $O(n)$。',
          '**顺序表删除**（合法位序 $1 \\le \\text{pos} \\le \\text{len}$）：必须**从删除位后正着往前挪**补空位；等概率平均移动 $\\frac{n-1}{2}$ 次，时间 $O(n)$。',
          '**空间盈亏平衡点**：顺序表预占固定空间 $D \\cdot E$ 字节（$D$ 容量，$E$ 元素字节）；单链表按实际表长占 $n(E+P)$ 字节（$P$ 指针字节）。当 **$n(E+P) < D \\cdot E$** 时单链表更省内存。',
          '**稀疏一元多项式**（如 $1 + 3x^{10000} - 2x^{20000}$）用数组会浪费海量 $0$ 槽（类似[[ch5-sparse-glist|5.2 稀疏矩阵压缩]]思想），应改用按指数有序的单链表只存非零项 $(coef, expn)$；相加用双指针二路归并 $O(m+n)$，**同指数系数抵消为 $0$ 须直接丢弃**。',
        ],
        diagramId: 'ch2-seq-vs-link',
        diagramCaption: '图 2-1 · 顺序表插入倒序搬移 vs 单链表动态空间盈亏平衡示意',
        formulas: [
          {
            label: '顺序表插/删平均移动次数',
            formula: 'E_{\\text{ins}} = \\frac{n}{2}, \\qquad E_{\\text{del}} = \\frac{n-1}{2}',
            note: '等概率假设下',
          },
          {
            label: '单链表省空间条件',
            formula: 'n(E + P) < D \\cdot E \\;\\Longleftrightarrow\\; n < \\frac{D \\cdot E}{E + P}',
            note: 'D=100, E=8, P=4 ⇒ n ≤ 66',
          },
        ],
        table: {
          caption: '顺序表与链表核心维度对比',
          headers: ['对比维度', '顺序表（数组实现）', '链表（指针实现）'],
          rows: [
            ['存取方式', '随机存取，按位直达 $O(1)$', '顺序存取，从头数起 $O(n)$'],
            ['插入 / 删除', '需成片挪动元素，平均 $O(n)$', '已知前驱改指针 $O(1)$，找前驱 $O(n)$'],
            ['空间分配', '预分配固定连续数组，容易空置或溢出', '按需动态申请结点，随表长自由伸缩'],
            ['总空间公式', '$D \\cdot E$（无指针域）', '$n(E + P)$（含指针开销）'],
          ],
        },
        examples: [
          {
            title: '空间盈亏平衡点计算（教材经典）',
            problem: '顺序表容量 $D=100$，数据域 $E=8$ 字节，单链表指针域 $P=4$ 字节，表长 $n$ 满足什么条件时单链表更省空间？',
            steps: [
              '顺序表不论空满，固定占用 $D \\cdot E = 100 \\times 8 = 800$ 字节。',
              '单链表每个结点占 $8 + 4 = 12$ 字节，$n$ 个结点共占 $12n$ 字节。',
              '令 $12n < 800 \\Rightarrow n < 66.67$。',
            ],
            conclusion: '当 **$n \\le 66$** 时单链表更省空间；达到或超过 **$67$** 个元素时顺序表反而更省内存。',
          },
        ],
      },
      {
        id: 'ch2-linkedlist',
        title: '2.2 单链表、双链表与循环链表（约瑟夫问题）',
        summary:
          '给链表安一个不存数据的**带头结点**，就能把表头插删和表中间插删统一成完全相同的代码，省去一堆 `head == NULL` 的特判烦恼。',
        keyPoints: [
          '**单链表后插铁律（先连后、再断前）**：`s->next = p->next; p->next = s;`。若写反，原来跟在 `p` 后面的整串结点会瞬间失去索引、发生**断链泄漏**。',
          '**单链表删除后继 `q`**：先暂存 `q = p->next`，再跨过它 `p->next = q->next`，最后 **`delete q`** 归还内存防泄漏。',
          '**双向链表黄金恒等式**：`p == p->lLink->rLink == p->rLink->lLink`（向左走一步再向右走一步必回到自己）。',
          '**循环链表**把尾指针重新接回头结点围成闭环，从任意结点出发均可遍历全表，是模拟**约瑟夫围圈报数**的天然模型。',
        ],
        diagramId: 'ch2-dlist',
        diagramCaption: '图 2-2 · 双向链表对称指针黄金恒等式示意',
        examples: [
          {
            title: '约瑟夫问题（PPT 第 60 页原题）',
            problem: '$n=8$ 个人编号 $1\\sim 8$ 围成圈，从 $1$ 号开始报数，报到 $m=3$ 出列，求依次出列序列及最后优胜者。',
            steps: [
              '第 1 轮 $(1,2,3)$ 出 $3$；第 2 轮 $(4,5,6)$ 出 $6$；第 3 轮 $(7,8,1)$ 出 $1$；',
              '第 4 轮 $(2,4,5)$ 出 $5$；第 5 轮 $(7,8,2)$ 出 $2$；第 6 轮 $(4,7,8)$ 出 $8$；',
              '第 7 轮 $(4,7,4)$ 出 $4$。',
            ],
            conclusion: '出列序列为 **$3, 6, 1, 5, 2, 8, 4$**，最后留下的优胜者是 **$7$**。',
          },
        ],
        linkedLabId: 'linkedList',
        linkedLabLabel: '单链表插删逆置与约瑟夫循环链表动画',
        linkedTemplateIds: ['tpl-list-insert-delete', 'tpl-list-reverse', 'tpl-list-merge'],
      },
    ],
    chapterPitfalls: [
      '多项式链表相加时，指数相同且**系数抵消为 $0$** 的项必须当场丢弃/释放，绝不能写进结果链表。',
      '单链表原地逆置（头插法）时，循环体内必须**先用 `q = p->next` 存好后继**，再改写 `p->next`。',
    ],
    recommendedLabs: [{ id: 'linkedList', label: '约瑟夫环与单链表指针动画' }],
    recommendedTemplates: ['tpl-list-insert-delete', 'tpl-list-reverse', 'tpl-list-merge'],
  },
  {
    id: 3,
    code: '第三章',
    title: '栈和队列',
    tier: 2,
    tierLabel: '第二梯队 · 高频计算题重地',
    examProfile: {
      questionTypes: '单项选择题（3–5 题）+ 偶发计算应用题',
      focusAreas: '带容量限制的出栈序列、卡特兰数、中缀转后缀与双栈求值、循环队列长度/满空公式、共享栈',
      scoreHint: '下标与长度公式一律**代特例验算**；中缀转后缀借**“加全括号右移法”** 10 秒稳拿满分',
    },
    intro:
      '栈和队列都是“立了规矩的线性表”：**栈**像一摞盘子，只在栈顶操作，遵循**后进先出（LIFO）**；**队列**像打饭排队，队尾入队、队头出队，遵循**先进先出（FIFO）**。',
    sections: [
      {
        id: 'ch3-stack',
        title: '3.1 栈的存储边界、合法出栈序列与表达式转换',
        summary:
          '吃透顺序栈、共享栈和链栈的空满边界，并用直观规律秒判**合法出栈序列**与**后缀表达式求值**。',
        keyPoints: [
          '**顺序栈（初值 `top = -1`）**：判空 `top == -1`，判满 `top == maxSize - 1`；入栈 `elements[++top] = x`，出栈 `x = elements[top--]`。',
          '**两栈共享空间** $S[0 \\dots M-1]$：栈 1 底在 $0$ 往右长，栈 2 底在 $M-1$ 往左长，两人顶到一起即 **$\\text{top}_1 + 1 = \\text{top}_2$** 才算栈满，大幅省空间。',
          '**链式栈**以单链表表头为栈顶，**无栈满问题**，入栈出栈均为 $\\Theta(1)$。',
          '**合法出栈直观规律**：任意已出栈元素 $x$ 之后，所有比 $x$ 小的元素都还压在栈底，只能按**严格递减**顺序陆续弹出！$n$ 个元素的合法出栈种数为**卡特兰数** $\\frac{1}{n+1}\\binom{2n}{n}$（同样也是[[ch6-properties|6.1 n 结点二叉树形态数]]）。',
          '**后缀表达式（逆波兰式）**：运算符移到操作数之后，计算机从左扫到右**无需括号也不用纠结优先级**即可直接算完；双栈求值结束时，答案稳居操作数栈 `opnd` 栈顶。',
        ],
        diagramId: 'ch3-shared-stack',
        diagramCaption: '图 3-1 · 两栈共享数组空间与栈满边界条件示意',
        formulas: [
          {
            label: '卡特兰数（合法出栈种数）',
            formula: 'C_n = \\frac{1}{n+1}\\binom{2n}{n} = \\frac{(2n)!}{(n+1)!\\,n!}',
            note: 'n=3 时 C₃ = 5 种，n=4 时 C₄ = 14 种',
          },
          {
            label: '共享栈栈满与剩余空间',
            formula: '\\text{top}_1 + 1 = \\text{top}_2, \\qquad \\text{空闲槽位} = \\text{top}_2 - \\text{top}_1 - 1',
            note: '下标 0 ~ M-1 共享数组',
          },
        ],
        examples: [
          {
            title: '中缀转后缀与运算符栈最大深度',
            problem: '将 $(a + b) \\times c - (d - e) / f$ 转为后缀表达式，求运算符栈（不含哨兵）最大元素个数。',
            steps: [
              '逐个扫描并记录运算符栈的变化：`[(]` → `[(, +]` → 遇 `)` 弹出 `+` 并抵消 `(`，栈变为 `[]` → 压入 `[*]` → 遇 `-` 优先级低于 `*`，先弹 `*` 再压 `[-]`；',
              '继续扫描：压入 `(` 得 `[-, (]` → 压入 `-` 得 `[-, (, -]`（此时栈深达到峰值 **$3$**！）→ 遇 `)` 弹 `-` 消 `(` 剩 `[-]` → 压入 `[-, /]` → 扫完依次弹出 `/` 和 `-`。',
            ],
            conclusion: '后缀表达式为 `a b + c * d e - f / -`，运算符栈最大元素个数为 **$3$**。',
          },
        ],
        pitfalls: [
          '**带容量限制的出栈题**（如栈容量为 $3$）：若 $4$ 第一个出栈，意味着 $1,2,3,4$ 必须同时挤在栈里，瞬间发生**栈溢出**！',
          '后缀表达式遇到**减法或除法**千万别算反：**先弹出的是右操作数（减数/除数），后弹出的是左操作数（被减数/被除数）**！',
        ],
      },
      {
        id: 'ch3-queue',
        title: '3.2 循环队列核心公式与链队列边界',
        summary:
          '普通数组队列前面空着、队尾却顶到尽头报错叫**“假溢”**；**循环队列**用取模运算把数组弯成圆环，彻底根治假溢，也是[[ch6-traversal-thread|6.2 二叉树层次遍历]]与[[ch7-storage-traverse|7.1 图 BFS]]的必备容器。',
        keyPoints: [
          '**为什么牺牲一个存储单元**？不留空位时队空和队满都会出现 `front == rear` 无法区分。故意空出 $1$ 格后（容量 $M$ 最多存 **$M - 1$ 个元素**），只要 `rear` 再走一步撞上 `front` 即判定队满。',
          '**循环推进统一取模**：`front` 指向队头，`rear` 指向下一空位；入队 `rear = (rear + 1) % maxSize`，出队 `front = (front + 1) % maxSize`。',
          '**链队列出队隐藏大坑**：当队里**最后一个元素**被删空时，必须顺手修正尾指针（带头结点版置 `rear = front`，不带头结点版置 `rear = NULL`），防止 `rear` 沦为悬空野指针。',
        ],
        diagramId: 'ch3-circ-queue',
        diagramCaption: '图 3-2 · 循环队列环形数组与“牺牲一格”判满机制示意',
        formulas: [
          { label: '循环队列判空与判满', formula: '\\text{队空}:\\; \\text{front} = \\text{rear}, \\qquad \\text{队满}:\\; (\\text{rear} + 1) \\bmod M = \\text{front}' },
          {
            label: '循环队列当前元素个数',
            formula: '\\text{len} = (\\text{rear} - \\text{front} + M) \\bmod M',
            note: '加 M 防负数；如 M=8, front=5, rear=2 ⇒ (2-5+8) mod 8 = 5',
          },
        ],
        linkedLabId: 'stackQueue',
        linkedLabLabel: '中缀转后缀栈深与循环队列环绕动画',
        linkedTemplateIds: ['tpl-queue-circular'],
      },
    ],
    chapterPitfalls: [
      '算符优先法里，只有**栈内优先级 $\\text{Isp} <$ 栈外优先级 $\\text{Icp}$** 时才直接压栈；同级运算符先弹栈内再压新符；`(` 与 `)` 直接抵消。',
      '记住“牺牲一格”：数组容量为 $6$ 的循环队列最多只能存 **$5$ 个元素**，塞第 $6$ 个即触发队满溢出。',
    ],
    recommendedLabs: [{ id: 'stackQueue', label: '表达式转后缀与循环队列动画' }],
    recommendedTemplates: ['tpl-queue-circular'],
  },
  {
    id: 4,
    code: '第四章',
    title: '串',
    tier: 2,
    tierLabel: '第二梯队 · KMP 必考大题',
    examProfile: {
      questionTypes: '单项选择题（1–2 题）+ 高频应用题（BF 回溯对比与 KMP next 匹配）',
      focusAreas: '空串 vs 空格串、子串总数、BF 朴素匹配指针回溯公式与最坏退化、KMP 0-indexed next 数组与右滑步长',
      scoreHint: 'BF 失配记死回溯公式 `i = i - j + 1; j = 0;`；KMP 默认 **0-indexed**（next[0]=-1, next[1]=0），别手快写成 nextval',
    },
    intro:
      '串就是专门用来存文字（字符）的线性表。本章考点非常纯粹：选择题盯紧**空串/空格串**、截取边界与 **BF/KMP 复杂度对比**，应用大题则聚焦模式匹配。',
    sections: [
      {
        id: 'ch4-basic',
        title: '4.1 串的基本概念与操作合法边界',
        summary:
          '先把**空串**和**空格串**彻底分开，再核对题目给的是 0 开始下标还是 1 开始位序。',
        keyPoints: [
          '**空串 `""`** 像一只空盒子，长度为 **$0$**，是任意串的合法子串；**空格串 `" "`** 装着空格字符，长度 **$> 0$**，绝不等同于空串。',
          '**互异字符子串总数**：长度为 $n\\,(n > 0)$ 且字符互不相同时，含空串与自身在内的所有子串总数为 **$\\frac{n(n+1)}{2} + 1$**。',
          '**`SubString(S, pos, len)` 合法边界**：0-indexed 允许空串时，满足 $0 \\le \\text{pos} \\le n$ 且 $0 \\le \\text{len} \\le n - \\text{pos}$。',
          '**块链存储结构**：把每个链表结点扩成能打包存多个字符的“块”，有效提升串链式存储的**存储密度**（见[[ch1-structures|1.1 存储密度公式]]）。',
        ],
        diagramId: 'ch4-string-block',
        diagramCaption: '图 4-1 · 串的块链存储结构与空串/空格串本质区别',
        formulas: [
          { label: '互异字符子串总数（含空串）', formula: 'N_{\\text{sub}} = \\frac{n(n + 1)}{2} + 1' },
          {
            label: '1-indexed 插删合法位序',
            formula: '\\text{Insert}:\\; 1 \\le \\text{pos} \\le n + 1, \\qquad \\text{Delete}:\\; 1 \\le \\text{pos} \\le n - \\text{len} + 1',
          },
        ],
      },
      {
        id: 'ch4-kmp',
        title: '4.2 BF 朴素匹配与 KMP 模式匹配算法（高频大题）',
        summary:
          '**BF（朴素匹配）** 一旦失配就把主串指针退回起点旁边重头再来（最坏 $O(n \\times m)$）；**KMP** 则利用已匹配段的重合前后缀，做到**主串指针 $i$ 永不回溯**，将复杂度压至 $O(n + m)$。',
        keyPoints: [
          '**BF 朴素匹配与回溯公式**：逐位比对，`T[i] == P[j]` 就双双后移；一旦失配，前面比对的 $j$ 个字符全作废，**主串指针必须退回本趟起点下一格**——0-indexed 为 `i = i - j + 1; j = 0;`（1-indexed 为 `i = i - j + 2; j = 1;`），模式串每趟只挪 $1$ 格。',
          '**BF 复杂度三态**：最好 $O(m)$，普通自然文本平均近似 $O(n + m)$；遇上高度重复串（如 `T = "aaaaaaaaab"` 找 `P = "aaab"`）每趟在末位失配并大步回溯，退化至最坏 **$O(n \\times m)$**！',
          '**KMP 消灭回溯的原理**：在 $P[j]$ 失配说明前面 $P[0\\dots j-1]$ 与主串刚扫过的片段完全一致。若这段已匹配串的**最长相等真前缀与真后缀长度为 $k$**，直接将模式串右滑 $j - k$ 格对齐前缀，**主串 $i$ 纹丝不动**，直接比较 $S[i]$ 与 $P[k]$！',
          '**0-indexed 手算 `next` 口诀**：无条件固定 **$\\text{next}[0] = -1$，$\\text{next}[1] = 0$**；对 $j \\ge 2$，只盯着 $j$ **前面**的子串 $P[0 \\dots j-1]$（不含 $P[j]$ 自己），找最长相等真前后缀长度即 $\\text{next}[j]$。1-indexed 只需全表统一 **$+1$**。',
        ],
        diagramId: 'ch4-kmp-prefix',
        diagramCaption: '图 4-2 · KMP 最长相等真前后缀直接右滑对齐原理（对比 BF 逐格回溯）',
        formulas: [
          {
            label: 'BF 失配回溯公式与最坏复杂度',
            formula: 'i \\leftarrow i - j + 1,\\; j \\leftarrow 0 \\;(\\text{0-idx}), \\qquad T_{\\text{BF,worst}} = O(n \\times m)',
            note: '1-indexed 下回溯公式为 i ← i - j + 2, j ← 1',
          },
          {
            label: 'KMP 失配右滑步长与复杂度',
            formula: '\\Delta_{\\text{shift}} = j - \\text{next}[j], \\qquad T_{\\text{KMP}}(n, m) = O(n + m)',
            note: '主串指针 i 永不回溯',
          },
        ],
        table: {
          caption: 'BF 朴素匹配 vs KMP 模式匹配核心对比',
          headers: ['对比维度', 'BF（Brute-Force）朴素匹配', 'KMP 模式匹配'],
          rows: [
            ['预处理开销', '无需额外空间，$O(1)$ 辅助空间', '需先求 `next` 数组，空间 $O(m)$'],
            ['失配指针动作', '主串回溯 `i = i - j + 1`，`j = 0`（右移 1 格）', '主串 $i$ 永不回溯，`j = next[j]`（右滑 $j-\\text{next}[j]$ 格）'],
            ['最坏时间复杂度', '$O(n \\times m)$（如 `"aaaa…b"` 找 `"aaab"`）', '稳定线性 $O(n + m)$'],
            ['工程适用场景', '短模式串或低重复自然文本，代码极简', '大文本流式扫描（不允许回退主串）与高重复串'],
          ],
        },
        examples: [
          {
            title: 'PPT 原题：求 P = "abaabcac" 的 next 数组（0-indexed）',
            problem: '逐位计算下标 $0\\sim 7$ 对应的 $\\text{next}[j]$。',
            steps: [
              '按定义先填前两位：$\\text{next}[0] = -1$，$\\text{next}[1] = 0$；',
              '$j=2$ 看前串 `"ab"`，头尾无重合 $\\Rightarrow 0$；$j=3$ 看前串 `"aba"`，头尾重合 `"a"` $\\Rightarrow 1$；',
              '$j=4$ 看前串 `"abaa"`，头尾最长重合 `"a"` $\\Rightarrow 1$；$j=5$ 看前串 `"abaab"`，头尾最长重合 `"ab"` $\\Rightarrow 2$；',
              '$j=6$ 看前串 `"abaabc"`，尾字符 `c` 没出现过 $\\Rightarrow 0$；$j=7$ 看前串 `"abaabca"`，头尾最长重合 `"a"` $\\Rightarrow 1$。',
            ],
            conclusion: '$\\text{next} = [-1, 0, 0, 1, 1, 2, 0, 1]$。同理，全同串 `"aaaaa"` 的原始 $\\text{next} = [-1, 0, 1, 2, 3]$。',
          },
        ],
        linkedLabId: 'kmp',
        linkedLabLabel: 'BF 回溯 vs KMP 不回溯对比动画与 next 填表',
        linkedTemplateIds: ['tpl-bf', 'tpl-kmp'],
      },
    ],
    chapterPitfalls: [
      '**BF 回溯公式区分 0/1-indexed**：0-indexed 下一趟起点是 `i - j + 1`；1-indexed 下一趟起点是 `i - j + 2`！',
      '**全同字符陷阱**：`"aaaaa"` 的原始 `next` 是 $[-1, 0, 1, 2, 3]$，千万别误写成优化后的 `nextval` $[-1, -1, -1, -1, -1]$！',
      '求 $\\text{next}[j]$ 时，只看前面子串 $P[0 \\dots j-1]$，**当前字符 $P[j]$ 本身不参与计算**。',
    ],
    recommendedLabs: [{ id: 'kmp', label: 'BF 回溯 vs KMP 滑动匹配动画与验算' }],
    recommendedTemplates: ['tpl-bf', 'tpl-kmp'],
  },
  {
    id: 5,
    code: '第五章',
    title: '数组和广义表',
    tier: 2,
    tierLabel: '第二梯队 · 地址映射与稀疏转置',
    examProfile: {
      questionTypes: '单项选择题（2–3 题）+ 计算/应用题（快速转置/广义表）',
      focusAreas: '二维/多维数组行列优先地址、对称/三角/三对角矩阵下标、稀疏矩阵快速转置、广义表长度深度与 Head/Tail',
      scoreHint: '压缩矩阵公式一律拿 **$n=3$ 和首尾元素验算**；广义表 **Tail 的结果永远带外层括号**',
    },
    intro:
      '数组一旦定好维度和长度，就**只有存取与修改（无插入和删除）**；而**广义表**则把线性表玩出了“俄罗斯套娃”——元素既可以是单个原子，也可以再套一张子表。',
    sections: [
      {
        id: 'ch5-array-matrix',
        title: '5.1 多维数组地址映射与特殊矩阵压缩',
        summary:
          '内存本质是一条笔直的一维走廊（与[[ch2-seqlist|2.1 顺序表]]同理），多维数组必须按**行优先**或**列优先**拉直铺进去；对称、三角、三对角矩阵则把重复值或 $0$ 省掉，只将有效元紧凑塞进一维数组。',
        keyPoints: [
          '**二维数组行优先映射** $A[c_1:d_1, c_2:d_2]$：每行有 $L_2 = d_2 - c_2 + 1$ 列；到达 $(i,j)$ 先跳过前面 $i - c_1$ 整行，再走 $j - c_2$ 步，得 $\\text{LOC}(i,j) = a + [(i - c_1)L_2 + (j - c_2)]d$。',
          '**对称/下三角矩阵**（只存下三角共 $\\frac{n(n+1)}{2}$ 元）：0-indexed ($i\\ge j$) 为 **$k = \\frac{i(i+1)}{2} + j$**；1-indexed 存 $B[1\\dots]$ 为 **$k = \\frac{i(i-1)}{2} + j$**。对称矩阵查上三角（$i < j$）只需**互换 $i,j$ 再代入**！',
          '**上三角矩阵** $A[1\\dots n, 1\\dots n]$ 按行存 $B[1\\dots \\frac{n(n+1)}{2}]$ ($i\\le j$)：$k = \\frac{(i-1)(2n-i+2)}{2} + j - i + 1$。',
          '**三对角矩阵**（仅 $|i-j|\\le 1$ 非零，共 **$3n-2$** 元）：0-indexed 存 $B[0\\dots]$ 为 **$k = 2i + j$**；1-indexed 存 $B[1\\dots]$ 为 **$k = 2i + j - 2$**。',
        ],
        diagramId: 'ch5-matrix-compress',
        diagramCaption: '图 5-1 · 下三角对称矩阵与三对角矩阵一维压缩映射示意',
        formulas: [
          {
            label: '二维行优先与列优先（0-indexed, n×m）',
            formula: '\\text{行优先}:\\; \\text{LOC}(j, k) = a + (j \\cdot m + k) \\cdot d \\\\ \\text{列优先}:\\; \\text{LOC}(j, k) = a + (k \\cdot n + j) \\cdot d',
          },
          {
            label: '对称 / 下三角压缩（i ≥ j）',
            formula: 'k_{0\\text{-idx}} = \\frac{i(i+1)}{2} + j, \\qquad k_{1\\text{-idx}} = \\frac{i(i-1)}{2} + j',
          },
          {
            label: '三对角矩阵一维下标',
            formula: 'k_{0\\to B[0]} = 2i + j, \\qquad k_{1\\to B[1]} = 2i + j - 2',
            note: 'n 阶三对角矩阵共 3n - 2 个非零元',
          },
        ],
      },
      {
        id: 'ch5-sparse-glist',
        title: '5.2 稀疏矩阵快速转置与广义表运算',
        summary:
          '稀疏因子 $e = \\frac{s}{m \\times n} \\le 0.05$ 时用**三元组**或**十字链表**压缩；**快速转置**提前算出每行“起跑线”，一趟扫描直接归位，耗时从 $O(\\text{Cols}\\cdot\\text{Terms})$ 降至 **$O(\\text{Cols}+\\text{Terms})$**。',
        keyPoints: [
          '**快速转置直觉三步**：① 统计原矩阵每列（即转置后每行）非零元数 `rowSize[c]`；② 递推前缀和算出转置后每行起跑线 `rowStart[0]=0`，`rowStart[i]=rowStart[i-1]+rowSize[i-1]`；③ 扫描原表直接落位至 `b.data[rowStart[c]++]`，**一步精准归位**！',
          '**十字链表（正交链表）**：频繁增删非零元时用链表代替数组，每个结点含 **`row, col, value, down, right` 五域**，同时串入所在行和所在列的循环链表。',
          '**广义表长度与深度**：**长度** = 最外层元素个数；**深度** = 括号最大嵌套重数（**原子深度 $0$，空表 `()` 深度 $1$**，递归表 $E=(a,E)$ 深度 $\\infty$）。',
          '**`Head` 与 `Tail` 铁律**：$\\text{Head}(LS)$ 取出第一件物品（可能是原子也可能是子表）；$\\text{Tail}(LS)$ 抽走第一件后把剩余物品**重新装回外层盒子**，因此 **`Tail` 结果永远带外层括号**！',
        ],
        diagramId: 'ch5-crosslist-glist',
        diagramCaption: '图 5-2 · 稀疏矩阵十字链表 5 域结点结构与广义表层次树示意',
        formulas: [
          {
            label: '快速转置起始位置递推',
            formula: '\\text{rowStart}[0] = 0, \\qquad \\text{rowStart}[i] = \\text{rowStart}[i-1] + \\text{rowSize}[i-1]',
            note: '时间复杂度 O(Cols + Terms)',
          },
        ],
        examples: [
          {
            title: '广义表剥洋葱法求元素 e',
            problem: '已知 $LS = ((a, b, c), (d, e, f))$，用 $\\text{head}$ 和 $\\text{tail}$ 取出原子 $e$。',
            steps: [
              '扔掉第一件子表，剩下仍带外层括号：$\\text{tail}(LS) = ((d, e, f))$',
              '拆开外层取出里面的子表：$\\text{head}(\\text{tail}(LS)) = (d, e, f)$',
              '再扔掉首元素 $d$，剩下仍带括号：$\\text{tail}(\\text{head}(\\text{tail}(LS))) = (e, f)$',
              '取出首元素即得目标原子：$\\text{head}(\\text{tail}(\\text{head}(\\text{tail}(LS)))) = e$',
            ],
            conclusion: '每次执行 $\\text{tail}$ 绝不可丢外层括号！如 $B=(())$ 长度为 $1$，表头是 $()$，表尾也是 **$()$**。',
          },
        ],
        linkedLabId: 'sparse',
        linkedLabLabel: '稀疏矩阵快速转置交互演示',
      },
    ],
    chapterPitfalls: [
      '审题看清问的是**“表头的深度”**还是**“整表的深度”**：$E=(a,E)$ 整表深度 $\\infty$，但其表头只是原子 $a$，深度为 **$0$**！',
      '三元组转置结果必须严格按**“新行号升序、同行按新列号升序”**排列。',
    ],
    recommendedLabs: [{ id: 'sparse', label: '稀疏矩阵快速转置动画' }],
    recommendedTemplates: [],
  },
];
