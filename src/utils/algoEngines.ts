// ==================== 1. KMP Engine (0-indexed) ====================

export interface KmpNextDetail {
  index: number;
  char: string;
  prefixSubstr: string;
  longestMatch: string;
  nextVal: number;
}

export function computeKmpNext(pattern: string): { next: number[]; details: KmpNextDetail[] } {
  const m = pattern.length;
  if (m === 0) return { next: [], details: [] };
  const next: number[] = new Array(m).fill(0);
  next[0] = -1;
  let i = 0;
  let j = -1;
  while (i < m - 1) {
    if (j === -1 || pattern[i] === pattern[j]) {
      i++;
      j++;
      next[i] = j;
    } else {
      j = next[j];
    }
  }

  const details: KmpNextDetail[] = [];
  for (let idx = 0; idx < m; idx++) {
    const sub = pattern.slice(0, idx);
    const val = next[idx];
    const longestMatch = val > 0 ? sub.slice(0, val) : '';
    details.push({
      index: idx,
      char: pattern[idx],
      prefixSubstr: idx === 0 ? '—' : sub,
      longestMatch: idx === 0 ? '规定 -1' : idx === 1 ? '规定 0' : longestMatch || '无（0）',
      nextVal: val,
    });
  }
  return { next, details };
}

export interface KmpMatchStep {
  step: number;
  i: number;
  j: number;
  alignOffset: number;
  status: 'match' | 'mismatch' | 'reset' | 'found' | 'failed';
  desc: string;
}

export function simulateKmpMatch(text: string, pattern: string): KmpMatchStep[] {
  const { next } = computeKmpNext(pattern);
  const steps: KmpMatchStep[] = [];
  let i = 0;
  let j = 0;
  let stepCount = 0;

  while (i < text.length && j < pattern.length && stepCount < 80) {
    stepCount++;
    if (j === -1) {
      steps.push({
        step: stepCount,
        i,
        j,
        alignOffset: i + 1,
        status: 'reset',
        desc: `j = -1，主串指针 i 推进至 ${i + 1}，模式串对齐下标 ${i + 1}（j 复位为 0）。`,
      });
      i++;
      j++;
    } else if (text[i] === pattern[j]) {
      const nextI = i + 1;
      const nextJ = j + 1;
      const isFound = nextJ >= pattern.length;
      steps.push({
        step: stepCount,
        i,
        j,
        alignOffset: i - j,
        status: isFound ? 'found' : 'match',
        desc: isFound
          ? `T[${i}] == P[${j}] ('${text[i]}') 匹配成功！完整匹配模式串，起始下标为 ${nextI - pattern.length}。`
          : `T[${i}] == P[${j}] ('${text[i]}') 匹配成功，双指针后移至 i=${nextI}, j=${nextJ}。`,
      });
      i = nextI;
      j = nextJ;
    } else {
      const targetJ = next[j];
      const shift = j - targetJ;
      steps.push({
        step: stepCount,
        i,
        j,
        alignOffset: i - j,
        status: 'mismatch',
        desc: `失配：T[${i}]('${text[i]}') ≠ P[${j}]('${pattern[j]}')。主串 i=${i} 不回溯，j 跳转至 next[${j}]=${targetJ}（模式串右滑 ${shift} 格）。`,
      });
      j = targetJ;
    }
  }

  if (j < pattern.length && (steps.length === 0 || steps[steps.length - 1].status !== 'found')) {
    steps.push({
      step: stepCount + 1,
      i,
      j,
      alignOffset: Math.max(0, i - Math.max(0, j)),
      status: 'failed',
      desc: '主串扫描完毕仍未完整匹配，返回 -1。',
    });
  }

  return steps;
}

export function simulateBfMatch(text: string, pattern: string): KmpMatchStep[] {
  const steps: KmpMatchStep[] = [];
  let i = 0;
  let j = 0;
  let stepCount = 0;

  while (i < text.length && j < pattern.length && stepCount < 120) {
    stepCount++;
    if (text[i] === pattern[j]) {
      const nextI = i + 1;
      const nextJ = j + 1;
      const isFound = nextJ >= pattern.length;
      steps.push({
        step: stepCount,
        i,
        j,
        alignOffset: i - j,
        status: isFound ? 'found' : 'match',
        desc: isFound
          ? `T[${i}] == P[${j}] ('${text[i]}') 匹配成功！BF 完整匹配模式串，起始下标为 ${nextI - pattern.length}。`
          : `T[${i}] == P[${j}] ('${text[i]}') 匹配成功，双指针同步后移至 i=${nextI}, j=${nextJ}。`,
      });
      i = nextI;
      j = nextJ;
    } else {
      const nextI = i - j + 1;
      const backDist = i - nextI;
      steps.push({
        step: stepCount,
        i,
        j,
        alignOffset: i - j,
        status: 'mismatch',
        desc:
          backDist > 0
            ? `失配：T[${i}]('${text[i]}') ≠ P[${j}]('${pattern[j]}')。BF 主串指针回溯 ${backDist} 格至 i = i - j + 1 = ${nextI}，j 归零为 0（模式串仅右移 1 格）。`
            : `失配：T[${i}]('${text[i]}') ≠ P[${j}]('${pattern[j]}')。首字符即失配，i 推进至 ${nextI}，j 保持 0（模式串右移 1 格）。`,
      });
      i = nextI;
      j = 0;
    }
  }

  if (j < pattern.length && (steps.length === 0 || steps[steps.length - 1].status !== 'found')) {
    steps.push({
      step: stepCount + 1,
      i: Math.min(i, Math.max(0, text.length - 1)),
      j: 0,
      alignOffset: Math.max(0, i),
      status: 'failed',
      desc: '主串扫描完毕仍未完整匹配，返回 -1。',
    });
  }

  return steps;
}

// ==================== 2. AVL Tree Engine (Course Convention: BF = right - left) ====================

export interface AvlNode {
  val: number;
  left: AvlNode | null;
  right: AvlNode | null;
  height: number;
}

