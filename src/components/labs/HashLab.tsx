import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { simulateHashTable } from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula } from '../MathText';
import { getWideSplitClass, useDemoExpanded } from '../DemoStageContext';

interface HashLabProps {
  onComplete: () => void;
}

export const HashLab: React.FC<HashLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const [keysText, setKeysText] = useState('22, 41, 53, 46, 30, 13, 1');
  const [modP, setModP] = useState(7);
  const [tableSize, setTableSize] = useState(11);
  const [method, setMethod] = useState<'linear' | 'chain'>('linear');
  const [animStep, setAnimStep] = useState(0);

  const [succInput, setSuccInput] = useState('');
  const [unsuccInput, setUnsuccInput] = useState('');
  const [checked, setChecked] = useState(false);

  const keys = useMemo(() => {
    const parsed = keysText
      .split(/[,，\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return parsed.length > 0 ? parsed.slice(0, 10) : [22, 41, 53];
  }, [keysText]);

  const sim = useMemo(() => simulateHashTable(keys, modP, tableSize), [keys, modP, tableSize]);

  // Progressive step animation: step 0 = empty, step k (1..keys.length) = first k keys inserted
  const totalAnimSteps = keys.length + 1;
  const safeAnim = Math.min(animStep, totalAnimSteps - 1);
  const activeTrace = safeAnim > 0 ? sim.linearTraces[safeAnim - 1] : null;

  const partialLinearSlots = useMemo(() => {
    const slots: (number | null)[] = new Array(sim.tableSize).fill(null);
    for (let i = 0; i < safeAnim; i++) {
      const tr = sim.linearTraces[i];
      if (tr) slots[tr.finalSlot] = tr.key;
    }
    return slots;
  }, [sim, safeAnim]);

  const partialChains = useMemo(() => {
    const buckets: number[][] = Array.from({ length: sim.modP }, () => []);
    for (let i = 0; i < safeAnim; i++) {
      const k = keys[i];
      const h0 = ((k % sim.modP) + sim.modP) % sim.modP;
      buckets[h0].push(k);
    }
    return buckets;
  }, [keys, sim.modP, safeAnim]);

  const targetSuccNum = method === 'linear' ? sim.linearAslSuccNum : sim.chainAslSuccNum;
  const targetSuccDen = method === 'linear' ? sim.linearAslSuccDen : sim.chainAslSuccDen;
  const targetUnsuccNum = method === 'linear' ? sim.linearAslUnsuccNum : sim.chainAslUnsuccNum;
  const targetUnsuccDen = method === 'linear' ? sim.linearAslUnsuccDen : sim.chainAslUnsuccDen;

  const isFracMatch = (raw: string, num: number, den: number) => {
    const s = raw.trim().replace(/\s+/g, '');
    if (!s) return false;
    if (s === `${num}/${den}`) return true;
    const val = Number(s);
    if (Number.isFinite(val) && Math.abs(val - num / den) < 0.02) return true;
    if (s.includes('/')) {
      const [a, b] = s.split('/').map(Number);
      if (Number.isFinite(a) && Number.isFinite(b) && b !== 0 && Math.abs(a / b - num / den) < 0.001) {
        return true;
      }
    }
    return false;
  };

  const succOk = checked ? isFracMatch(succInput, targetSuccNum, targetSuccDen) : null;
  const unsuccOk = checked ? isFracMatch(unsuccInput, targetUnsuccNum, targetUnsuccDen) : null;

  return (
    <div className="space-y-5">
      {/* Parameters Bar */}
      <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EEF5FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMethod('linear');
                setChecked(false);
                setSuccInput('');
                setUnsuccInput('');
                setAnimStep(keys.length);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                method === 'linear' ? 'bg-white text-[#1B4F72] shadow-xs' : 'text-[#5D6D7E]'
              }`}
            >
              方案 A：线性探测再散列
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('chain');
                setChecked(false);
                setSuccInput('');
                setUnsuccInput('');
                setAnimStep(keys.length);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                method === 'chain' ? 'bg-white text-[#D35400] shadow-xs' : 'text-[#5D6D7E]'
              }`}
            >
              方案 B：链地址法（拉链法）
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setKeysText('22, 41, 53, 46, 30, 13, 1');
              setModP(7);
              setTableSize(11);
              setChecked(false);
              setAnimStep(0);
            }}
            className="text-xs font-medium text-[#2E86C1] hover:text-[#1B4F72] cursor-pointer"
          >
            恢复真题 8.7 原参数（mod 7, m=11）
          </button>
        </div>

        <div className="grid grid-cols-1 @[560px]:grid-cols-[1fr_110px_110px] gap-3">
          <label className="block">
            <span className="text-xs font-medium text-[#5D6D7E]">插入关键字序列</span>
            <input
              type="text"
              value={keysText}
              onChange={(e) => {
                setKeysText(e.target.value);
                setChecked(false);
                setAnimStep(0);
              }}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5D6D7E]">模数 p</span>
            <input
              type="number"
              min={3}
              max={13}
              value={modP}
              onChange={(e) => {
                setModP(Math.max(3, Math.min(13, Number(e.target.value) || 7)));
                setChecked(false);
                setAnimStep(0);
              }}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-[#5D6D7E]">表长 m</span>
            <input
              type="number"
              min={modP}
              max={15}
              value={tableSize}
              onChange={(e) => {
                setTableSize(Math.max(modP, Math.min(15, Number(e.target.value) || 11)));
                setChecked(false);
                setAnimStep(0);
              }}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-[#C5D6E8] bg-[#F8FAFC] font-mono text-sm text-[#1B4F72]"
            />
          </label>
        </div>

        <PlaybackBar
          totalSteps={totalAnimSteps}
          currentStep={safeAnim}
          onChangeStep={setAnimStep}
          onReachEnd={onComplete}
          baseIntervalMs={1000}
          label="散列表逐步插入冲突动画"
        />
      </div>

      {/* Stage & ASL Quiz */}
      <div className={getWideSplitClass(isExpanded)}>
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-5">
          {method === 'linear' ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-bold text-[#1B4F72]">
                    线性探测散列表（已插入 {safeAnim} / {keys.length}）
                  </span>
                  <span className="text-xs text-[#5D6D7E]">
                    <MathFormula tex={`H(k) = k \\bmod ${sim.modP},\\; \\alpha = \\frac{${safeAnim}}{${sim.tableSize}}`} />
                  </span>
                </div>

                {activeTrace && (
                  <div className="mb-3 rounded-lg bg-[#FEF5EC] border border-[#F5D6B8] px-3.5 py-2.5 text-xs text-[#9A3412] font-mono">
                    正在插入 <strong>{activeTrace.key}</strong>：初址 H({activeTrace.key}) = {activeTrace.initialSlot} → 探测路径 [{activeTrace.path.join(' → ')}] → 落槽 [{activeTrace.finalSlot}]（比较 {activeTrace.probes} 次）
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="bg-[#EEF5FB] text-[#1B4F72]">
                        <th className="px-2 py-2 border border-[#C5D6E8] font-sans">下标</th>
                        {partialLinearSlots.map((_, idx) => (
                          <th key={idx} className="px-2 py-2 border border-[#C5D6E8]">
                            {idx}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="px-2 py-2.5 border border-[#DCE6F1] font-sans font-semibold bg-[#F8FAFC] text-[#5D6D7E]">
                          值
                        </td>
                        {partialLinearSlots.map((v, idx) => {
                          const isJustPlaced = activeTrace && activeTrace.finalSlot === idx;
                          const isConflictSlot =
                            activeTrace &&
                            activeTrace.path.includes(idx) &&
                            activeTrace.finalSlot !== idx;
                          return (
                            <td
                              key={idx}
                              className={`px-2 py-2.5 border font-bold transition-colors ${
                                isJustPlaced
                                  ? 'bg-[#EAFAF1] border-[#059669] text-[#065F46]'
                                  : isConflictSlot
                                    ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                                    : v === null
                                      ? 'text-[#94A3B8] bg-[#F8FAFC] border-[#DCE6F1]'
                                      : 'text-[#1B4F72] bg-white border-[#DCE6F1]'
                              }`}
                            >
                              {v === null ? '空' : v}
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-1.5 text-xs font-mono">
                <div className="font-sans font-semibold text-[#1B4F72]">已插入元素探测轨迹：</div>
                {sim.linearTraces.slice(0, safeAnim).map((t, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-wrap items-center gap-2 ${
                      idx === safeAnim - 1 ? 'text-[#D35400] font-semibold' : 'text-[#334155]'
                    }`}
                  >
                    <span className="font-bold text-[#1B4F72] w-10">{t.key}</span>
                    <span>H({t.key}) = {t.initialSlot}</span>
                    <span>→ [{t.path.join(' → ')}]</span>
                    <span className={t.probes > 1 ? 'text-[#D35400] font-semibold' : 'text-[#059669]'}>
                      （{t.probes} 次）
                    </span>
                  </div>
                ))}
                {safeAnim === 0 && <div className="text-[#94A3B8] font-sans">点击上方“自动播放”或拖动滑块观看逐个插入冲突探测过程</div>}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="text-sm font-bold text-[#1B4F72]">
                链地址法桶结构（已插入 {safeAnim} / {keys.length}，尾插法）
              </div>
              <div className="space-y-2 font-mono text-xs">
                {partialChains.map((bucket, slot) => {
                  const lastKey = safeAnim > 0 ? keys[safeAnim - 1] : null;
                  const lastSlot = lastKey !== null ? ((lastKey % sim.modP) + sim.modP) % sim.modP : -1;
                  return (
                    <div key={slot} className="flex items-center gap-2">
                      <div
                        className={`w-10 py-1.5 text-center rounded border font-bold shrink-0 ${
                          slot === lastSlot
                            ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                            : 'bg-[#EEF5FB] border-[#C5D6E8] text-[#1B4F72]'
                        }`}
                      >
                        [{slot}]
                      </div>
                      <span className="text-[#94A3B8]">→</span>
                      {bucket.length === 0 ? (
                        <span className="text-[#94A3B8]">∧（空链）</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {bucket.map((val, i) => (
                            <React.Fragment key={i}>
                              <span
                                className={`px-2.5 py-1 rounded border font-bold ${
                                  slot === lastSlot && i === bucket.length - 1
                                    ? 'bg-[#EAFAF1] border-[#059669] text-[#065F46]'
                                    : 'bg-white border-[#DCE6F1] text-[#1E293B]'
                                }`}
                              >
                                {val}{' '}
                                <span className="text-[10px] font-normal text-[#5D6D7E]">({i + 1}次)</span>
                              </span>
                              {i < bucket.length - 1 && <span className="text-[#94A3B8]">→</span>}
                            </React.Fragment>
                          ))}
                          <span className="text-[#94A3B8]">→ ∧</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: ASL Self-Test */}
        <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
          <div className="text-sm font-bold text-[#1B4F72]">全表 ASL 手算自测（支持分数或小数）</div>
          <div className="space-y-3 text-xs">
            <label className="block">
              <span className="font-medium text-[#334155]">
                成功平均查找长度 <MathFormula tex="ASL_{\text{succ}}" />（分母 <MathFormula tex={`n = ${keys.length}`} />）
              </span>
              <input
                type="text"
                value={succInput}
                onChange={(e) => {
                  setSuccInput(e.target.value);
                  if (checked) setChecked(false);
                }}
                placeholder={`例如 ${targetSuccNum}/${targetSuccDen}`}
                className={`mt-1 w-full px-3 py-2 rounded-lg border font-mono text-sm ${
                  succOk === true
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : succOk === false
                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : 'border-[#C5D6E8] bg-[#F8FAFC]'
                }`}
              />
            </label>

            <label className="block">
              <span className="font-medium text-[#334155]">
                不成功平均查找长度 <MathFormula tex="ASL_{\text{unsucc}}" />（分母模数 <MathFormula tex={`p = ${sim.modP}`} />）
              </span>
              <input
                type="text"
                value={unsuccInput}
                onChange={(e) => {
                  setUnsuccInput(e.target.value);
                  if (checked) setChecked(false);
                }}
                placeholder={`例如 ${targetUnsuccNum}/${targetUnsuccDen}`}
                className={`mt-1 w-full px-3 py-2 rounded-lg border font-mono text-sm ${
                  unsuccOk === true
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                    : unsuccOk === false
                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : 'border-[#C5D6E8] bg-[#F8FAFC]'
                }`}
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                setAnimStep(keys.length);
                if (
                  isFracMatch(succInput, targetSuccNum, targetSuccDen) &&
                  isFracMatch(unsuccInput, targetUnsuccNum, targetUnsuccDen)
                ) {
                  onComplete();
                }
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
            >
              验算 ASL
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccInput(`${targetSuccNum}/${targetSuccDen}`);
                setUnsuccInput(`${targetUnsuccNum}/${targetUnsuccDen}`);
                setChecked(true);
                setAnimStep(keys.length);
                onComplete();
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] cursor-pointer"
            >
              显示公式与标准值
            </button>
          </div>

          {checked && (
            <div className="rounded-lg bg-[#EEF5FB] border border-[#C5D6E8] p-3.5 text-xs space-y-2 text-[#1E293B]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1B4F72]">
                {succOk && unsuccOk ? (
                  <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#D35400]" />
                )}
                <span>标准推导结果</span>
              </div>
              <div>
                <MathFormula
                  tex={`ASL_{\\text{succ}} = \\frac{${targetSuccNum}}{${targetSuccDen}} \\approx ${(targetSuccNum / targetSuccDen).toFixed(2)}`}
                />
              </div>
              <div>
                <MathFormula
                  tex={`ASL_{\\text{unsucc}} = \\frac{${targetUnsuccNum}}{${targetUnsuccDen}} \\approx ${(targetUnsuccNum / targetUnsuccDen).toFixed(2)}`}
                />
              </div>
              {method === 'linear' && (
                <div className="text-[11px] text-[#5D6D7E] font-mono">
                  初始地址 [0..{sim.modP - 1}] 判空探测数：
                  {sim.linearUnsuccPerSlot.map((s) => `${s.probes}`).join(' + ')} = {sim.linearAslUnsuccNum}
                </div>
              )}
              {method === 'chain' && (
                <div className="text-[11px] text-[#5D6D7E]">
                  注：按关键字比较次数口径，空链 0 次、非空链等于链长（若判空指针算 1 次则整体 +1）。
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
