import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GitBranch,
  GitCommit,
  GitMerge,
  Image as ImageIcon,
  Link2,
  RotateCcw,
  Snowflake,
  X
} from 'lucide-react';
import { BranchId, EraId, GitMilestone } from '../types/ai';

interface GitTreePanelProps {
  events: GitMilestone[];
  selectedCommitId: string | null;
  highlightedCommitIds: Set<string>;
  searchQuery: string;
  onSelectCommit: (commit: GitMilestone) => void;
  onResetSearch: () => void;
}

type BranchFilter = 'all' | BranchId;

const BRANCH_META: Record<
  BranchId,
  { label: string; gitRef: string; stroke: string; textClass: string; ringClass: string }
> = {
  core: {
    label: 'Core AI',
    gitRef: 'main',
    stroke: '#38BDF8',
    textClass: 'text-sky-300',
    ringClass: 'border-sky-400 bg-[#0B1726] text-sky-300'
  },
  nlp: {
    label: 'NLP & Decoder',
    gitRef: 'nlp/decoder',
    stroke: '#FB7185',
    textClass: 'text-rose-300',
    ringClass: 'border-rose-400 bg-[#260D14] text-rose-300'
  },
  encoder: {
    label: 'Encoder-only',
    gitRef: 'nlp/encoder',
    stroke: '#818CF8',
    textClass: 'text-indigo-300',
    ringClass: 'border-indigo-400 bg-[#121630] text-indigo-300'
  },
  encdec: {
    label: 'Encoder-Decoder',
    gitRef: 'nlp/enc-dec',
    stroke: '#34D399',
    textClass: 'text-emerald-300',
    ringClass: 'border-emerald-400 bg-[#0B1D17] text-emerald-300'
  },
  speech: {
    label: 'Řeč',
    gitRef: 'feat/speech',
    stroke: '#FBBF24',
    textClass: 'text-amber-300',
    ringClass: 'border-amber-400 bg-[#1F1709] text-amber-300'
  },
  vision: {
    label: 'Vision',
    gitRef: 'feat/vision',
    stroke: '#C084FC',
    textClass: 'text-purple-300',
    ringClass: 'border-purple-400 bg-[#191026] text-purple-300'
  }
};

const DECADES: { id: EraId; label: string }[] = [
  { id: '1970s', label: '1970s' },
  { id: '1980s', label: '1980s' },
  { id: '1990s', label: '1990s' },
  { id: '2000s', label: '2000s' },
  { id: '2010s', label: '2010s' },
  { id: '2020s', label: '2020s' }
];

const ROW_HEIGHT = 98;
const LANE_SPACING = 28;
const RAIL_X_OFFSET = 18;

