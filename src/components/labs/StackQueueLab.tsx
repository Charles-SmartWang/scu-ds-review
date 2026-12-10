import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PlaybackBar } from '../PlaybackBar';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface StackQueueLabProps {
  onComplete: () => void;
}

interface InfixStep {
  token: string;
  scanned: number;
  stack: string[];
  output: string[];
  maxDepth: number;
  desc: string;
}

const TOKENS = ['(', 'a', '+', 'b', ')', '*', 'c', '-', '(', 'd', '-', 'e', ')', '/', 'f'];

const INFIX_STEPS: InfixStep[] = [
  { token: '开始', scanned: -1, stack: [], output: [], maxDepth: 0, desc: '中缀式 (a+b)*c-(d-e)/f 转后缀：操作数直接输出，运算符按优先级入栈。' },
  { token: '(', scanned: 0, stack: ['('], output: [], maxDepth: 1, desc: '读入 "("：左括号直接压栈，当前栈深 1。' },
  { token: 'a', scanned: 1, stack: ['('], output: ['a'], maxDepth: 1, desc: '读入操作数 a：直接输出至后缀序列。' },
  { token: '+', scanned: 2, stack: ['(', '+'], output: ['a'], maxDepth: 2, desc: '读入 "+"：栈顶为 "("，"+" 直接入栈，当前栈深 2。' },
  { token: 'b', scanned: 3, stack: ['(', '+'], output: ['a', 'b'], maxDepth: 2, desc: '读入操作数 b：直接输出。' },
  { token: ')', scanned: 4, stack: [], output: ['a', 'b', '+'], maxDepth: 2, desc: '读入 ")"：弹出 "+" 输出，并抵消栈顶 "("（括号不输出）。' },
  { token: '*', scanned: 5, stack: ['*'], output: ['a', 'b', '+'], maxDepth: 2, desc: '读入 "*"：栈空直接入栈。' },
  { token: 'c', scanned: 6, stack: ['*'], output: ['a', 'b', '+', 'c'], maxDepth: 2, desc: '读入操作数 c：直接输出。' },
  { token: '-', scanned: 7, stack: ['-'], output: ['a', 'b', '+', 'c', '*'], maxDepth: 2, desc: '读入 "-"：优先级低于栈顶 "*"，先弹 "*" 输出，再压入 "-"。' },
  { token: '(', scanned: 8, stack: ['-', '('], output: ['a', 'b', '+', 'c', '*'], maxDepth: 2, desc: '读入 "("：直接入栈，当前栈深 2。' },
  { token: 'd', scanned: 9, stack: ['-', '('], output: ['a', 'b', '+', 'c', '*', 'd'], maxDepth: 2, desc: '读入操作数 d：直接输出。' },
  { token: '-', scanned: 10, stack: ['-', '(', '-'], output: ['a', 'b', '+', 'c', '*', 'd'], maxDepth: 3, desc: '读入 "-"：栈顶为 "("，压栈后栈内为 [-, (, -]，达到最大深度 3！' },
  { token: 'e', scanned: 11, stack: ['-', '(', '-'], output: ['a', 'b', '+', 'c', '*', 'd', 'e'], maxDepth: 3, desc: '读入操作数 e：直接输出。' },
  { token: ')', scanned: 12, stack: ['-'], output: ['a', 'b', '+', 'c', '*', 'd', 'e', '-'], maxDepth: 3, desc: '读入 ")"：弹出 "-" 输出并抵消 "("。' },
  { token: '/', scanned: 13, stack: ['-', '/'], output: ['a', 'b', '+', 'c', '*', 'd', 'e', '-'], maxDepth: 3, desc: '读入 "/"：优先级高于栈顶 "-"，直接入栈。' },
  { token: 'f', scanned: 14, stack: ['-', '/'], output: ['a', 'b', '+', 'c', '*', 'd', 'e', '-', 'f'], maxDepth: 3, desc: '读入操作数 f：直接输出。' },
  { token: '结束', scanned: 15, stack: [], output: ['a', 'b', '+', 'c', '*', 'd', 'e', '-', 'f', '/', '-'], maxDepth: 3, desc: '扫描结束，依次弹出 "/" 与 "-"！最终后缀式：a b + c * d e - f / -，最大栈深 = 3。' },
];

const QUEUE_M = 6;