export interface LayoutNode {
  val: number;
  x: number;
  y: number;
  bf: number;
  parentX?: number;
  parentY?: number;
  highlight?: 'inserted' | 'unbalanced' | 'rotated' | 'normal';
}

export interface AvlStep {
  stepIndex: number;
  insertedVal: number;
  phase: 'insert' | 'imbalance' | 'rotated';
  rotationType?: 'LL' | 'RR' | 'LR' | 'RL';
  unbalancedVal?: number;
  desc: string;
  nodes: LayoutNode[];
  inorder: number[];
}

function cloneTree(n: AvlNode | null): AvlNode | null {
  if (!n) return null;
  return { val: n.val, height: n.height, left: cloneTree(n.left), right: cloneTree(n.right) };
}

function h(n: AvlNode | null): number {
  return n ? n.height : 0;
}

function updateHeight(n: AvlNode): void {
  n.height = Math.max(h(n.left), h(n.right)) + 1;
}

// Course convention from DS_Final_Review_Guide-v3: BF = rightHeight - leftHeight
function getBF(n: AvlNode | null): number {
  if (!n) return 0;
  return h(n.right) - h(n.left);
}

function rotateRight(y: AvlNode): AvlNode {
  const x = y.left!;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  updateHeight(y);
  updateHeight(x);
  return x;
}

function rotateLeft(x: AvlNode): AvlNode {
  const y = x.right!;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  updateHeight(x);
  updateHeight(y);
  return y;
}

function getInorder(n: AvlNode | null, out: number[] = []): number[] {
  if (!n) return out;
  getInorder(n.left, out);
  out.push(n.val);
  getInorder(n.right, out);
  return out;
}

function layoutTree(
  root: AvlNode | null,
  insertedVal?: number,
  unbalancedVal?: number,
  rotatedVal?: number
): LayoutNode[] {
  const nodes: LayoutNode[] = [];
  if (!root) return nodes;
  const width = 560;

  function dfs(n: AvlNode | null, depth: number, leftBound: number, rightBound: number, px?: number, py?: number) {
    if (!n) return;
    const x = (leftBound + rightBound) / 2;
    const y = 38 + depth * 66;
    let highlight: LayoutNode['highlight'] = 'normal';
    if (n.val === unbalancedVal) highlight = 'unbalanced';
    else if (n.val === rotatedVal) highlight = 'rotated';
    else if (n.val === insertedVal) highlight = 'inserted';

    nodes.push({
      val: n.val,
      x,
      y,
      bf: getBF(n),
      parentX: px,
      parentY: py,
      highlight,
    });
    dfs(n.left, depth + 1, leftBound, x, x, y);
    dfs(n.right, depth + 1, x, rightBound, x, y);
  }

  dfs(root, 0, 20, width - 20);
  return nodes;
}

function bstInsertOnly(node: AvlNode | null, val: number): AvlNode {
  if (!node) return { val, left: null, right: null, height: 1 };
  if (val < node.val) node.left = bstInsertOnly(node.left, val);
  else if (val > node.val) node.right = bstInsertOnly(node.right, val);
  updateHeight(node);
  return node;
}

function findDeepestImbalance(
  node: AvlNode | null,
  val: number
): { targetVal: number; type: 'LL' | 'RR' | 'LR' | 'RL'; childVal: number } | null {
  if (!node) return null;
  const childResult =
    val < node.val
      ? findDeepestImbalance(node.left, val)
      : val > node.val
        ? findDeepestImbalance(node.right, val)
        : null;
  if (childResult) return childResult;

  const bf = getBF(node);
  // Course convention: bf = right - left
  if (bf < -1 && node.left) {
    if (val < node.left.val) return { targetVal: node.val, type: 'LL', childVal: node.left.val };
    return { targetVal: node.val, type: 'LR', childVal: node.left.val };
  }
  if (bf > 1 && node.right) {
    if (val > node.right.val) return { targetVal: node.val, type: 'RR', childVal: node.right.val };
    return { targetVal: node.val, type: 'RL', childVal: node.right.val };
  }
  return null;
}

function rebalanceAt(node: AvlNode | null, targetVal: number, type: 'LL' | 'RR' | 'LR' | 'RL'): { tree: AvlNode | null; newSubRootVal: number } {
  if (!node) return { tree: null, newSubRootVal: targetVal };
  if (node.val === targetVal) {
    let res: AvlNode;
    if (type === 'LL') {
      res = rotateRight(node);
    } else if (type === 'RR') {
      res = rotateLeft(node);
    } else if (type === 'LR') {
      node.left = rotateLeft(node.left!);
      res = rotateRight(node);
    } else {
      node.right = rotateRight(node.right!);
      res = rotateLeft(node);
    }
    return { tree: res, newSubRootVal: res.val };
  }
  if (targetVal < node.val) {
    const r = rebalanceAt(node.left, targetVal, type);
    node.left = r.tree;
    updateHeight(node);
    return { tree: node, newSubRootVal: r.newSubRootVal };
  } else {
    const r = rebalanceAt(node.right, targetVal, type);
    node.right = r.tree;
    updateHeight(node);
    return { tree: node, newSubRootVal: r.newSubRootVal };
  }
}

