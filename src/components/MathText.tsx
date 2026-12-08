import React, { createContext, useContext, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { CppCodeLine } from './CppCodeLine';

type SectionJumpHandler = (sectionId: string) => void;

const SectionJumpContext = createContext<SectionJumpHandler | null>(null);

export const SectionJumpProvider: React.FC<{
  onJumpToSection: SectionJumpHandler;
  children: React.ReactNode;
}> = ({ onJumpToSection, children }) => (
  <SectionJumpContext.Provider value={onJumpToSection}>{children}</SectionJumpContext.Provider>
);

interface MathFormulaProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  tex,
  displayMode = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, displayMode]);

  return (
    <span
      className={`${
        displayMode ? 'inline-block max-w-full leading-normal' : 'inline-block align-baseline'
      } indent-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
  onJumpToSection?: SectionJumpHandler;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'block'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'code'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'link'; sectionId: string; label: string };

/**
 * Renders prose containing block `$$...$$`, inline `$...$`, inline code `` `...` ``,
 * bold `**...**`, and clickable cross-section jump links `[[sectionId|label]]`
 * cleanly without exposing raw delimiters or inheriting paragraph text-indent.
 */
export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  onJumpToSection,
}) => {
  const contextJump = useContext(SectionJumpContext);
  const handleJump = onJumpToSection || contextJump;

  const segments = useMemo(() => {
    const parts: Segment[] = [];
    const regex =
      /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|`([^`\n]+?)`|\*\*((?:[^*\n]|\*(?!\*))+?)\*\*|\[\[([a-zA-Z0-9_-]+)\|([^\]\n]+?)\]\]/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: text.slice(lastIndex, match.index) });
      }
      if (match[1] !== undefined) {
        parts.push({ type: 'block', value: match[1].trim() });
      } else if (match[2] !== undefined) {
        parts.push({ type: 'inline', value: match[2].trim() });
      } else if (match[3] !== undefined) {
        parts.push({ type: 'code', value: match[3] });
      } else if (match[4] !== undefined) {
        parts.push({ type: 'bold', value: match[4] });
      } else if (match[5] !== undefined && match[6] !== undefined) {
        parts.push({ type: 'link', sectionId: match[5].trim(), label: match[6].trim() });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', value: text.slice(lastIndex) });
    }
    return parts;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        if (seg.type === 'code') {
          return (
            <code
              key={idx}
              className="indent-0 mx-0.5 px-1.5 py-[1px] rounded-md bg-[#F8FAFC] border border-[#D4E2F0] font-mono text-[0.87em] break-words"
            >
              <CppCodeLine code={seg.value} inline />
            </code>
          );
        }
        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-bold text-[#1B4F72]">
              <MathText text={seg.value} onJumpToSection={onJumpToSection} />
            </strong>
          );
        }
        if (seg.type === 'link') {
          if (!handleJump) {
            return (
              <span key={idx} className="font-semibold text-[#1B4F72]">
                {seg.label}
              </span>
            );
          }
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleJump(seg.sectionId)}
              title={`点击跳转并聚焦至：${seg.label}`}
              className="indent-0 inline-flex items-baseline gap-0.5 mx-0.5 px-1.5 py-[0.5px] rounded-md bg-[#EEF5FB] hover:bg-[#DCEBFA] text-[#1B4F72] border border-[#BFD7ED] font-semibold text-[0.92em] transition-colors cursor-pointer align-baseline"
            >
              <span className="underline decoration-[#2E86C1]/45 underline-offset-2">
                {seg.label}
              </span>
              <span className="text-[0.8em] text-[#D35400] font-bold leading-none" aria-hidden="true">
                ↗
              </span>
            </button>
          );
        }
        return (
          <MathFormula
            key={idx}
            tex={seg.value}
            displayMode={seg.type === 'block'}
            className={seg.type === 'inline' ? 'mx-[1px]' : 'my-1'}
          />
        );
      })}
    </span>
  );
};
