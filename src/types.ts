export type MainTab = 'guide' | 'templates' | 'practice' | 'extraPractice';

export type LabId =
  | 'complexity'
  | 'linkedList'
  | 'stackQueue'
  | 'kmp'
  | 'sparse'
  | 'tree'
  | 'graphMst'
  | 'graphSp'
  | 'bstBinary'
  | 'avl'
  | 'hash'
  | 'sort'
  | 'externalIo';

export type DiagramId =
  | 'ch1-struct'
  | 'ch1-growth'
  | 'ch2-seq-vs-link'
  | 'ch2-dlist'
  | 'ch3-shared-stack'
  | 'ch3-circ-queue'
  | 'ch4-string-block'
  | 'ch4-kmp-prefix'
  | 'ch5-matrix-compress'
  | 'ch5-crosslist-glist'
  | 'ch6-tree-props'
  | 'ch6-thread-tree'
  | 'ch6-forest-convert'
  | 'ch7-graph-storage'
  | 'ch7-mst-sp'
  | 'ch7-aoe-net'
  | 'ch8-binary-bst'
  | 'ch8-avl-rotations'
  | 'ch8-btree-vs-bplus'
  | 'ch8-hash-collision'
  | 'ch9-sort-classify'
  | 'ch9-heap-quick'
  | 'ch10-external-merge'
  | 'ch10-inverted-index';

export type ExamTier = 1 | 2 | 3;

export interface FormulaItem {
  label: string;
  formula: string; // Pure LaTeX expression
  note?: string;
}

export interface ComparisonTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  conclusion: string;
}

export interface KnowledgeSection {
  id: string;
  title: string;
  summary: string;
  keyPoints: string[];
  diagramId?: DiagramId;
  diagramCaption?: string;
  secondaryDiagramId?: DiagramId;
  secondaryDiagramCaption?: string;
  formulas?: FormulaItem[];
  table?: ComparisonTable;
  pitfalls?: string[];
  examples?: WorkedExample[];
  linkedLabId?: LabId;
  linkedLabLabel?: string;
  linkedTemplateIds?: string[];
}

export interface ChapterData {
  id: number;
  code: string;
  title: string;
  tier: ExamTier;
  tierLabel: string;
  examProfile: {
    questionTypes: string;
    focusAreas: string;
    scoreHint: string;
  };
  intro: string;
  sections: KnowledgeSection[];
  chapterPitfalls: string[];
  recommendedLabs: { id: LabId; label: string }[];
  recommendedTemplates: string[];
}

export type QuestionKind = 'choice' | 'judge' | 'fill';

export type QuestionBank = 'guide' | 'extra';

export interface ExamQuestion {
  id: string;
  bank?: QuestionBank;
  chapterId: number;
  sectionId: string;
  sectionTitle: string;
  kind: QuestionKind;
  source: string;
  prompt: string;
  options?: { key: string; text: string }[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  placeholder?: string;
  analysis: string;
  pitfall?: string;
}

export interface TemplateBlank {
  id: string;
  lineIndex: number;
  prefix: string;
  suffix: string;
  answer: string;
  acceptedAnswers?: string[];
  hint: string;
}

export interface AlgorithmTemplate {
  id: string;
  chapterId: number;
  sectionId: string;
  category: '链表' | '栈与队列' | '串与匹配' | '二叉树' | '图论' | '查找' | '排序';
  title: string;
  subtitle: string;
  timeComplexity: string;
  spaceComplexity: string;
  examFrequency: string;
  rubric: {
    boundary: string;
    core: string;
    complexity: string;
  };
  coreIdea: string;
  codeLines: string[];
  blanks: TemplateBlank[];
}

export interface StudyProgressState {
  masteredChapters: number[];
  masteredSections: string[];
  answeredQuestions: Record<string, { userAnswer: string; isCorrect: boolean }>;
  wrongQuestionIds: string[];
  bookmarkedTemplates: string[];
  masteredTemplates: string[];
  completedLabs: LabId[];
  lastVisitedChapter: number;
}