export function simulateAvlSequence(values: number[]): AvlStep[] {
  const steps: AvlStep[] = [];
  let root: AvlNode | null = null;
  const seen = new Set<number>();

  for (const val of values) {
    if (seen.has(val)) continue;
    seen.add(val);

    root = bstInsertOnly(cloneTree(root), val);
    const imb = findDeepestImbalance(root, val);

    if (!imb) {
      steps.push({
        stepIndex: steps.length,
        insertedVal: val,
        phase: 'insert',
        desc: `插入关键字 ${val}：各结点平衡因子（右高 − 左高）均在 {-1, 0, 1} 内，全树保持平衡。`,
        nodes: layoutTree(root, val),
        inorder: getInorder(root),
      });
    } else {
      const rotLabels: Record<'LL' | 'RR' | 'LR' | 'RL', string> = {
        LL: 'LL 型（右单旋）',
        RR: 'RR 型（左单旋）',
        LR: 'LR 型（先左后右双旋）',
        RL: 'RL 型（先右后左双旋）',
      };
      steps.push({
        stepIndex: steps.length,
        insertedVal: val,
        phase: 'imbalance',
        rotationType: imb.type,
        unbalancedVal: imb.targetVal,
        desc: `插入 ${val} 触发失衡！最近失衡祖先为结点 ${imb.targetVal}（|BF| = 2），判定为 ${rotLabels[imb.type]}。点击下一步观察旋转后结构。`,
        nodes: layoutTree(root, val, imb.targetVal),
        inorder: getInorder(root),
      });

      const rebalanced = rebalanceAt(cloneTree(root), imb.targetVal, imb.type);
      root = rebalanced.tree;

      steps.push({
        stepIndex: steps.length,
        insertedVal: val,
        phase: 'rotated',
        rotationType: imb.type,
        desc: `完成 ${rotLabels[imb.type]}：结点 ${rebalanced.newSubRootVal} 上位成为新子树根，冲突中间子树已重新挂接，中序序列依然严格递增！`,
        nodes: layoutTree(root, val, undefined, rebalanced.newSubRootVal),
        inorder: getInorder(root),
      });
    }
  }

  return steps;
}

// ==================== 3. Hash Table Engine (Linear Probing vs Chaining) ====================

export interface LinearInsertTrace {
  key: number;
  initialSlot: number;
  finalSlot: number;
  probes: number;
  path: number[];
}

export interface HashSimulationResult {
  modP: number;
  tableSize: number;
  linearSlots: (number | null)[];
  linearTraces: LinearInsertTrace[];
  linearAslSuccNum: number;
  linearAslSuccDen: number;
  linearUnsuccPerSlot: { slot: number; probes: number }[];
  linearAslUnsuccNum: number;
  linearAslUnsuccDen: number;
  chainBuckets: number[][];
  chainAslSuccNum: number;
  chainAslSuccDen: number;
  chainAslUnsuccNum: number;
  chainAslUnsuccDen: number;
}

export function simulateHashTable(keys: number[], modP: number, tableSize: number): HashSimulationResult {
  const m = Math.max(tableSize, modP, keys.length + 1);
  const linearSlots: (number | null)[] = new Array(m).fill(null);
  const linearTraces: LinearInsertTrace[] = [];

  for (const key of keys) {
    const h0 = ((key % modP) + modP) % modP;
    const path: number[] = [];
    let pos = h0;
    let probes = 1;
    path.push(pos);
    while (linearSlots[pos] !== null && probes <= m) {
      pos = (pos + 1) % m;
      probes++;
      path.push(pos);
    }
    linearSlots[pos] = key;
    linearTraces.push({ key, initialSlot: h0, finalSlot: pos, probes, path });
  }

  const linearAslSuccNum = linearTraces.reduce((acc, t) => acc + t.probes, 0);
  const linearAslSuccDen = keys.length || 1;

  const linearUnsuccPerSlot: { slot: number; probes: number }[] = [];
  for (let s = 0; s < modP; s++) {
    let pos = s;
    let probes = 1;
    while (linearSlots[pos] !== null && probes <= m) {
      pos = (pos + 1) % m;
      probes++;
    }
    linearUnsuccPerSlot.push({ slot: s, probes });
  }
  const linearAslUnsuccNum = linearUnsuccPerSlot.reduce((acc, x) => acc + x.probes, 0);
  const linearAslUnsuccDen = modP;

  // Separate Chaining (tail insert)
  const chainBuckets: number[][] = Array.from({ length: modP }, () => []);
  for (const key of keys) {
    const h0 = ((key % modP) + modP) % modP;
    chainBuckets[h0].push(key);
  }
  let chainAslSuccNum = 0;
  let chainAslUnsuccNum = 0;
  for (const bucket of chainBuckets) {
    chainAslUnsuccNum += bucket.length; // Keyword comparison count convention
    for (let idx = 0; idx < bucket.length; idx++) {
      chainAslSuccNum += idx + 1;
    }
  }

  return {
    modP,
    tableSize: m,
    linearSlots,
    linearTraces,
    linearAslSuccNum,
    linearAslSuccDen,
    linearUnsuccPerSlot,
    linearAslUnsuccNum,
    linearAslUnsuccDen,
    chainBuckets,
    chainAslSuccNum,
    chainAslSuccDen: keys.length || 1,
    chainAslUnsuccNum,
    chainAslUnsuccDen: modP,
  };
}

// ==================== 4. Sorting & Heap Engines ====================

export interface QuickSortStep {
  arr: (number | null)[];
  low: number;
  high: number;
  pitIndex: number;
  pivot: number;
  phase: 'init' | 'scan-high' | 'fill-low' | 'scan-low' | 'fill-high' | 'done';
  desc: string;
}

export function simulateQuickSortPartition(input: number[]): QuickSortStep[] {
  const arr: (number | null)[] = [...input];
  if (arr.length === 0) return [];
  let low = 0;
  let high = arr.length - 1;
  const pivot = input[0];
  arr[0] = null;

  const steps: QuickSortStep[] = [
    {
      arr: [...arr],
      low,
      high,
      pitIndex: 0,
      pivot,
      phase: 'init',
      desc: `挖出首元素 A[0] = ${pivot} 作为枢轴 pivot，下标 0 成为初始坑位。`,
    },
  ];

  while (low < high) {
    while (low < high && (arr[high] as number) >= pivot) {
      high--;
    }
    if (low < high) {
      const val = arr[high] as number;
      arr[low] = val;
      arr[high] = null;
      steps.push({
        arr: [...arr],
        low,
        high,
        pitIndex: high,
        pivot,
        phase: 'fill-low',
        desc: `high 向左找到小于 ${pivot} 的元素 A[${high}] = ${val}，填入左坑 A[${low}]，新坑移至下标 ${high}。`,
      });
    }
    while (low < high && (arr[low] as number) <= pivot) {
      low++;
    }
    if (low < high) {
      const val = arr[low] as number;
      arr[high] = val;
      arr[low] = null;
      steps.push({
        arr: [...arr],
        low,
        high,
        pitIndex: low,
        pivot,
        phase: 'fill-high',
        desc: `low 向右找到大于 ${pivot} 的元素 A[${low}] = ${val}，填入右坑 A[${high}]，新坑移至下标 ${low}。`,
      });
    }
  }

  arr[low] = pivot;
  steps.push({
    arr: [...arr],
    low,
    high,
    pitIndex: low,
    pivot,
    phase: 'done',
    desc: `双指针相遇于下标 ${low}，将枢轴 ${pivot} 归位到 A[${low}]！一趟划分完成（左 ≤ ${pivot} ≤ 右）。`,
  });

  return steps;
}

