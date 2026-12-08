import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface PlaybackBarProps {
  totalSteps: number;
  currentStep: number;
  onChangeStep: (next: number) => void;
  onReachEnd?: () => void;
  baseIntervalMs?: number;
  label?: string;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  totalSteps,
  currentStep,
  onChangeStep,
  onReachEnd,
  baseIntervalMs = 1100,
  label,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const maxStep = Math.max(0, totalSteps - 1);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= maxStep) {
      setIsPlaying(false);
      onReachEnd?.();
      return;
    }
    const timer = window.setTimeout(() => {
      const next = Math.min(maxStep, currentStep + 1);
      onChangeStep(next);
      if (next >= maxStep) {
        setIsPlaying(false);
        onReachEnd?.();
      }
    }, Math.round(baseIntervalMs / speed));
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStep, maxStep, speed, baseIntervalMs, onChangeStep, onReachEnd]);

  // Stop playing if totalSteps resets to smaller range
  useEffect(() => {
    if (currentStep > maxStep) {
      setIsPlaying(false);
      onChangeStep(0);
    }
  }, [maxStep, currentStep, onChangeStep]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (currentStep >= maxStep) {
      onChangeStep(0);
    }
    setIsPlaying(true);
  };

  return (
    <div className="rounded-xl border border-[#DCE6F1] bg-[#F8FAFC] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isPlaying
              ? 'bg-[#D35400] text-white hover:bg-[#B54700]'
              : 'bg-[#1B4F72] text-white hover:bg-[#153E5B]'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isPlaying ? '暂停动画' : currentStep >= maxStep ? '重播动画' : '自动播放'}
        </button>

        <button
          type="button"
          disabled={currentStep <= 0}
          onClick={() => {
            setIsPlaying(false);
            onChangeStep(Math.max(0, currentStep - 1));
          }}
          className="p-1.5 rounded-lg border border-[#DCE6F1] bg-white text-[#334155] hover:border-[#2E86C1] disabled:opacity-40 cursor-pointer"
          aria-label="上一步"
          title="上一步"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          disabled={currentStep >= maxStep}
          onClick={() => {
            setIsPlaying(false);
            const next = Math.min(maxStep, currentStep + 1);
            onChangeStep(next);
            if (next >= maxStep) onReachEnd?.();
          }}
          className="p-1.5 rounded-lg border border-[#DCE6F1] bg-white text-[#334155] hover:border-[#2E86C1] disabled:opacity-40 cursor-pointer"
          aria-label="下一步"
          title="下一步"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            onChangeStep(0);
          }}
          className="p-1.5 rounded-lg border border-[#DCE6F1] bg-white text-[#5D6D7E] hover:text-[#1B4F72] cursor-pointer"
          aria-label="重置动画"
          title="重置动画"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Scrubber */}
      <div className="flex-1 min-w-[160px] flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={maxStep}
          value={Math.min(currentStep, maxStep)}
          onChange={(e) => {
            setIsPlaying(false);
            onChangeStep(Number(e.target.value));
          }}
          aria-label={label || '动画进度条'}
          className="w-full accent-[#1B4F72] cursor-pointer"
        />
        <span className="text-xs font-mono tabular-nums text-[#1B4F72] font-semibold whitespace-nowrap shrink-0">
          {Math.min(currentStep + 1, totalSteps)} / {totalSteps}
        </span>
      </div>

      {/* Speed Selector */}
      <div className="inline-flex items-center gap-1 p-0.5 bg-white border border-[#DCE6F1] rounded-lg">
        {SPEEDS.map((sp) => (
          <button
            key={sp}
            type="button"
            onClick={() => setSpeed(sp)}
            className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              speed === sp
                ? 'bg-[#EEF5FB] text-[#1B4F72] font-semibold'
                : 'text-[#5D6D7E] hover:text-[#1B4F72]'
            }`}
          >
            {sp}x
          </button>
        ))}
      </div>
    </div>
  );
};
