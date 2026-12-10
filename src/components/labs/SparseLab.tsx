import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { simulateSparseFastTranspose, SparseTriple } from '../../utils/algoEngines';
import { PlaybackBar } from '../PlaybackBar';
import { MathFormula } from '../MathText';
import { getWideEvenClass, useDemoExpanded } from '../DemoStageContext';

interface SparseLabProps {
  onComplete: () => void;
}

const GUIDE_TRIPLES: SparseTriple[] = [
  { row: 0, col: 2, val: 11 },
  { row: 1, col: 0, val: 22 },
  { row: 1, col: 3, val: 33 },
  { row: 2, col: 2, val: 44 },
  { row: 3, col: 0, val: 55 },
];

export const SparseLab: React.FC<SparseLabProps> = ({ onComplete }) => {
  const isExpanded = useDemoExpanded();
  const sim = useMemo(() => simulateSparseFastTranspose(4, 4, GUIDE_TRIPLES), []);
  const [stepIdx, setStepIdx] = useState(0);
  const [sizeInputs, setSizeInputs] = useState<string[]>(['', '', '', '']);
  const [startInputs, setStartInputs] = useState<string[]>(['', '', '', '']);
  const [checked, setChecked] = useState(false);

  const curStep = sim.steps[Math.min(stepIdx, sim.steps.length - 1)];

  const allAuxiliaryRight =
    checked &&
    sim.rowSize.every((v, i) => sizeInputs[i].trim() === String(v)) &&
    sim.initialRowStart.every((v, i) => startInputs[i].trim() === String(v));

  return (
    <div className={getWideEvenClass(isExpanded, 'gap-4')}>
      {/* Phase 1: Interactive Fill-in for rowSize & rowStart */}
      <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#1B4F72]">
              第一步：手算辅助数组 rowSize[] 与初始 rowStart[]（4×4 讲义原题）
            </h3>
            <p className="text-xs text-[#5D6D7E] mt-0.5">
              原三元组表 a.data[0..4]：
              <span className="font-mono text-[#1B4F72]">
                {' '}
                (0,2,11), (1,0,22), (1,3,33), (2,2,44), (3,0,55)
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                const ok =
                  sim.rowSize.every((v, i) => sizeInputs[i].trim() === String(v)) &&
                  sim.initialRowStart.every((v, i) => startInputs[i].trim() === String(v));
                if (ok) onComplete();
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] cursor-pointer"
            >
              验算辅助数组
            </button>
            <button
              type="button"
              onClick={() => {
                setSizeInputs(sim.rowSize.map(String));
                setStartInputs(sim.initialRowStart.map(String));
                setChecked(true);
                onComplete();
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium border border-[#DCE6F1] text-[#334155] cursor-pointer"
            >
              填入标准值
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full max-w-xl border-collapse text-center font-mono text-sm tabular-nums">
            <thead>
              <tr className="bg-[#EEF5FB] text-[#1B4F72]">
                <th className="px-3 py-2 text-xs font-sans border border-[#C5D6E8]">原列号 col</th>
                {[0, 1, 2, 3].map((c) => (
                  <th key={c} className="px-3 py-2 border border-[#C5D6E8]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-3 py-2 text-xs font-sans font-semibold bg-[#F8FAFC] border border-[#DCE6F1] text-[#334155]">
                  rowSize[col]
                </td>
                {[0, 1, 2, 3].map((c) => {
                  const ok = checked ? sizeInputs[c].trim() === String(sim.rowSize[c]) : null;
                  return (
                    <td key={c} className="p-1.5 border border-[#DCE6F1]">
                      <input
                        type="text"
                        value={sizeInputs[c]}
                        onChange={(e) => {
                          const next = [...sizeInputs];
                          next[c] = e.target.value;
                          setSizeInputs(next);
                          if (checked) setChecked(false);
                        }}
                        placeholder="?"
                        className={`w-12 text-center py-1 rounded border font-mono text-sm ${
                          ok === true
                            ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold'
                            : ok === false
                              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] font-bold'
                              : 'border-[#C5D6E8]'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="px-3 py-2 text-xs font-sans font-semibold bg-[#F8FAFC] border border-[#DCE6F1] text-[#D35400]">
                  初始 rowStart[col]
                </td>
                {[0, 1, 2, 3].map((c) => {
                  const ok = checked ? startInputs[c].trim() === String(sim.initialRowStart[c]) : null;
                  return (
                    <td key={c} className="p-1.5 border border-[#DCE6F1]">
                      <input
                        type="text"
                        value={startInputs[c]}
                        onChange={(e) => {
                          const next = [...startInputs];
                          next[c] = e.target.value;
                          setStartInputs(next);
                          if (checked) setChecked(false);
                        }}
                        placeholder="?"
                        className={`w-12 text-center py-1 rounded border font-mono text-sm ${
                          ok === true
                            ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold'
                            : ok === false
                              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] font-bold'
                              : 'border-[#C5D6E8]'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>

        {checked && (
          <div
            className={`rounded-lg px-4 py-2.5 text-xs flex items-center gap-2 ${
              allAuxiliaryRight
                ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                : 'bg-[#FEF5EC] border border-[#F5D6B8] text-[#9A3412]'
            }`}
          >
            {allAuxiliaryRight ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" />
            )}
            <span>
              标准值：rowSize = [{sim.rowSize.join(', ')}]，初始 rowStart = [{sim.initialRowStart.join(', ')}]（递推：
              <MathFormula tex="\text{rowStart}[i] = \text{rowStart}[i-1] + \text{rowSize}[i-1]" />）。
            </span>
          </div>
        )}
      </div>

      {/* Phase 2: Step-by-step One-Pass Placement */}
      <div className="rounded-xl border border-[#DCE6F1] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#1B4F72]">
              第二步：顺序扫描一次归位动画（时间复杂度 <MathFormula tex="O(\text{Cols} + \text{Terms})" />）
            </h3>
          </div>
        </div>

        <PlaybackBar
          totalSteps={sim.steps.length}
          currentStep={stepIdx}
          onChangeStep={setStepIdx}
          onReachEnd={onComplete}
          baseIntervalMs={1150}
          label="稀疏矩阵快速转置动画进度"
        />

        <div className="grid grid-cols-1 gap-4 font-mono text-xs tabular-nums">
          <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-4 space-y-2">
            <div className="font-sans font-semibold text-[#5D6D7E]">目标转置表 b.data[0..4]</div>
            {curStep.resultSnapshot.map((item, idx) => {
              const isJustPlaced = idx === curStep.targetIdx;
              return (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded border flex items-center justify-between transition-colors ${
                    isJustPlaced
                      ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400] font-bold'
                      : item
                        ? 'bg-white border-[#C5D6E8] text-[#1B4F72]'
                        : 'bg-white border-dashed border-[#DCE6F1] text-[#94A3B8]'
                  }`}
                >
                  <span>b.data[{idx}]</span>
                  <span>{item ? `(${item.row}, ${item.col}, ${item.val})` : '待写入'}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3">
            <div className="rounded-lg bg-[#EEF5FB] border border-[#C5D6E8] p-4 font-sans text-sm text-[#1B4F72] leading-relaxed">
              {curStep.desc}
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#DCE6F1] p-4">
              <div className="font-sans font-semibold text-[#5D6D7E] mb-2">执行后 rowStart[0..3] 动态指针：</div>
              <div className="flex gap-2">
                {curStep.rowStartAfter.map((val, c) => (
                  <div
                    key={c}
                    className={`flex-1 py-2 text-center rounded border font-bold transition-colors ${
                      c === curStep.triple.col
                        ? 'bg-[#FEF5EC] border-[#D35400] text-[#D35400]'
                        : 'bg-white border-[#DCE6F1] text-[#1B4F72]'
                    }`}
                  >
                    <div className="text-[10px] font-normal text-[#94A3B8]">[{c}]</div>
                    {val}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