export interface HeapBuildStep {
  arr: string[]; // 1-indexed (index 0 unused or stored cleanly as 0..n-1 with 1-based labels)
  activeIdx: number; // 1-based
  swappedWith?: number; // 1-based
  desc: string;
}

export function simulateBuildMinHeap(items: string[]): HeapBuildStep[] {
  const arr = [...items];
  const n = arr.length;
  const steps: HeapBuildStep[] = [
    {
      arr: [...arr],
      activeIdx: Math.floor(n / 2),
      desc: `共 ${n} 个元素（1-indexed 编号 1~${n}），最后一个非叶结点为 ⌊${n}/2⌋ = ${Math.floor(n / 2)}，从该处倒序向下筛选。`,
    },
  ];

  for (let start = Math.floor(n / 2); start >= 1; start--) {
    let cur = start;
    let moved = false;
    while (cur * 2 <= n) {
      const left = cur * 2;
      const right = left + 1;
      let smallest = left;
      if (right <= n && arr[right - 1] < arr[left - 1]) {
        smallest = right;
      }
      if (arr[cur - 1] > arr[smallest - 1]) {
        const tmp = arr[cur - 1];
        arr[cur - 1] = arr[smallest - 1];
        arr[smallest - 1] = tmp;
        moved = true;
        steps.push({
          arr: [...arr],
          activeIdx: cur,
          swappedWith: smallest,
          desc: `筛选结点 [${cur}]('${tmp}')：较小孩子为 [${smallest}]('${arr[cur - 1]}')，交换两者并继续向下检查 [${smallest}]。`,
        });
        cur = smallest;
      } else {
        if (!moved) {
          steps.push({
            arr: [...arr],
            activeIdx: cur,
            desc: `检查结点 [${cur}]('${arr[cur - 1]}')：均不大于其左右孩子，已满足小顶堆性质，无需交换。`,
          });
        }
        break;
      }
    }
  }

  steps.push({
    arr: [...arr],
    activeIdx: 1,
    desc: `小顶堆构建完成！最终序列：(${arr.join(', ')})。`,
  });

  return steps;
}

export interface RadixPass {
  passName: string;
  divisor: number;
  buckets: number[][];
  collected: number[];
}

export function simulateRadixSortLSD(input: number[]): RadixPass[] {
  let current = [...input];
  const maxVal = Math.max(...current, 0);
  const digits = Math.max(1, String(maxVal).length);
  const names = ['个位', '十位', '百位', '千位'];
  const passes: RadixPass[] = [];

  for (let d = 0; d < digits; d++) {
    const divisor = Math.pow(10, d);
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    for (const num of current) {
      const digit = Math.floor(num / divisor) % 10;
      buckets[digit].push(num);
    }
    const collected = buckets.flat();
    passes.push({
      passName: `第 ${d + 1} 趟（按${names[d] || `第${d + 1}位`}分配 → 收集）`,
      divisor,
      buckets,
      collected,
    });
    current = collected;
  }

  return passes;
}

// ==================== 5. Sparse Matrix Fast Transpose Engine ====================

export interface SparseTriple {
  row: number;
  col: number;
  val: number;
}

export interface FastTransposeStep {
  sourceIdx: number;
  triple: SparseTriple;
  targetIdx: number;
  rowStartAfter: number[];
  resultSnapshot: (SparseTriple | null)[];
  desc: string;
}

export interface FastTransposeSimulation {
  rows: number;
  cols: number;
  triples: SparseTriple[];
  rowSize: number[];
  initialRowStart: number[];
  steps: FastTransposeStep[];
  finalResult: SparseTriple[];
}

export function simulateSparseFastTranspose(
  rows: number,
  cols: number,
  triples: SparseTriple[]
): FastTransposeSimulation {
  const rowSize = new Array(cols).fill(0);
  for (const t of triples) {
    if (t.col >= 0 && t.col < cols) rowSize[t.col]++;
  }

  const initialRowStart = new Array(cols).fill(0);
  for (let i = 1; i < cols; i++) {
    initialRowStart[i] = initialRowStart[i - 1] + rowSize[i - 1];
  }

  const rowStart = [...initialRowStart];
  const resultSnapshot: (SparseTriple | null)[] = new Array(triples.length).fill(null);
  const steps: FastTransposeStep[] = [];

  triples.forEach((t, idx) => {
    const targetIdx = rowStart[t.col];
    resultSnapshot[targetIdx] = { row: t.col, col: t.row, val: t.val };
    rowStart[t.col]++;
    steps.push({
      sourceIdx: idx,
      triple: t,
      targetIdx,
      rowStartAfter: [...rowStart],
      resultSnapshot: [...resultSnapshot],
      desc: `扫描 a.data[${idx}]=(${t.row},${t.col},${t.val})：列号 c=${t.col}，查 rowStart[${t.col}]=${targetIdx} ⇒ 写入 b.data[${targetIdx}]=(${t.col},${t.row},${t.val})，随后 rowStart[${t.col}] 自增为 ${rowStart[t.col]}。`,
    });
  });

  return {
    rows,
    cols,
    triples,
    rowSize,
    initialRowStart,
    steps,
    finalResult: resultSnapshot.filter((x): x is SparseTriple => x !== null),
  };
}