export const StackQueueLab: React.FC<StackQueueLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [mode, setMode] = useState<'infix' | 'queue'>('infix');
  const [stepIdx, setStepIdx] = useState(0);

  // Interactive circular queue state (M=6, holds up to 5 elements)
  const [slots, setSlots] = useState<(string | null)[]>(['A', 'B', 'C', null, null, null]);
  const [front, setFront] = useState(0);
  const [rear, setRear] = useState(3);
  const [nextCharCode, setNextCharCode] = useState(68); // 'D'
  const [queueLog, setQueueLog] = useState('初始入队 A, B, C：front=0, rear=3, 长度=(3-0+6)%6=3。');

  const qLen = (rear - front + QUEUE_M) % QUEUE_M;
  const isFull = (rear + 1) % QUEUE_M === front;
  const isEmpty = front === rear;

  const enqueue = () => {
    if (isFull) {
      setQueueLog(`触发队满溢出！(rear+1)%${QUEUE_M} = ${(rear + 1) % QUEUE_M} == front，牺牲 1 个单元，最多存 ${QUEUE_M - 1} 个元素。`);
      return;
    }
    const ch = String.fromCharCode(nextCharCode);
    const nextSlots = [...slots];
    nextSlots[rear] = ch;
    const nextRear = (rear + 1) % QUEUE_M;
    setSlots(nextSlots);
    setRear(nextRear);
    setNextCharCode((c) => (c >= 90 ? 65 : c + 1));
    setQueueLog(`入队 '${ch}' 至下标 ${rear}，rear = (${rear}+1)%${QUEUE_M} = ${nextRear}，当前长度 = ${(nextRear - front + QUEUE_M) % QUEUE_M}。`);
    onComplete();
  };

  const dequeue = () => {
    if (isEmpty) {
      setQueueLog('队空（front == rear），无法继续出队！');
      return;
    }
    const removed = slots[front];
    const nextSlots = [...slots];
    nextSlots[front] = null;
    const nextFront = (front + 1) % QUEUE_M;
    setSlots(nextSlots);
    setFront(nextFront);
    setQueueLog(`队头 '${removed}' 从下标 ${front} 出队，front = (${front}+1)%${QUEUE_M} = ${nextFront}，当前长度 = ${(rear - nextFront + QUEUE_M) % QUEUE_M}。`);
    onComplete();
  };

  const resetQueue = () => {
    setSlots(['A', 'B', 'C', null, null, null]);
    setFront(0);
    setRear(3);
    setNextCharCode(68);
    setQueueLog('已重置循环队列（M=6）：front=0, rear=3。');
  };

  const st = INFIX_STEPS[Math.min(stepIdx, INFIX_STEPS.length - 1)];

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1 p-1 bg-[#EEF5FB] rounded-xl">
        <button
          type="button"
          onClick={() => {
            setMode('infix');
            setStepIdx(0);
          }}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'infix' ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ① 中缀转后缀（栈深追踪）
        </button>
        <button
          type="button"
          onClick={() => setMode('queue')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'queue' ? 'bg-white text-[#D35400] shadow-xs' : 'text-[#5D6D7E]'
          }`}
        >
          ② 循环队列（M=6 环绕演练）
        </button>
      </div>

      {mode === 'infix' ? (
        <div className="space-y-3">
          <PlaybackBar
            totalSteps={INFIX_STEPS.length}
            currentStep={stepIdx}
            onChangeStep={setStepIdx}
            onReachEnd={onComplete}
            baseIntervalMs={900}
            label="表达式扫描进度"
          />

          <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
            <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 space-y-3">
              {/* Input tokens */}
              <div>
                <div className="text-[11px] font-semibold text-[#5D6D7E] mb-1.5">中缀表达式扫描</div>
                <div className="flex flex-wrap gap-1 font-mono text-xs">
                  {TOKENS.map((t, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-7 rounded flex items-center justify-center font-bold border transition-all ${
                        idx === st.scanned
                          ? 'bg-[#D35400] text-white border-[#D35400] scale-110'
                          : idx < st.scanned
                            ? 'bg-[#E2E8F0] text-[#94A3B8] border-[#CBD5E1]'
                            : 'bg-white text-[#1B4F72] border-[#C5D6E8]'
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Operator Stack & Output */}
              <div className="grid grid-cols-1 @[420px]:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
                <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-3">
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-semibold text-[#D35400]">运算符栈（栈顶在右）</span>
                    <span className="font-mono text-[#5D6D7E] tabular-nums">峰值深度: {st.maxDepth}</span>
                  </div>
                  <div className="min-h-[34px] flex items-center gap-1.5 font-mono">
                    <span className="text-[10px] text-[#94A3B8]">底[</span>
                    {st.stack.length === 0 ? (
                      <span className="text-[11px] text-[#94A3B8] font-sans">空栈</span>
                    ) : (
                      st.stack.map((op, i) => (
                        <motion.span
                          key={`${op}-${i}`}
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="px-2 py-1 rounded bg-[#FEF5EC] border border-[#D35400] text-[#D35400] text-xs font-bold"
                        >
                          {op}
                        </motion.span>
                      ))
                    )}
                    <span className="text-[10px] text-[#94A3B8]">]顶</span>
                  </div>
                </div>

                <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-3">
                  <div className="text-[11px] font-semibold text-[#059669] mb-2">后缀表达式输出</div>
                  <div className="min-h-[34px] flex flex-wrap items-center gap-1 font-mono text-xs font-bold text-[#065F46]">
                    {st.output.length === 0 ? (
                      <span className="text-[11px] text-[#94A3B8] font-sans font-normal">等待输出…</span>
                    ) : (
                      st.output.map((tok, i) => (
                        <span
                          key={`${tok}-${i}`}
                          className="px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0]"
                        >
                          {tok}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-[#EEF5FB] border border-[#C5D6E8] px-3.5 py-3 text-xs sm:text-[13px] text-[#1B4F72] leading-relaxed">
                {st.desc}
              </div>
              <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 text-xs text-[#475569] space-y-1.5">
                <div className="font-semibold text-[#1B4F72]">入栈出栈优先级口诀</div>
                <p>• 操作数直接输出；左括号 &quot;(&quot; 直接入栈。</p>
                <p>• 运算符：若栈顶优先级 ≥ 当前，先弹栈输出再入栈。</p>
                <p>• 右括号 &quot;)&quot;：连续弹栈输出直至匹配并抵消 &quot;(&quot;。</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={getWideSplitClass(isExpanded, 'gap-3.5')}>
          <div className="rounded-xl border border-[#DCE6F1] bg-white p-4 flex flex-col items-center">
            <svg
              viewBox="0 0 320 215"
              className={`w-full h-auto ${isExpanded ? 'max-w-[420px]' : 'max-w-[310px]'}`}
            >
              <circle cx="160" cy="108" r="68" fill="none" stroke="#CBD5E1" strokeWidth="2" />
              {slots.map((val, idx) => {
                const angle = (-90 + idx * 60) * (Math.PI / 180);
                const cx = 160 + 68 * Math.cos(angle);
                const cy = 108 + 68 * Math.sin(angle);
                const lx = 160 + 96 * Math.cos(angle);
                const ly = 108 + 96 * Math.sin(angle);
                const isFront = idx === front;
                const isRear = idx === rear;
                const isSacrificed = isFull && isRear;

                return (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="18"
                      fill={
                        val
                          ? '#EEF5FB'
                          : isSacrificed
                            ? '#FEF2F2'
                            : '#FFFFFF'
                      }
                      stroke={
                        isFront && isRear
                          ? '#059669'
                          : isFront
                            ? '#1B4F72'
                            : isRear
                              ? '#D35400'
                              : '#94A3B8'
                      }
                      strokeWidth={isFront || isRear ? 2.5 : 1.4}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill={val ? '#1B4F72' : isSacrificed ? '#DC2626' : '#94A3B8'}
                      fontFamily="monospace"
                    >
                      {val ?? (isSacrificed ? '空' : '·')}
                    </text>
                    <text
                      x={lx}
                      y={ly + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isFront ? '#1B4F72' : isRear ? '#D35400' : '#64748B'}
                      fontFamily="monospace"
                    >
                      [{idx}]
                      {isFront && isRear ? ' F/R' : isFront ? ' F' : isRear ? ' R' : ''}
                    </text>
                  </g>
                );
              })}
              <text x="160" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B4F72" fontFamily="monospace">
                len = {qLen} / {QUEUE_M - 1}
              </text>
              <text x="160" y="119" textAnchor="middle" fontSize="10" fill={isFull ? '#DC2626' : isEmpty ? '#059669' : '#5D6D7E'}>
                {isFull ? '队满 (牺牲一格)' : isEmpty ? '队空 (F==R)' : `F=${front}, R=${rear}`}
              </text>
            </svg>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={enqueue}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
              >
                入队 Enqueue ({String.fromCharCode(nextCharCode)})
              </button>
              <button
                type="button"
                onClick={dequeue}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D35400] text-white hover:bg-[#B54700] cursor-pointer"
              >
                出队 Dequeue
              </button>
              <button
                type="button"
                onClick={resetQueue}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DCE6F1] bg-white text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                重置
              </button>
            </div>

            <div className="rounded-xl bg-[#FEF5EC] border border-[#F5D6B8] px-3.5 py-3 text-xs sm:text-[13px] text-[#7C2D12] leading-relaxed">
              {queueLog}
            </div>

            <div className="rounded-xl border border-[#DCE6F1] bg-white p-3.5 text-xs font-mono text-[#334155] space-y-1.5 tabular-nums">
              <div className="font-sans font-semibold text-[#1B4F72] mb-1">循环队列状态公式</div>
              <div>队空：front == rear（当前 {front} == {rear} → {isEmpty ? '是' : '否'}）</div>
              <div>队满：(rear + 1) % {QUEUE_M} == front（{(rear + 1) % QUEUE_M} == {front} → {isFull ? '是' : '否'}）</div>
              <div>队长：(rear - front + {QUEUE_M}) % {QUEUE_M} = {qLen}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
