import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export type WorkspaceSection = 'concepts' | 'timeline' | 'mlx';

interface TopBarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const NAV_ITEMS: { id: WorkspaceSection; label: string }[] = [
  { id: 'concepts', label: '1. Pojmy' },
  { id: 'timeline', label: '2. Vývoj' },
  { id: 'mlx', label: '3. Modely' }
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        onSearchChange('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSearchChange]);

  return (
    <header className="h-14 border-b border-slate-800/90 bg-[#0B0F17]/95 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 lg:gap-8 shrink-0 z-30">
      {/* Zone 1: Single-element Brand Wordmark */}
      <button
        type="button"
        onClick={() => onSelectSection('concepts')}
        className="text-lg font-semibold tracking-tight text-slate-100 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
      >
        Atlas AI
      </button>

      {/* Zone 2: Numbered Learning Path Navigation */}
      <nav
        aria-label="Studijní cesta"
        className="flex items-center gap-5 sm:gap-8 overflow-x-auto custom-scrollbar h-full"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`h-full inline-flex items-center text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-sky-300 ${
                isActive
                  ? 'border-sky-400 text-slate-100'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single Primary Search Control */}
      <div className="relative w-36 sm:w-64 shrink-0">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="search"
          aria-label="Vyhledávání"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={
            activeSection === 'mlx'
              ? 'Hledat Qwen, QAT, A4B...'
              : 'Hledat pojem, rok, model...'
          }
          className="w-full h-9 pl-9 pr-10 text-xs text-slate-100 placeholder-slate-500 bg-[#111827] border border-slate-800 rounded-md focus:outline-none focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/40 transition-colors"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Vymazat hledání"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-500 border border-slate-700/80 rounded px-1.5 py-0.5 pointer-events-none">
            /
          </kbd>
        )}
      </div>
    </header>
  );
};
