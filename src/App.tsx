/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { MainTab } from './types';
import { useStudyProgress } from './hooks/useStudyProgress';
import { KnowledgeGuideView } from './components/KnowledgeGuideView';
import { TemplatesView } from './components/TemplatesView';
import { PracticeView } from './components/PracticeView';
import { ProgressDrawer } from './components/ProgressDrawer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const NAV_ITEMS: { id: MainTab; label: string; accent?: 'orange' }[] = [
  { id: 'guide', label: '知识点精讲' },
  { id: 'templates', label: '算法模板库' },
  { id: 'practice', label: '讲义刷题' },
  { id: 'extraPractice', label: '拓展真题', accent: 'orange' },
];

export default function App() {
  const {
    progress,
    toggleChapterMastered,
    toggleSectionMastered,
    recordQuestionAnswer,
    removeFromWrongBook,
    toggleTemplateBookmark,
    markTemplateMastered,
    markLabCompleted,
    setLastVisitedChapter,
    resetProgress,
  } = useStudyProgress();

  const [activeTab, setActiveTab] = useState<MainTab>('guide');
  const [selectedChapterId, setSelectedChapterId] = useState<number>(
    progress.lastVisitedChapter || 1
  );
  const [focusSectionId, setFocusSectionId] = useState<string | null>(null);

  // Physically isolated filter states for In-Guide vs Extra SCU practice banks
  const [guideChapterFilter, setGuideChapterFilter] = useState<number | 'all'>('all');
  const [guideSectionFilter, setGuideSectionFilter] = useState<string | null>(null);
  const [guideOnlyWrong, setGuideOnlyWrong] = useState<boolean>(false);

  const [extraChapterFilter, setExtraChapterFilter] = useState<number | 'all'>('all');
  const [extraOnlyWrong, setExtraOnlyWrong] = useState<boolean>(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelectChapter = useCallback(
    (chapterId: number) => {
      setSelectedChapterId(chapterId);
      setLastVisitedChapter(chapterId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setLastVisitedChapter]
  );

  const handleJumpToGuide = useCallback(
    (chapterId: number, sectionId?: string) => {
      setSelectedChapterId(chapterId);
      setLastVisitedChapter(chapterId);
      setFocusSectionId(sectionId || null);
      setActiveTab('guide');
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [setLastVisitedChapter]
  );

  const handleJumpToPractice = useCallback((chapterId: number | 'all', sectionId?: string) => {
    setGuideChapterFilter(chapterId);
    setGuideSectionFilter(sectionId || null);
    setGuideOnlyWrong(false);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToExtraPractice = useCallback((chapterId: number | 'all') => {
    setExtraChapterFilter(chapterId);
    setExtraOnlyWrong(false);
    setActiveTab('extraPractice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToGuideWrongBook = useCallback(() => {
    setGuideChapterFilter('all');
    setGuideSectionFilter(null);
    setGuideOnlyWrong(true);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToExtraWrongBook = useCallback(() => {
    setExtraChapterFilter('all');
    setExtraOnlyWrong(true);
    setActiveTab('extraPractice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToTemplate = useCallback((templateId: string) => {
    setSelectedTemplateId(templateId);
    setActiveTab('templates');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClearFocusSection = useCallback(() => {
    setFocusSectionId(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      {/* Strict 3-Zone Top Bar Contract (4 Single-Line Nav Links) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE6F1]">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6 h-15 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className="text-lg font-bold tracking-tight text-[#1B4F72] whitespace-nowrap shrink-0 cursor-pointer"
          >
            数据结构期末冲刺
          </button>

          {/* Zone 2: 4 Concise Nav Links (Embedded Demos Live Inside 知识点精讲) */}
          <nav className="hidden md:flex items-center gap-7" aria-label="主导航">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              const isOrange = item.accent === 'orange';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'practice') setGuideOnlyWrong(false);
                    if (item.id === 'extraPractice') setExtraOnlyWrong(false);
                    setActiveTab(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? isOrange
                        ? 'text-[#D35400] font-semibold'
                        : 'text-[#1B4F72] font-semibold'
                      : isOrange
                        ? 'text-[#9A3412]/80 hover:text-[#D35400]'
                        : 'text-[#5D6D7E] hover:text-[#1B4F72]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute inset-x-0 bottom-0 h-[2px] ${
                        isOrange ? 'bg-[#D35400]' : 'bg-[#1B4F72]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install & Progress Actions */}
          <div className="shrink-0 flex items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4F72] text-white hover:bg-[#153E5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              错题与进度{progress.wrongQuestionIds.length > 0 ? ` (${progress.wrongQuestionIds.length})` : ''}
            </button>
          </div>
        </div>

        {/* Mobile compact nav strip */}
        <div className="md:hidden border-t border-[#E2E8F0] px-2 py-1.5 flex items-center justify-around bg-white overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const isOrange = item.accent === 'orange';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'practice') setGuideOnlyWrong(false);
                  if (item.id === 'extraPractice') setExtraOnlyWrong(false);
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? isOrange
                      ? 'text-[#D35400] bg-[#FEF5EC] font-semibold'
                      : 'text-[#1B4F72] bg-[#EEF5FB] font-semibold'
                    : 'text-[#5D6D7E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'guide' && (
          <KnowledgeGuideView
            selectedChapterId={selectedChapterId}
            focusSectionId={focusSectionId}
            progress={progress}
            onSelectChapter={handleSelectChapter}
            onJumpToSection={handleJumpToGuide}
            onToggleChapterMastered={toggleChapterMastered}
            onToggleSectionMastered={toggleSectionMastered}
            onJumpToPractice={handleJumpToPractice}
            onJumpToExtraPractice={handleJumpToExtraPractice}
            onJumpToTemplate={handleJumpToTemplate}
            onMarkLabCompleted={markLabCompleted}
            onClearFocusSection={handleClearFocusSection}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            initialTemplateId={selectedTemplateId}
            progress={progress}
            onToggleBookmark={toggleTemplateBookmark}
            onMarkMastered={markTemplateMastered}
            onJumpToGuide={handleJumpToGuide}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            bank="guide"
            initialChapterId={guideChapterFilter}
            initialSectionId={guideSectionFilter}
            initialOnlyWrong={guideOnlyWrong}
            progress={progress}
            onRecordAnswer={recordQuestionAnswer}
            onRemoveFromWrongBook={removeFromWrongBook}
            onJumpToGuide={handleJumpToGuide}
            onSwitchBank={() => handleJumpToExtraPractice(guideChapterFilter)}
          />
        )}

        {activeTab === 'extraPractice' && (
          <PracticeView
            bank="extra"
            initialChapterId={extraChapterFilter}
            initialSectionId={null}
            initialOnlyWrong={extraOnlyWrong}
            progress={progress}
            onRecordAnswer={recordQuestionAnswer}
            onRemoveFromWrongBook={removeFromWrongBook}
            onJumpToGuide={handleJumpToGuide}
            onSwitchBank={() => handleJumpToPractice(extraChapterFilter)}
          />
        )}
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-[#DCE6F1] bg-white mt-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5D6D7E]">
          <span>《数据结构与算法设计》全量期末复习讲义与拓展真题交互平台</span>
          <span>LaTeX 公式渲染 · 离线算法动画 · 讲义/拓展双题库物理隔离</span>
        </div>
      </footer>

      {/* Progress & Mistake Notebook Drawer */}
      <ProgressDrawer
        open={drawerOpen}
        progress={progress}
        onClose={() => setDrawerOpen(false)}
        onReset={resetProgress}
        onJumpToChapter={(chId) => handleJumpToGuide(chId)}
        onJumpToGuideWrongBook={handleJumpToGuideWrongBook}
        onJumpToExtraWrongBook={handleJumpToExtraWrongBook}
        onJumpToQuestionGuide={handleJumpToGuide}
      />

      {/* Offline Status Toast (hidden when online) */}
      <OfflineIndicator />
    </div>
  );
}