// ==================== 6. Merge Sort & Shell Sort Bar-Chart Engines ====================

export interface MergeSortStep {
  arr: number[];
  activeRange: [number, number];
  mid?: number;
  mergedIndices: number[];
  phase: 'init' | 'split' | 'merge' | 'done';
  desc: string;
}

export function simulateMergeSort(input: number[]): MergeSortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: MergeSortStep[] = [
    {
      arr: [...arr],
      activeRange: [0, n - 1],
      mergedIndices: [],
      phase: 'init',
      desc: `初始序列 [${arr.join(', ')}]，采用自顶向下二路归并（分治合并），时间复杂度恒为 $O(n\\log_2 n)$ 且稳定。`,
    },
  ];

  function mergeSort(l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    steps.push({
      arr: [...arr],
      activeRange: [l, r],
      mid,
      mergedIndices: [],
      phase: 'split',
      desc: `划分区间 $[${l}, ${r}]$ 为左半 $[${l}, ${mid}]$ 与右半 $[${mid + 1}, ${r}]$。`,
    });
    mergeSort(l, mid);
    mergeSort(mid + 1, r);

    const temp: number[] = [];
    let i = l;
    let j = mid + 1;
    while (i <= mid && j <= r) {
      if (arr[i] <= arr[j]) temp.push(arr[i++]);
      else temp.push(arr[j++]);
    }
    while (i <= mid) temp.push(arr[i++]);
    while (j <= r) temp.push(arr[j++]);

    const mergedIndices: number[] = [];
    for (let k = 0; k < temp.length; k++) {
      arr[l + k] = temp[k];
      mergedIndices.push(l + k);
    }

    steps.push({
      arr: [...arr],
      activeRange: [l, r],
      mid,
      mergedIndices,
      phase: 'merge',
      desc: `归并有序段 $[${l}..${mid}]$ 与 $[${mid + 1}..${r}]$，写回区间 $[${l}..${r}]$ 得到 $[${temp.join(', ')}]$。`,
    });
  }

  mergeSort(0, n - 1);
  steps.push({
    arr: [...arr],
    activeRange: [0, n - 1],
    mergedIndices: arr.map((_, i) => i),
    phase: 'done',
    desc: `二路归并排序全部完成！有序序列：[${arr.join(', ')}]。`,
  });

  return steps;
}

export interface ShellSortStep {
  arr: number[];
  gap: number;
  groupIndices: number[];
  movedIndices: number[];
  phase: 'init' | 'pass' | 'swap' | 'done';
  desc: string;
}

export function simulateShellSort(input: number[], customGaps?: number[]): ShellSortStep[] {
  const arr = [...input];
  const n = arr.length;
  const gaps =
    customGaps && customGaps.length > 0
      ? customGaps
      : (() => {
          const g: number[] = [];
          for (let d = Math.floor(n / 2); d >= 1; d = Math.floor(d / 2)) g.push(d);
          return g;
        })();

  const steps: ShellSortStep[] = [
    {
      arr: [...arr],
      gap: gaps[0] ?? 1,
      groupIndices: [],
      movedIndices: [],
      phase: 'init',
      desc: `初始序列 [${arr.join(', ')}]，增量序列 $d = [${gaps.join(', ')}]$。每趟将相距 $d$ 的子序列做直接插入排序。`,
    },
  ];

  for (const gap of gaps) {
    steps.push({
      arr: [...arr],
      gap,
      groupIndices: arr.map((_, i) => i).filter((i) => i % gap === 0),
      movedIndices: [],
      phase: 'pass',
      desc: `开始增量 $d = ${gap}$ 趟：将下标模 ${gap} 同余的元素分为一组分别执行插入排序。`,
    });

    for (let i = gap; i < n; i++) {
      const temp = arr[i];
      let j = i;
      const groupIndices: number[] = [];
      for (let idx = i % gap; idx < n; idx += gap) groupIndices.push(idx);
      let moved = false;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap];
        j -= gap;
        moved = true;
      }
      arr[j] = temp;
      if (moved) {
        steps.push({
          arr: [...arr],
          gap,
          groupIndices,
          movedIndices: [j, i],
          phase: 'swap',
          desc: `增量 $d = ${gap}$：元素 ${temp} 在同组内前移插入下标 ${j}（原下标 ${i}）。`,
        });
      }
    }
  }

  steps.push({
    arr: [...arr],
    gap: 1,
    groupIndices: arr.map((_, i) => i),
    movedIndices: arr.map((_, i) => i),
    phase: 'done',
    desc: `希尔排序完成（$d=1$ 结束）！有序序列：[${arr.join(', ')}]。注意跳跃移动可能破坏相等元素相对次序（不稳定）。`,
  });

  return steps;
}

// ==================== 7. Binary Tree Traversal & Huffman Build Engines ====================

export interface StaticTreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  left?: string;
  right?: string;
}

export const GUIDE_BINARY_TREE: Record<string, StaticTreeNode> = {
  A: { id: 'A', label: 'A', x: 260, y: 40, left: 'B', right: 'C' },
  B: { id: 'B', label: 'B', x: 140, y: 120, left: 'D', right: 'E' },
  C: { id: 'C', label: 'C', x: 380, y: 120, left: 'F', right: 'G' },
  D: { id: 'D', label: 'D', x: 80, y: 205 },
  E: { id: 'E', label: 'E', x: 200, y: 205 },
  F: { id: 'F', label: 'F', x: 320, y: 205 },
  G: { id: 'G', label: 'G', x: 440, y: 205 },
};

export interface TreeTraversalStep {
  activeNode: string | null;
  visited: string[];
  containerLabel: string;
  containerItems: string[];
  desc: string;
}

