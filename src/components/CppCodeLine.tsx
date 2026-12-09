import React from 'react';

type TokenType =
  | 'comment'
  | 'string'
  | 'preprocessor'
  | 'keyword'
  | 'type'
  | 'number'
  | 'func'
  | 'operator'
  | 'plain';

interface Token {
  type: TokenType;
  text: string;
}

const CPP_KEYWORDS = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'struct',
  'class',
  'public',
  'private',
  'const',
  'static',
  'new',
  'delete',
  'sizeof',
  'true',
  'false',
  'nullptr',
  'NULL',
  'using',
  'namespace',
  'template',
  'typename',
  'auto',
  'and',
  'or',
  'not',
]);

const CPP_TYPES = new Set([
  'void',
  'int',
  'long',
  'short',
  'double',
  'float',
  'char',
  'bool',
  'size_t',
  'string',
  'vector',
  'queue',
  'stack',
  'pair',
  'map',
  'set',
  'ListNode',
  'Node',
  'LinkNode',
  'TreeNode',
  'BiTNode',
  'BiTree',
  'Graph',
  'ArcNode',
  'INT_MAX',
  'INT_MIN',
  'LONG_MIN',
  'LONG_MAX',
  'INF',
]);

/**
 * Lightweight, 100% offline C++ tokenizer designed for clean light-mode academic
 * syntax highlighting (VS Code Light+ / GitHub Light inspired palette).
 */
export function tokenizeCppLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = line.length;

  const push = (type: TokenType, text: string) => {
    if (!text) return;
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) {
      last.text += text;
    } else {
      tokens.push({ type, text });
    }
  };

  while (i < n) {
    const ch = line[i];

    // Single-line comment // ...
    if (ch === '/' && line[i + 1] === '/') {
      push('comment', line.slice(i));
      break;
    }

    // Block comment /* ... */
    if (ch === '/' && line[i + 1] === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end === -1) {
        push('comment', line.slice(i));
        break;
      }
      push('comment', line.slice(i, end + 2));
      i = end + 2;
      continue;
    }

    // Preprocessor directive (#include, #define)
    if (ch === '#' && line.slice(0, i).trim() === '') {
      push('preprocessor', line.slice(i));
      break;
    }

    // String or char literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < n && line[j] !== quote) {
        if (line[j] === '\\' && j + 1 < n) j += 2;
        else j += 1;
      }
      if (j < n) j += 1;
      push('string', line.slice(i, j));
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[0-9a-fA-FxX._]/.test(line[j])) j += 1;
      push('number', line.slice(i, j));
      i = j;
      continue;
    }

    // Identifiers, keywords, types, function names
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i + 1;
      while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j += 1;
      const word = line.slice(i, j);

      // Look ahead for '(' ignoring whitespace to detect function calls/definitions
      let k = j;
      while (k < n && line[k] === ' ') k += 1;
      const isFunc = line[k] === '(';

      if (CPP_KEYWORDS.has(word)) {
        push('keyword', word);
      } else if (CPP_TYPES.has(word)) {
        push('type', word);
      } else if (isFunc) {
        push('func', word);
      } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(word) && word.length > 1) {
        push('type', word);
      } else {
        push('plain', word);
      }
      i = j;
      continue;
    }

    // Multi-char & single-char operators
    const twoChar = line.slice(i, i + 2);
    if (['->', '::', '++', '--', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '+=', '-='].includes(twoChar)) {
      push('operator', twoChar);
      i += 2;
      continue;
    }
    if (/[+\-*/%=<>!&|^~?:]/.test(ch)) {
      push('operator', ch);
      i += 1;
      continue;
    }

    push('plain', ch);
    i += 1;
  }

  return tokens;
}

const TOKEN_CLASSES: Record<TokenType, string> = {
  keyword: 'text-[#AF00DB] font-bold',       // Vibrant purple bold (if, while, return, new, struct)
  type: 'text-[#0070C1] font-semibold',      // Crisp azure (int, bool, TreeNode, vector, queue)
  func: 'text-[#795E26] font-semibold',      // Warm ochre (DFS, push, pop, partition)
  string: 'text-[#A31515]',                  // Editorial crimson ("string", 'a')
  number: 'text-[#098658] font-medium',      // Forest green (0, 1, -1)
  comment: 'text-[#008000] italic',          // Classic green italic (// comment)
  preprocessor: 'text-[#AF00DB] font-semibold',
  operator: 'text-[#D35400] font-semibold',  // Warm orange (->, ==, ++, &&)
  plain: 'text-[#1E293B]',
};

interface CppCodeLineProps {
  code: string;
  className?: string;
  inline?: boolean;
  wrap?: boolean;
}

const cppTokenCache = new Map<string, Token[]>();

function tokenizeCppLineCached(line: string): Token[] {
  const cached = cppTokenCache.get(line);
  if (cached !== undefined) return cached;
  const tokens = tokenizeCppLine(line);
  cppTokenCache.set(line, tokens);
  return tokens;
}

export const CppCodeLine: React.FC<CppCodeLineProps> = React.memo(
  ({ code, className = '', inline = false, wrap = false }) => {
    const tokens = tokenizeCppLineCached(code);
    const wsClass = wrap
      ? 'whitespace-pre-wrap break-words'
      : inline
        ? 'whitespace-normal'
        : 'whitespace-pre';

    return (
      <span className={`${wsClass} ${className}`}>
        {tokens.map((tok, idx) => (
          <span key={idx} className={TOKEN_CLASSES[tok.type]}>
            {tok.text}
          </span>
        ))}
      </span>
    );
  }
);
CppCodeLine.displayName = 'CppCodeLine';