export const GitTreePanel: React.FC<GitTreePanelProps> = ({
  events,
  selectedCommitId,
  highlightedCommitIds,
  searchQuery,
  onSelectCommit,
  onResetSearch
}) => {
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('all');
  const [showPre1970Roots, setShowPre1970Roots] = useState<boolean>(false);
  const [diagramLightboxOpen, setDiagramLightboxOpen] = useState<boolean>(false);
  const [hoveredCommitId, setHoveredCommitId] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!diagramLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDiagramLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [diagramLightboxOpen]);

  useEffect(() => {
    if (!selectedCommitId) return;
    const match = events.find((e) => e.id === selectedCommitId);
    if (match?.era === 'roots' && !showPre1970Roots) {
      setShowPre1970Roots(true);
    }
    const timer = window.setTimeout(() => {
      rowRefs.current[selectedCommitId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [selectedCommitId, events, showPre1970Roots]);

  // Chronologically sorted copy so graph geometry is always deterministic
  const orderedEvents = useMemo(() => {
    return [...events].sort((a, b) => Number(a.year) - Number(b.year));
  }, [events]);

  // Filter by 1950-1969 roots toggle, branch lineage, and search query
  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return orderedEvents.filter((event) => {
      if (!showPre1970Roots && event.era === 'roots') {
        return false;
      }

      if (branchFilter !== 'all') {
        const isTransformerForkOrigin =
          (branchFilter === 'encoder' || branchFilter === 'encdec') &&
          event.id === 'transformer_hist';
        const belongsToBranch =
          event.branch === branchFilter ||
          isTransformerForkOrigin ||
          event.id === 'dartmouth' ||
          event.id === 'backprop' ||
          event.id === 'gpt4o' ||
          event.id === 'agentic_2026';
        if (!belongsToBranch) return false;
      }

      if (q) {
        const matches =
          event.title.toLowerCase().includes(q) ||
          event.year.includes(q) ||
          event.hash.toLowerCase().includes(q) ||
          event.category.toLowerCase().includes(q) ||
          event.authors.toLowerCase().includes(q) ||
          event.description.toLowerCase().includes(q);
        if (!matches) return false;
      }

      return true;
    });
  }, [orderedEvents, showPre1970Roots, branchFilter, searchQuery]);

  const visibleEventIds = useMemo(
    () => new Set(filteredEvents.map((e) => e.id)),
    [filteredEvents]
  );

  // Skip/Bridge parent resolver: preserves graph continuity even when filters hide intermediate nodes
  const getVisibleParents = useMemo(() => {
    const byId = new Map(orderedEvents.map((e) => [e.id, e]));
    return (event: GitMilestone): string[] => {
      const resolved: string[] = [];
      const queue = [...event.parents];
      const visited = new Set<string>();

      while (queue.length > 0) {
        const pid = queue.shift()!;
        if (visited.has(pid)) continue;
        visited.add(pid);

        if (visibleEventIds.has(pid)) {
          resolved.push(pid);
        } else {
          const parentNode = byId.get(pid);
          if (parentNode) {
            queue.push(...parentNode.parents);
          }
        }
      }
      return Array.from(new Set(resolved));
    };
  }, [orderedEvents, visibleEventIds]);

  const laneToColMap = useMemo(() => {
    const uniqueLanes = Array.from(new Set(filteredEvents.map((e) => e.lane))).sort(
      (a, b) => a - b
    );
    const map: Record<number, number> = {};
    uniqueLanes.forEach((lane, idx) => {
      map[lane] = idx;
    });
    return map;
  }, [filteredEvents]);

  const railWidth = useMemo(() => {
    const colCount = Math.max(1, Object.keys(laneToColMap).length);
    return RAIL_X_OFFSET * 2 + (colCount - 1) * LANE_SPACING;
  }, [laneToColMap]);

  const activeFocusId = hoveredCommitId || selectedCommitId;

  const jumpToEra = (era: EraId) => {
    const match = filteredEvents.find((e) => e.era === era);
    if (match && rowRefs.current[match.id]) {
      rowRefs.current[match.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onSelectCommit(match);
    }
  };

  const renderEventIcon = (type: GitMilestone['eventType']) => {
    if (type === 'merge') return <GitMerge className="w-3 h-3" />;
    if (type === 'branch') return <GitBranch className="w-3 h-3" />;
    if (type === 'winter') return <Snowflake className="w-3 h-3" />;
    return <GitCommit className="w-3 h-3" />;
  };

  const resetAllFilters = () => {
    setBranchFilter('all');
    onResetSearch();
  };

  return (
    <section
      aria-label="Časová osa vývoje AI (Git Tree)"
      className="flex flex-col h-full bg-[#0B0F17] ide-grid-bg overflow-hidden"
    >
      {/* Controls & Branch Filter Header */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0F1521]/95 space-y-2 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setBranchFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                branchFilter === 'all'
                  ? 'bg-slate-800 border-slate-600 text-slate-100'
                  : 'bg-transparent border-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              Všechny větve
            </button>
            {(Object.keys(BRANCH_META) as BranchId[]).map((branchId) => {
              const meta = BRANCH_META[branchId];
              const isActive = branchFilter === branchId;
              return (
                <button
                  key={branchId}
                  type="button"
                  onClick={() => setBranchFilter(branchId)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-800/90 border-slate-600 text-slate-100'
                      : 'bg-transparent border-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.stroke }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowPre1970Roots((prev) => !prev)}
            className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap ${
              showPre1970Roots
                ? 'bg-sky-500/15 border-sky-500/50 text-sky-200'
                : 'bg-transparent border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {showPre1970Roots ? 'Skrýt 1950–1969' : 'Kořeny 1950–1969'}
          </button>
        </div>

        {/* Decade quick-jumps & NLP reference toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-slate-500 font-mono mr-1">Dekády:</span>
            {DECADES.map((decade) => (
              <button
                key={decade.id}
                type="button"
                onClick={() => jumpToEra(decade.id)}
                className="px-2 py-0.5 font-mono tabular-nums text-slate-400 hover:text-sky-300 hover:bg-slate-800/70 rounded transition-colors whitespace-nowrap"
              >
                {decade.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDiagramLightboxOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 font-mono rounded border border-slate-700/80 text-sky-300 hover:text-sky-200 hover:bg-slate-800/70 transition-colors whitespace-nowrap"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Mapa NLP (DeepLearning.AI)</span>
          </button>
        </div>
      </div>

      {/* Git-Tree Scrollable Commit Log */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 sm:px-5 py-4 space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="max-w-md mx-auto my-12 p-6 rounded-lg border border-slate-800 bg-[#111827] text-center space-y-3">
            <p className="text-sm font-medium text-slate-200">
              Žádné milníky neodpovídají zadaným filtrům.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/15 border border-sky-500/40 rounded-md hover:bg-sky-500/25 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Resetovat filtry
            </button>
          </div>
        ) : (
          <div
            className="relative max-w-3xl mx-auto"
            style={{ minHeight: `${filteredEvents.length * ROW_HEIGHT}px` }}
          >
            {/* Deterministic SVG Git Graph Overlay */}
            <svg
              aria-hidden="true"
              className="absolute top-0 left-0 pointer-events-none"
              width={railWidth}
              height={filteredEvents.length * ROW_HEIGHT}
            >
              {filteredEvents.map((event, childIndex) => {
                const visibleParents = getVisibleParents(event);
                if (visibleParents.length === 0) return null;

                const childCol = laneToColMap[event.lane] ?? 0;
                const childX = RAIL_X_OFFSET + childCol * LANE_SPACING;
                const childY = childIndex * ROW_HEIGHT + ROW_HEIGHT / 2;

                return visibleParents.map((parentId) => {
                  const parentIndex = filteredEvents.findIndex((e) => e.id === parentId);
                  if (parentIndex === -1) return null;

                  const parentEvent = filteredEvents[parentIndex];
                  const parentCol = laneToColMap[parentEvent.lane] ?? 0;
                  const parentX = RAIL_X_OFFSET + parentCol * LANE_SPACING;
                  const parentY = parentIndex * ROW_HEIGHT + ROW_HEIGHT / 2;

                  const midY = (parentY + childY) / 2;
                  const pathD = `M ${parentX} ${parentY} C ${parentX} ${midY}, ${childX} ${midY}, ${childX} ${childY}`;

                  // Use child branch color on branch-out, parent color otherwise
                  const edgeBranch =
                    event.lane !== parentEvent.lane && event.eventType === 'branch'
                      ? event.branch
                      : parentEvent.branch;
                  const strokeColor = BRANCH_META[edgeBranch].stroke;

                  const isConnectedToFocus =
                    activeFocusId === event.id || activeFocusId === parentId;

                  return (
                    <path
                      key={`${parentId}->${event.id}`}
                      d={pathD}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isConnectedToFocus ? 3 : 2}
                      strokeDasharray={event.eventType === 'winter' ? '4 4' : undefined}
                      strokeLinecap="round"
                      opacity={
                        activeFocusId
                          ? isConnectedToFocus
                            ? 0.98
                            : 0.32
                          : 0.72
                      }
                      className="transition-opacity duration-150"
                    />
                  );
                });
              })}
            </svg>

            {/* Commit Rows */}
            <div className="flex flex-col">
              {filteredEvents.map((event) => {
                const isSelected = selectedCommitId === event.id;
                const isCrossLinked = !isSelected && highlightedCommitIds.has(event.id);
                const meta = BRANCH_META[event.branch];
                const col = laneToColMap[event.lane] ?? 0;
                const nodeLeftPx = RAIL_X_OFFSET + col * LANE_SPACING - 12;

                return (
                  <div
                    key={event.id}
                    ref={(el) => {
                      rowRefs.current[event.id] = el;
                    }}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    onMouseEnter={() => setHoveredCommitId(event.id)}
                    onMouseLeave={() => setHoveredCommitId(null)}
                    className="relative flex items-center gap-3"
                  >
                    {/* Left SVG Rail Placeholder + Node Marker */}
                    <div
                      className="relative h-full shrink-0"
                      style={{ width: `${railWidth}px` }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectCommit(event)}
                        aria-label={`Commit ${event.year} ${event.title}`}
                        style={{ left: `${nodeLeftPx}px` }}
                        className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-transform duration-150 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                          isSelected
                            ? 'scale-115 border-white bg-white text-slate-950'
                            : isCrossLinked
                              ? 'scale-110 border-emerald-300 bg-emerald-950 text-emerald-200'
                              : `${meta.ringClass} hover:scale-110`
                        }`}
                      >
                        {renderEventIcon(event.eventType)}
                      </button>
                    </div>

                    {/* Right Commit Summary Row */}
                    <button
                      type="button"
                      onClick={() => onSelectCommit(event)}
                      className={`flex-1 min-w-0 text-left px-3.5 py-2.5 rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        isSelected
                          ? 'bg-sky-500/12 border-sky-400/70'
                          : isCrossLinked
                            ? 'bg-emerald-500/8 border-emerald-400/50'
                            : 'bg-[#111827]/85 border-slate-800/80 hover:border-slate-700 hover:bg-[#151E30]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400 truncate">
                        <span className="font-semibold text-slate-200">{event.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{event.hash}</span>
                        <span aria-hidden="true">·</span>
                        <span className={meta.textClass}>{meta.gitRef}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{event.category}</span>
                        {isCrossLinked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-300 shrink-0">
                              <Link2 className="w-3 h-3" />
                              Vazba z 1. Pojmy
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-0.5 flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-100 truncate">
                          {event.title}
                        </span>
                        <span className="hidden md:inline text-xs text-slate-400 truncate shrink-0 max-w-[180px]">
                          {event.authors}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox for NLP Reference Diagram */}
      {diagramLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDiagramLightboxOpen(false)}
        >
          <div
            className="max-w-5xl w-full bg-[#111827] border border-slate-700 rounded-lg p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-slate-100">
                A Recent History of Language AI (DeepLearning.AI / LLM-book.com)
              </div>
              <button
                type="button"
                onClick={() => setDiagramLightboxOpen(false)}
                aria-label="Zavřít náhled"
                className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-md overflow-hidden bg-white">
              <img
                src="./assets/aistudio/LLMs-timeline_d6e0a65e.png"
                alt="A Recent History of Language AI — DeepLearning.AI / LLM-book.com"
                className="w-full max-h-[80vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