export function simulateBinaryTreeTraversal(order: 'pre' | 'in' | 'post' | 'level'): TreeTraversalStep[] {
  const steps: TreeTraversalStep[] = [];
  const visited: string[] = [];

  if (order === 'level') {
    const queue: string[] = ['A'];
    steps.push({
      activeNode: null,
      visited: [],
      containerLabel: '辅助队列 Queue',
      containerItems: [...queue],
      desc: '层序遍历初始化：根结点 A 入队，遵循先进先出（FIFO）按层推进。',
    });
    while (queue.length > 0) {
      const cur = queue.shift()!;
      visited.push(cur);
      const node = GUIDE_BINARY_TREE[cur];
      const pushed: string[] = [];
      if (node.left) {
        queue.push(node.left);
        pushed.push(node.left);
      }
      if (node.right) {
        queue.push(node.right);
        pushed.push(node.right);
      }
      steps.push({
        activeNode: cur,
        visited: [...visited],
        containerLabel: '辅助队列 Queue',
        containerItems: [...queue],
        desc: `队头 ${cur} 出队并访问${pushed.length > 0 ? `，将其子结点 ${pushed.join(', ')} 依次入队` : '（叶结点无孩子入队）'}。`,
      });
    }
    return steps;
  }

  const stackTrace: string[] = [];
  const orderNames = { pre: '先序（根-左-右）', in: '中序（左-根-右）', post: '后序（左-右-根）' };
  steps.push({
    activeNode: null,
    visited: [],
    containerLabel: '递归调用栈 Stack',
    containerItems: [],
    desc: `开始 ${orderNames[order]} 遍历，从根结点 A 出发递归深入。`,
  });

  function dfs(id?: string) {
    if (!id) return;
    const node = GUIDE_BINARY_TREE[id];
    stackTrace.push(id);

    if (order === 'pre') {
      visited.push(id);
      steps.push({
        activeNode: id,
        visited: [...visited],
        containerLabel: '递归调用栈 Stack',
        containerItems: [...stackTrace],
        desc: `【先序访问】刚进入结点 ${id} 立刻输出 ${id}，接下来递归访问左子树 ${node.left ?? '∅'} 与右子树 ${node.right ?? '∅'}。`,
      });
      dfs(node.left);
      dfs(node.right);
    } else if (order === 'in') {
      steps.push({
        activeNode: id,
        visited: [...visited],
        containerLabel: '递归调用栈 Stack',
        containerItems: [...stackTrace],
        desc: `深入结点 ${id}，暂不输出，优先一路向左探访左子树 ${node.left ?? '∅'}。`,
      });
      dfs(node.left);
      visited.push(id);
      steps.push({
        activeNode: id,
        visited: [...visited],
        containerLabel: '递归调用栈 Stack',
        containerItems: [...stackTrace],
        desc: `【中序访问】结点 ${id} 的左子树已遍历完毕，输出 ${id}，再转向右子树 ${node.right ?? '∅'}。`,
      });
      dfs(node.right);
    } else {
      steps.push({
        activeNode: id,
        visited: [...visited],
        containerLabel: '递归调用栈 Stack',
        containerItems: [...stackTrace],
        desc: `深入结点 ${id}，后序必须等待左、右子树全部回溯后再输出 ${id}。`,
      });
      dfs(node.left);
      dfs(node.right);
      visited.push(id);
      steps.push({
        activeNode: id,
        visited: [...visited],
        containerLabel: '递归调用栈 Stack',
        containerItems: [...stackTrace],
        desc: `【后序访问】结点 ${id} 的左右子树均已完成，回溯输出 ${id}！`,
      });
    }
    stackTrace.pop();
  }

  dfs('A');
  steps.push({
    activeNode: null,
    visited: [...visited],
    containerLabel: '递归调用栈 Stack',
    containerItems: [],
    desc: `${orderNames[order]} 遍历完成！最终序列：${visited.join(' → ')}。`,
  });

  return steps;
}

export interface HuffmanTreeNode {
  id: string;
  label: string;
  weight: number;
  isLeaf: boolean;
  left?: HuffmanTreeNode;
  right?: HuffmanTreeNode;
}

export interface HuffmanLayoutNode {
  id: string;
  label: string;
  weight: number;
  isLeaf: boolean;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
  edgeBit?: '0' | '1';
  highlight?: 'picked' | 'merged' | 'normal';
}

export interface HuffmanStep {
  forestRoots: HuffmanTreeNode[];
  nodes: HuffmanLayoutNode[];
  pickedIds: string[];
  mergedId?: string;
  wplSoFar: number;
  codes: { label: string; weight: number; code: string }[];
  desc: string;
}

function layoutHuffmanForest(
  roots: HuffmanTreeNode[],
  pickedIds: string[],
  mergedId?: string
): HuffmanLayoutNode[] {
  const result: HuffmanLayoutNode[] = [];
  const totalWidth = 540;
  const count = Math.max(1, roots.length);
  const slotWidth = totalWidth / count;

  roots.forEach((root, idx) => {
    const leftB = 10 + idx * slotWidth;
    const rightB = 10 + (idx + 1) * slotWidth;

    function place(
      node: HuffmanTreeNode,
      depth: number,
      l: number,
      r: number,
      px?: number,
      py?: number,
      edgeBit?: '0' | '1'
    ) {
      const x = (l + r) / 2;
      const y = 34 + depth * 58;
      let highlight: HuffmanLayoutNode['highlight'] = 'normal';
      if (node.id === mergedId) highlight = 'merged';
      else if (pickedIds.includes(node.id)) highlight = 'picked';

      result.push({
        id: node.id,
        label: node.label,
        weight: node.weight,
        isLeaf: node.isLeaf,
        x,
        y,
        parentX: px,
        parentY: py,
        edgeBit,
        highlight,
      });

      if (node.left) place(node.left, depth + 1, l, x, x, y, '0');
      if (node.right) place(node.right, depth + 1, x, r, x, y, '1');
    }

    place(root, 0, leftB, rightB);
  });

  return result;
}

function extractHuffmanCodes(root: HuffmanTreeNode): { label: string; weight: number; code: string }[] {
  const out: { label: string; weight: number; code: string }[] = [];
  function dfs(n: HuffmanTreeNode, prefix: string) {
    if (n.isLeaf) {
      out.push({ label: n.label, weight: n.weight, code: prefix || '0' });
      return;
    }
    if (n.left) dfs(n.left, prefix + '0');
    if (n.right) dfs(n.right, prefix + '1');
  }
  dfs(root, '');
  return out.sort((a, b) => a.label.localeCompare(b.label));
}

