import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Link2, RotateCcw } from 'lucide-react';
import { SemanticNode } from '../types/ai';

interface SemanticTreePanelProps {
  rootNode: SemanticNode;
  selectedNodeId: string | null;
  highlightedNodeIds: Set<string>;
  searchQuery: string;
  onSelectNode: (node: SemanticNode) => void;
  onResetSearch: () => void;
}

function collectMatchingNodesAndAncestors(
  node: SemanticNode,
  query: string,
  ancestors: string[] = []
): { matchIds: Set<string>; ancestorIds: Set<string> } {
  const matchIds = new Set<string>();
  const ancestorIds = new Set<string>();
  const q = query.toLowerCase().trim();
  if (!q) return { matchIds, ancestorIds };

  const currentPath = [...ancestors, node.id];
  const modelsText = (node.keyModels ?? []).join(' ').toLowerCase();
  const matchesSelf =
    node.label.toLowerCase().includes(q) ||
    node.abbr.toLowerCase().includes(q) ||
    node.category.toLowerCase().includes(q) ||
    node.description.toLowerCase().includes(q) ||
    node.math.toLowerCase().includes(q) ||
    modelsText.includes(q) ||
    (node.example?.title.toLowerCase().includes(q) ?? false);

  if (matchesSelf) {
    matchIds.add(node.id);
    ancestors.forEach((id) => ancestorIds.add(id));
  }

  for (const child of node.children) {
    const sub = collectMatchingNodesAndAncestors(child, query, currentPath);
    sub.matchIds.forEach((id) => matchIds.add(id));
    sub.ancestorIds.forEach((id) => ancestorIds.add(id));
  }

  return { matchIds, ancestorIds };
}

function collectAllParentIds(node: SemanticNode): string[] {
  const ids: string[] = [];
  if (node.children.length > 0) {
    ids.push(node.id);
    for (const child of node.children) {
      ids.push(...collectAllParentIds(child));
    }
  }
  return ids;
}

function countTotalNodes(node: SemanticNode): number {
  return 1 + node.children.reduce((acc, child) => acc + countTotalNodes(child), 0);
}

export const SemanticTreePanel: React.FC<SemanticTreePanelProps> = ({
  rootNode,
  selectedNodeId,
  highlightedNodeIds,
  searchQuery,
  onSelectNode,
  onResetSearch
}) => {
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});

  const totalNodes = useMemo(() => countTotalNodes(rootNode), [rootNode]);

  const { matchIds, ancestorIds } = useMemo(
    () => collectMatchingNodesAndAncestors(rootNode, searchQuery),
    [rootNode, searchQuery]
  );

  const hasActiveSearch = searchQuery.trim().length > 0;
  const noResults = hasActiveSearch && matchIds.size === 0;

  const toggleCollapse = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedNodes((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  };

  const expandAll = () => setCollapsedNodes({});

  const collapseToCore = () => {
    const allParents = collectAllParentIds(rootNode);
    const next: Record<string, boolean> = {};
    allParents.forEach((id) => {
      if (id !== 'ai' && id !== 'ml' && id !== 'dl' && id !== 'gen_ai') {
        next[id] = true;
      }
    });
    setCollapsedNodes(next);
  };

  const renderNode = (node: SemanticNode, depth = 0): React.ReactNode => {
    const isSelected = selectedNodeId === node.id;
    const isMatched = matchIds.has(node.id);
    const isCrossLinked = !isSelected && highlightedNodeIds.has(node.id);
    const hasChildren = node.children.length > 0;
    const isCollapsed = hasActiveSearch
      ? !ancestorIds.has(node.id) && !matchIds.has(node.id) && Boolean(collapsedNodes[node.id])
      : Boolean(collapsedNodes[node.id]);

    if (hasActiveSearch && !isMatched && !ancestorIds.has(node.id)) {
      return null;
    }

    const commitCount = node.relatedCommitIds.length;

    return (
      <div key={node.id} className="w-full">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectNode(node)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectNode(node);
            }
          }}
          className={`group flex items-start justify-between gap-3 px-3.5 py-3 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            isSelected
              ? 'bg-sky-500/12 border-sky-400/70 text-slate-100'
              : isMatched
                ? 'bg-amber-500/10 border-amber-400/60 text-slate-100'
                : isCrossLinked
                  ? 'bg-emerald-500/8 border-emerald-400/50 text-slate-100'
                  : 'bg-[#111827]/85 border-slate-800/80 text-slate-200 hover:border-slate-700 hover:bg-[#151E30]'
          }`}
        >
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-slate-400">
              <span>{node.category}</span>
              <span aria-hidden="true">·</span>
              <span className={isSelected ? 'text-sky-300' : 'text-slate-300'}>{node.abbr}</span>
              {commitCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-slate-400">
                    {commitCount} {commitCount === 1 ? 'milník' : commitCount < 5 ? 'milníky' : 'milníků'}
                  </span>
                </>
              )}
              {isCrossLinked && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Link2 className="w-3 h-3" />
                    Vazba z 2. Vývoj
                  </span>
                </>
              )}
            </div>

            <div className="text-sm font-semibold text-slate-100 leading-snug">
              {node.label}
            </div>

            {node.keyModels && node.keyModels.length > 0 && (
              <div className="text-xs font-mono text-slate-400 truncate">
                {node.keyModels.join(' · ')}
              </div>
            )}
          </div>

          {hasChildren && (
            <button
              type="button"
              onClick={(e) => toggleCollapse(node.id, e)}
              aria-label={isCollapsed ? `Rozbalit ${node.label}` : `Sbalit ${node.label}`}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors shrink-0"
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {hasChildren && !isCollapsed && (
          <div className="relative pl-4 sm:pl-5 ml-3 mt-2 mb-3 border-l border-slate-800/90 space-y-2">
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="Sémantická mapa umělé inteligence"
      className="flex flex-col h-full bg-[#0B0F17] ide-grid-bg overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0F1521]/95 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-100">
            Struktura pojmů ({totalNodes})
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap"
          >
            Rozbalit vše
          </button>
          <button
            type="button"
            onClick={collapseToCore}
            className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap"
          >
            Zjednodušit
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-5">
        {noResults ? (
          <div className="max-w-md mx-auto my-12 p-6 rounded-lg border border-slate-800 bg-[#111827] text-center space-y-3">
            <p className="text-sm font-medium text-slate-200">
              V sémantické mapě nebyl nalezen žádný uzel pro „{searchQuery}“.
            </p>
            <p className="text-xs text-slate-400">
              Zkuste hledat např. XGBoost, RAG, GGUF, NVFP4, Transformer, QAT nebo Whisper.
            </p>
            <button
              type="button"
              onClick={onResetSearch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/15 border border-sky-500/40 rounded-md hover:bg-sky-500/25 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Vymazat hledání
            </button>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto pb-8">{renderNode(rootNode)}</div>
        )}
      </div>
    </section>
  );
};
