import React, { useCallback, useEffect, useMemo, useState } from 'react';
import semanticRootJson from './data/semanticNodes.json';
import timelineEventsJson from './data/timelineEvents.json';
import { GitTreePanel } from './components/GitTreePanel';
import { InspectorPanel } from './components/InspectorPanel';
import { MlxModelsPage } from './components/MlxModelsPage';
import { SemanticTreePanel } from './components/SemanticTreePanel';
import { TopBar, WorkspaceSection } from './components/TopBar';
import { GitMilestone, SelectedEntity, SemanticNode } from './types/ai';

const semanticRoot = semanticRootJson as SemanticNode;
const timelineEvents = timelineEventsJson as GitMilestone[];

function flattenSemanticNodes(
  node: SemanticNode,
  list: SemanticNode[] = [],
  map = new Map<string, SemanticNode>()
): { list: SemanticNode[]; map: Map<string, SemanticNode> } {
  list.push(node);
  map.set(node.id, node);
  for (const child of node.children) {
    flattenSemanticNodes(child, list, map);
  }
  return { list, map };
}

export default function App() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('concepts');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileReadingOpen, setMobileReadingOpen] = useState<boolean>(false);

  const { list: orderedNodes, map: allNodesById } = useMemo(
    () => flattenSemanticNodes(semanticRoot),
    []
  );

  const orderedCommits = useMemo(
    () => [...timelineEvents].sort((a, b) => Number(a.year) - Number(b.year)),
    []
  );

  const allCommitsById = useMemo(
    () => new Map(orderedCommits.map((c) => [c.id, c])),
    [orderedCommits]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    allNodesById.has('llm') ? 'llm' : semanticRoot.id
  );
  const [selectedCommitId, setSelectedCommitId] = useState<string>(
    allCommitsById.has('transformer_hist')
      ? 'transformer_hist'
      : (orderedCommits[0]?.id ?? 'turing')
  );

  // Sync URL hash on initial load for shareable GitHub Pages links
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const stepParam = params.get('step') ?? params.get('view');
    if (stepParam === 'timeline') {
      setActiveSection('timeline');
    } else if (stepParam === 'mlx') {
      setActiveSection('mlx');
    } else if (stepParam === 'concepts' || stepParam === 'map' || stepParam === 'split') {
      setActiveSection('concepts');
    }

    const nodeParam = params.get('node');
    const commitParam = params.get('commit');
    if (nodeParam && allNodesById.has(nodeParam)) {
      setSelectedNodeId(nodeParam);
    }
    if (commitParam && allCommitsById.has(commitParam)) {
      setSelectedCommitId(commitParam);
    }
  }, [allNodesById, allCommitsById]);

  const syncHash = useCallback(
    (section: WorkspaceSection, nodeId: string, commitId: string) => {
      const params = new URLSearchParams();
      params.set('step', section);
      if (section === 'concepts') {
        params.set('node', nodeId);
      } else if (section === 'timeline') {
        params.set('commit', commitId);
      }
      window.history.replaceState(null, '', `#${params.toString()}`);
    },
    []
  );

  const handleSelectSection = (section: WorkspaceSection) => {
    setActiveSection(section);
    setMobileReadingOpen(false);
    syncHash(section, selectedNodeId, selectedCommitId);
  };

  const handleSelectNode = useCallback(
    (node: SemanticNode) => {
      setSelectedNodeId(node.id);
      setActiveSection('concepts');
      syncHash('concepts', node.id, selectedCommitId);
      if (window.innerWidth < 1024) {
        setMobileReadingOpen(true);
      }
    },
    [selectedCommitId, syncHash]
  );

  const handleSelectCommit = useCallback(
    (commit: GitMilestone) => {
      setSelectedCommitId(commit.id);
      setActiveSection('timeline');
      syncHash('timeline', selectedNodeId, commit.id);
      if (window.innerWidth < 1024) {
        setMobileReadingOpen(true);
      }
    },
    [selectedNodeId, syncHash]
  );

  const selectedEntity: SelectedEntity | null = useMemo(() => {
    if (activeSection === 'concepts') {
      const node = allNodesById.get(selectedNodeId) ?? semanticRoot;
      return { kind: 'node', item: node };
    }
    if (activeSection === 'timeline') {
      const commit = allCommitsById.get(selectedCommitId) ?? orderedCommits[0];
      return commit ? { kind: 'commit', item: commit } : null;
    }
    return null;
  }, [activeSection, allNodesById, selectedNodeId, allCommitsById, selectedCommitId, orderedCommits]);

  // Sequential Previous / Next helpers inside the active learning tab
  const sequentialNav = useMemo(() => {
    if (activeSection === 'concepts') {
      const idx = orderedNodes.findIndex((n) => n.id === selectedNodeId);
      const prev = idx > 0 ? orderedNodes[idx - 1] : null;
      const next = idx >= 0 && idx < orderedNodes.length - 1 ? orderedNodes[idx + 1] : null;
      return {
        prevLabel: prev?.label ?? null,
        nextLabel: next?.label ?? null,
        onPrev: prev ? () => handleSelectNode(prev) : undefined,
        onNext: next ? () => handleSelectNode(next) : undefined
      };
    }
    if (activeSection === 'timeline') {
      const idx = orderedCommits.findIndex((c) => c.id === selectedCommitId);
      const prev = idx > 0 ? orderedCommits[idx - 1] : null;
      const next = idx >= 0 && idx < orderedCommits.length - 1 ? orderedCommits[idx + 1] : null;
      return {
        prevLabel: prev ? `${prev.year} · ${prev.title}` : null,
        nextLabel: next ? `${next.year} · ${next.title}` : null,
        onPrev: prev ? () => handleSelectCommit(prev) : undefined,
        onNext: next ? () => handleSelectCommit(next) : undefined
      };
    }
    return { prevLabel: null, nextLabel: null, onPrev: undefined, onNext: undefined };
  }, [
    activeSection,
    orderedNodes,
    selectedNodeId,
    orderedCommits,
    selectedCommitId,
    handleSelectNode,
    handleSelectCommit
  ]);

  const highlightedCommitIds = useMemo(() => {
    const node = allNodesById.get(selectedNodeId);
    return new Set(node?.relatedCommitIds ?? []);
  }, [allNodesById, selectedNodeId]);

  const highlightedNodeIds = useMemo(() => {
    const commit = allCommitsById.get(selectedCommitId);
    return new Set(commit?.relatedNodeIds ?? []);
  }, [allCommitsById, selectedCommitId]);

  return (
    <div className="flex flex-col h-screen bg-[#0B0F17] text-slate-100 overflow-hidden">
      <TopBar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {activeSection === 'mlx' ? (
        <MlxModelsPage
          searchQuery={searchQuery}
          onResetSearch={() => setSearchQuery('')}
        />
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Interactive Navigation Column (~40% on desktop) */}
          <div className="flex-1 lg:flex-none lg:w-[42%] lg:min-w-[380px] lg:max-w-[540px] h-full overflow-hidden lg:border-r lg:border-slate-800/90">
            {activeSection === 'concepts' && (
              <SemanticTreePanel
                rootNode={semanticRoot}
                selectedNodeId={selectedNodeId}
                highlightedNodeIds={highlightedNodeIds}
                searchQuery={searchQuery}
                onSelectNode={handleSelectNode}
                onResetSearch={() => setSearchQuery('')}
              />
            )}

            {activeSection === 'timeline' && (
              <GitTreePanel
                events={orderedCommits}
                selectedCommitId={selectedCommitId}
                highlightedCommitIds={highlightedCommitIds}
                searchQuery={searchQuery}
                onSelectCommit={handleSelectCommit}
                onResetSearch={() => setSearchQuery('')}
              />
            )}
          </div>

          {/* Right Wide Reading Pane (~58% on desktop) */}
          <InspectorPanel
            selected={selectedEntity}
            allNodesById={allNodesById}
            allCommitsById={allCommitsById}
            onSelectNode={handleSelectNode}
            onSelectCommit={handleSelectCommit}
            prevLabel={sequentialNav.prevLabel}
            nextLabel={sequentialNav.nextLabel}
            onPrev={sequentialNav.onPrev}
            onNext={sequentialNav.onNext}
            mobileOpen={mobileReadingOpen}
            onCloseMobile={() => setMobileReadingOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
