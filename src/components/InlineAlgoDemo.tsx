import React, { useCallback } from 'react';
import { LabId } from '../types';
import { DemoStageProvider } from './DemoStageContext';
import { ComplexityLab } from './labs/ComplexityLab';
import { LinkedListLab } from './labs/LinkedListLab';
import { StackQueueLab } from './labs/StackQueueLab';
import { KmpLab } from './labs/KmpLab';
import { SparseLab } from './labs/SparseLab';
import { TreeHuffmanLab } from './labs/TreeHuffmanLab';
import { GraphMstLab } from './labs/GraphMstLab';
import { GraphLab } from './labs/GraphLab';
import { BstBinaryLab } from './labs/BstBinaryLab';
import { AvlLab } from './labs/AvlLab';
import { HashLab } from './labs/HashLab';
import { SortLab } from './labs/SortLab';
import { ExternalIoLab } from './labs/ExternalIoLab';

interface InlineAlgoDemoProps {
  labId: LabId;
  isExpanded?: boolean;
  onComplete: (labId: LabId) => void;
}

export const InlineAlgoDemo: React.FC<InlineAlgoDemoProps> = React.memo(
  ({ labId, isExpanded = false, onComplete }) => {
    const handleDone = useCallback(() => onComplete(labId), [labId, onComplete]);

    return (
      <DemoStageProvider isExpanded={isExpanded}>
        <div
          className={`@container w-full min-w-0 rounded-2xl border transition-colors ${
            isExpanded
              ? 'border-[#C5D6E8] bg-[#F8FAFC] p-4 sm:p-5'
              : 'border-[#DCE6F1] bg-[#F8FAFC]/85 p-3.5 sm:p-4'
          }`}
        >
          {labId === 'complexity' && <ComplexityLab onComplete={handleDone} />}
          {labId === 'linkedList' && <LinkedListLab onComplete={handleDone} />}
          {labId === 'stackQueue' && <StackQueueLab onComplete={handleDone} />}
          {labId === 'kmp' && <KmpLab onComplete={handleDone} />}
          {labId === 'sparse' && <SparseLab onComplete={handleDone} />}
          {labId === 'tree' && <TreeHuffmanLab onComplete={handleDone} />}
          {labId === 'graphMst' && <GraphMstLab onComplete={handleDone} />}
          {labId === 'graphSp' && <GraphLab onComplete={handleDone} />}
          {labId === 'bstBinary' && <BstBinaryLab onComplete={handleDone} />}
          {labId === 'avl' && <AvlLab onComplete={handleDone} />}
          {labId === 'hash' && <HashLab onComplete={handleDone} />}
          {labId === 'sort' && <SortLab onComplete={handleDone} />}
          {labId === 'externalIo' && <ExternalIoLab onComplete={handleDone} />}
        </div>
      </DemoStageProvider>
    );
  }
);
InlineAlgoDemo.displayName = 'InlineAlgoDemo';