export function simulateHuffmanBuild(items: { label: string; weight: number }[]): HuffmanStep[] {
  let forest: HuffmanTreeNode[] = items.map((it, idx) => ({
    id: `leaf-${idx}`,
    label: it.label,
    weight: it.weight,
    isLeaf: true,
  }));

  const steps: HuffmanStep[] = [
    {
      forestRoots: [...forest],
      nodes: layoutHuffmanForest(forest, []),
      pickedIds: [],
      wplSoFar: 0,
      codes: [],
      desc: `初始化 ${forest.length} 棵单结点树森林：${forest.map((f) => `${f.label}(${f.weight})`).join('、')}。每次贪心选取权值最小的两棵合并。`,
    },
  ];

  let wplSoFar = 0;
  let mergeCounter = 1;

  while (forest.length > 1) {
    forest.sort((a, b) => a.weight - b.weight);
    const first = forest[0];
    const second = forest[1];

    steps.push({
      forestRoots: [...forest],
      nodes: layoutHuffmanForest(forest, [first.id, second.id]),
      pickedIds: [first.id, second.id],
      wplSoFar,
      codes: [],
      desc: `第 ${mergeCounter} 次合并选点：当前最小两权值为 ${first.label}(${first.weight}) 与 ${second.label}(${second.weight})。`,
    });

    const mergedWeight = first.weight + second.weight;
    wplSoFar += mergedWeight;
    const mergedNode: HuffmanTreeNode = {
      id: `merge-${mergeCounter}`,
      label: `M${mergeCounter}`,
      weight: mergedWeight,
      isLeaf: false,
      left: first,
      right: second,
    };

    forest = [mergedNode, ...forest.slice(2)].sort((a, b) => a.weight - b.weight);
    const isFinal = forest.length === 1;

    steps.push({
      forestRoots: [...forest],
      nodes: layoutHuffmanForest(forest, [], mergedNode.id),
      pickedIds: [],
      mergedId: mergedNode.id,
      wplSoFar,
      codes: isFinal ? extractHuffmanCodes(forest[0]) : [],
      desc: isFinal
        ? `合并得到最终哈夫曼树根（权值 ${mergedWeight}）！所有非叶结点权值和 $WPL = ${wplSoFar}$，左枝标 0、右枝标 1 得到无前缀冲突编码。`
        : `合成新父结点（权值 ${first.weight} + ${second.weight} = ${mergedWeight}），放回森林继续排序（累计非叶权值和 = ${wplSoFar}）。`,
    });

    mergeCounter++;
  }

  return steps;
}

// ==================== 8. Graph DFS/BFS & Prim/Kruskal MST Engines (Textbook Fig 11.26) ====================

export interface Fig1126Node {
  id: number;
  x: number;
  y: number;
}

export interface Fig1126Edge {
  u: number;
  v: number;
  w: number;
}

export const FIG1126_NODES: Fig1126Node[] = [
  { id: 1, x: 85, y: 120 },
  { id: 2, x: 225, y: 45 },
  { id: 3, x: 395, y: 45 },
  { id: 4, x: 225, y: 195 },
  { id: 5, x: 395, y: 195 },
  { id: 6, x: 145, y: 245 },
];

export const FIG1126_EDGES: Fig1126Edge[] = [
  { u: 1, v: 2, w: 10 },
  { u: 1, v: 4, w: 20 },
  { u: 1, v: 6, w: 2 },
  { u: 2, v: 3, w: 3 },
  { u: 2, v: 4, w: 5 },
  { u: 3, v: 5, w: 15 },
  { u: 4, v: 5, w: 11 },
  { u: 4, v: 6, w: 10 },
  { u: 5, v: 6, w: 3 },
];

export interface GraphTraverseStep {
  currentNode: number | null;
  visited: number[];
  frontierLabel: string;
  frontier: number[];
  treeEdges: [number, number][];
  desc: string;
}

export function simulateGraphDfsBfs(mode: 'dfs' | 'bfs', start = 1): GraphTraverseStep[] {
  const adj: Record<number, number[]> = {};
  FIG1126_NODES.forEach((n) => (adj[n.id] = []));
  FIG1126_EDGES.forEach((e) => {
    adj[e.u].push(e.v);
    adj[e.v].push(e.u);
  });
  Object.keys(adj).forEach((k) => adj[Number(k)].sort((a, b) => a - b));

  const steps: GraphTraverseStep[] = [];
  const visited: number[] = [];
  const treeEdges: [number, number][] = [];

  if (mode === 'bfs') {
    const seen = new Set<number>([start]);
    const queue: number[] = [start];
    steps.push({
      currentNode: null,
      visited: [],
      frontierLabel: '辅助队列 Queue',
      frontier: [...queue],
      treeEdges: [],
      desc: `BFS 从顶点 ${start} 出发：标记 ${start} 已发现并入队，按距起点边数由近及远逐层扩展。`,
    });

    while (queue.length > 0) {
      const u = queue.shift()!;
      visited.push(u);
      const newlyDiscovered: number[] = [];
      for (const v of adj[u]) {
        if (!seen.has(v)) {
          seen.add(v);
          queue.push(v);
          treeEdges.push([u, v]);
          newlyDiscovered.push(v);
        }
      }
      steps.push({
        currentNode: u,
        visited: [...visited],
        frontierLabel: '辅助队列 Queue',
        frontier: [...queue],
        treeEdges: [...treeEdges],
        desc: `顶点 ${u} 出队并访问${newlyDiscovered.length > 0 ? `，发现未访问邻接点 {${newlyDiscovered.join(', ')}} 入队` : '，所有邻接点均已访问'}。`,
      });
    }
    return steps;
  }

  // DFS
  const seen = new Set<number>();
  const callStack: number[] = [];
  steps.push({
    currentNode: null,
    visited: [],
    frontierLabel: 'DFS 递归栈 Stack',
    frontier: [],
    treeEdges: [],
    desc: `DFS 从顶点 ${start} 出发：沿最小编号未访问邻接点一条路走到底，无路可走时回溯。`,
  });

  function dfs(u: number, parent?: number) {
    seen.add(u);
    visited.push(u);
    callStack.push(u);
    if (parent !== undefined) treeEdges.push([parent, u]);
    steps.push({
      currentNode: u,
      visited: [...visited],
      frontierLabel: 'DFS 递归栈 Stack',
      frontier: [...callStack],
      treeEdges: [...treeEdges],
      desc: `访问顶点 ${u}（入栈），检查其邻接表 [${adj[u].join(', ')}] 中尚未访问的顶点。`,
    });
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        dfs(v, u);
      }
    }
    callStack.pop();
    steps.push({
      currentNode: callStack.length > 0 ? callStack[callStack.length - 1] : null,
      visited: [...visited],
      frontierLabel: 'DFS 递归栈 Stack',
      frontier: [...callStack],
      treeEdges: [...treeEdges],
      desc: `顶点 ${u} 的所有邻接点均已探索完毕，${u} 退栈回溯${callStack.length > 0 ? `至顶点 ${callStack[callStack.length - 1]}` : '（搜索结束）'}。`,
    });
  }

  dfs(start);
  return steps;
}

export interface MstStep {
  selectedNodes: number[];
  selectedEdges: Fig1126Edge[];
  candidateEdge?: Fig1126Edge;
  rejectedEdge?: Fig1126Edge;
  totalWeight: number;
  componentsLabel?: string;
  desc: string;
}

export function simulateMst(mode: 'prim' | 'kruskal'): MstStep[] {
  const steps: MstStep[] = [];

  if (mode === 'prim') {
    const inMst = new Set<number>([1]);
    const selectedEdges: Fig1126Edge[] = [];
    let totalWeight = 0;

    steps.push({
      selectedNodes: [1],
      selectedEdges: [],
      totalWeight: 0,
      desc: 'Prim（加点法）从顶点 1 出发：$U = \\{1\\}$。每轮选择横跨 $U$ 与 $V-U$ 的最小权安全边。',
    });

    while (inMst.size < FIG1126_NODES.length) {
      let best: Fig1126Edge | null = null;
      for (const e of FIG1126_EDGES) {
        const uIn = inMst.has(e.u);
        const vIn = inMst.has(e.v);
        if (uIn !== vIn) {
          if (!best || e.w < best.w) best = e;
        }
      }
      if (!best) break;
      const newNode = inMst.has(best.u) ? best.v : best.u;
      inMst.add(newNode);
      selectedEdges.push(best);
      totalWeight += best.w;

      steps.push({
        selectedNodes: Array.from(inMst).sort((a, b) => a - b),
        selectedEdges: [...selectedEdges],
        candidateEdge: best,
        totalWeight,
        desc: `选取横跨割集的最小权边 $(${best.u}, ${best.v}) = ${best.w}$，将顶点 ${newNode} 并入集合 $U$（当前总权值 = ${totalWeight}）。`,
      });
    }

    steps.push({
      selectedNodes: [1, 2, 3, 4, 5, 6],
      selectedEdges: [...selectedEdges],
      totalWeight,
      desc: `Prim 算法结束！已收入 $n-1 = 5$ 条边，最小生成树总权值 $= ${totalWeight}$。`,
    });

    return steps;
  }

  // Kruskal
  const sorted = [...FIG1126_EDGES].sort((a, b) => a.w - b.w || a.u - b.u);
  const parent: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 };
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const formatGroups = () => {
    const groups: Record<number, number[]> = {};
    for (let i = 1; i <= 6; i++) {
      const r = find(i);
      if (!groups[r]) groups[r] = [];
      groups[r].push(i);
    }
    return Object.values(groups)
      .map((g) => `{${g.join(',')}}`)
      .join('  ');
  };

  const selectedEdges: Fig1126Edge[] = [];
  const selectedNodesSet = new Set<number>();
  let totalWeight = 0;

  steps.push({
    selectedNodes: [],
    selectedEdges: [],
    totalWeight: 0,
    componentsLabel: formatGroups(),
    desc: 'Kruskal（加边法）：先将全部 9 条边按权值从小到大排序，利用并查集判断加边是否成环。',
  });

  for (const e of sorted) {
    if (selectedEdges.length === FIG1126_NODES.length - 1) break;
    const ru = find(e.u);
    const rv = find(e.v);
    if (ru !== rv) {
      parent[ru] = rv;
      selectedEdges.push(e);
      selectedNodesSet.add(e.u);
      selectedNodesSet.add(e.v);
      totalWeight += e.w;
      steps.push({
        selectedNodes: Array.from(selectedNodesSet).sort((a, b) => a - b),
        selectedEdges: [...selectedEdges],
        candidateEdge: e,
        totalWeight,
        componentsLabel: formatGroups(),
        desc: `考察边 $(${e.u}, ${e.v}) = ${e.w}$：两端分属不同连通分量，无环！采纳该边并合并集合（累计权值 = ${totalWeight}）。`,
      });
    } else {
      steps.push({
        selectedNodes: Array.from(selectedNodesSet).sort((a, b) => a - b),
        selectedEdges: [...selectedEdges],
        rejectedEdge: e,
        totalWeight,
        componentsLabel: formatGroups(),
        desc: `考察边 $(${e.u}, ${e.v}) = ${e.w}$：两端已在同一并查集内，加入将形成回路，果断舍弃！`,
      });
    }
  }

  steps.push({
    selectedNodes: [1, 2, 3, 4, 5, 6],
    selectedEdges: [...selectedEdges],
    totalWeight,
    componentsLabel: formatGroups(),
    desc: `Kruskal 选满 $n-1 = 5$ 条边停止！所有顶点已连通，最小生成树总权值 $= ${totalWeight}$。`,
  });

  return steps;
}

