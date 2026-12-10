import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  FileText,
  FlaskConical,
  Info,
  X
} from 'lucide-react';
import { GitMilestone, SelectedEntity, SemanticNode, SourceKind, SourceReference } from '../types/ai';
import { ConceptDiagram, MilestoneDiagram } from './ConceptDiagrams';

const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  paper: 'Původní článek',
  study: 'Studie & přehled',
  docs: 'Dokumentace & kurz'
};

interface InspectorPanelProps {
  selected: SelectedEntity | null;
  allNodesById: Map<string, SemanticNode>;
  allCommitsById: Map<string, GitMilestone>;
  onSelectNode: (node: SemanticNode) => void;
  onSelectCommit: (commit: GitMilestone) => void;
  prevLabel?: string | null;
  nextLabel?: string | null;
  onPrev?: () => void;
  onNext?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const OverfittingInteractiveChart: React.FC = () => {
  const [epoch, setEpoch] = useState<number>(52);

  // Normalized progress t in [0, 1] across epochs 1..100
  const t = (epoch - 1) / 99;
  const x = 42 + t * 250;

  // Training loss monotonically decreases
  const trainLoss = Math.max(0.08, 0.92 * Math.exp(-2.8 * t) + 0.06);
  const trainY = 122 - trainLoss * 94;

  // Validation loss decreases until t ~ 0.52 (epoch ~52), then rises (overfitting)
  const optimalT = 0.52;
  const valLoss =
    t <= optimalT
      ? 0.88 * Math.exp(-2.4 * t) + 0.14
      : 0.88 * Math.exp(-2.4 * optimalT) + 0.14 + Math.pow((t - optimalT) * 1.45, 2) * 0.72;
  const valY = Math.max(22, 122 - valLoss * 94);

  const regime =
    epoch < 38
      ? {
          label: 'Podučení (Underfitting)',
          colorClass: 'text-slate-300',
          desc: 'Model se ještě nenaučil základní vzorce v datech – klesá trénovací i validační chyba.'
        }
      : epoch <= 60
        ? {
            label: 'Optimální bod (Early Stopping)',
            colorClass: 'text-amber-300',
            desc: 'Validační chyba je na minimu. Zde je ideální trénink zastavit pro nejlepší generalizaci.'
          }
        : {
            label: 'Přetrénování (Overfitting)',
            colorClass: 'text-rose-300',
            desc: 'Model si začíná pamatovat šum trénovací sady – validační chyba na nových datech roste.'
          };

  return (
    <div className="pt-5 border-t border-slate-800/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-slate-400">
          Interaktivní křivka ztráty: Kdy nastává přetrénování
        </h3>
        <span className={`text-xs font-mono font-medium ${regime.colorClass}`}>
          {regime.label}
        </span>
      </div>

      <div className="bg-[#0B0F17] border border-slate-800 rounded-lg p-4 space-y-3">
        <svg
          viewBox="0 0 320 150"
          className="w-full h-auto max-h-60"
          role="img"
          aria-label="Interaktivní graf trénovací a validační ztráty podle počtu epoch"
        >
          {/* Axes */}
          <line x1="34" y1="18" x2="34" y2="122" stroke="#334155" strokeWidth="1.2" />
          <line x1="34" y1="122" x2="302" y2="122" stroke="#334155" strokeWidth="1.2" />

          {/* Optimal Early Stopping guide */}
          <line
            x1="172"
            y1="20"
            x2="172"
            y2="122"
            stroke="#FBBF24"
            strokeWidth="1"
            strokeDasharray="4 3"
            opacity="0.55"
          />

          {/* Training Loss curve */}
          <path
            d="M 42 30 C 90 78, 150 98, 292 114"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Validation Loss curve */}
          <path
            d="M 42 36 C 90 76, 138 78, 172 74 C 215 70, 255 46, 292 26"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Interactive Epoch Cursor Line */}
          <line
            x1={x}
            y1="20"
            x2={x}
            y2="122"
            stroke="#E2E8F0"
            strokeWidth="1"
            strokeDasharray="2 2"
            opacity="0.7"
          />
          <circle cx={x} cy={trainY} r="4" fill="#38BDF8" stroke="#0B0F17" strokeWidth="1.5" />
          <circle cx={x} cy={valY} r="4" fill="#34D399" stroke="#0B0F17" strokeWidth="1.5" />

          {/* Static Reference Labels */}
          <text x="172" y="14" textAnchor="middle" fill="#FBBF24" fontSize="9" fontFamily="JetBrains Mono">
            Early Stopping
          </text>
          <text x="235" y="106" fill="#38BDF8" fontSize="9" fontFamily="JetBrains Mono">
            Training Loss
          </text>
          <text x="220" y="34" fill="#34D399" fontSize="9" fontFamily="JetBrains Mono">
            Validation Loss
          </text>
          <text x="98" y="138" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
            Underfitting
          </text>
          <text x="242" y="138" textAnchor="middle" fill="#FB7185" fontSize="9" fontFamily="JetBrains Mono">
            Overfitting
          </text>
        </svg>

        <div className="space-y-2 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
            <label htmlFor="overfitting-epoch-slider" className="text-slate-300">
              Trénovací epocha: <span className="text-slate-100 font-semibold">{epoch} / 100</span>
            </label>
            <div className="flex items-center gap-3">
              <span className="text-sky-300">Train Loss: {trainLoss.toFixed(2)}</span>
              <span className="text-emerald-300">Val Loss: {valLoss.toFixed(2)}</span>
            </div>
          </div>

          <input
            id="overfitting-epoch-slider"
            type="range"
            min={1}
            max={100}
            value={epoch}
            onChange={(e) => setEpoch(Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />

          <p className="text-xs text-slate-400 leading-relaxed">{regime.desc}</p>
        </div>
      </div>
    </div>
  );
};

interface AttentionTokenProfile {
  token: string;
  explanation: string;
  weights: { target: string; weight: number }[];
}

const ATTENTION_SENTENCE: AttentionTokenProfile[] = [
  {
    token: 'Banka',
    explanation: 'Token „Banka“ je na začátku věty nejednoznačný (finanční ústav vs. břeh řeky) – nejvíce pozornosti proto směřuje ke slovu „řeky“ a slovesu „zamítla“.',
    weights: [
      { target: 'řeky', weight: 46 },
      { target: 'zamítla', weight: 31 },
      { target: 'úvěr,', weight: 23 }
    ]
  },
  {
    token: 'u',
    explanation: 'Předložka „u“ spojuje podstatné jméno „Banka“ s místním určením „řeky“.',
    weights: [
      { target: 'řeky', weight: 58 },
      { target: 'Banka', weight: 34 },
      { target: 'vyschla', weight: 8 }
    ]
  },
  {
    token: 'řeky',
    explanation: 'Slovo „řeky“ úzce váže jak na „Banka“, tak na sloveso „vyschla“ na konci souvětí.',
    weights: [
      { target: 'vyschla', weight: 52 },
      { target: 'Banka', weight: 32 },
      { target: 'u', weight: 16 }
    ]
  },
  {
    token: 'zamítla',
    explanation: 'Sloveso „zamítla“ spojuje podmět „Banka“ (instituce) s předmětem „úvěr“.',
    weights: [
      { target: 'Banka', weight: 54 },
      { target: 'úvěr,', weight: 38 },
      { target: 'protože', weight: 8 }
    ]
  },
  {
    token: 'úvěr,',
    explanation: '„úvěr“ jednoznačně propojuje význam s finanční institucí „Banka“ a akcí „zamítla“.',
    weights: [
      { target: 'Banka', weight: 61 },
      { target: 'zamítla', weight: 31 },
      { target: 'protože', weight: 8 }
    ]
  },
  {
    token: 'protože',
    explanation: 'Spojka „protože“ přenáší příčinnou vazbu mezi hlavní větou („zamítla“) a důvodem („vyschla“).',
    weights: [
      { target: 'vyschla', weight: 49 },
      { target: 'zamítla', weight: 39 },
      { target: 'řeky', weight: 12 }
    ]
  },
  {
    token: 'vyschla',
    explanation: 'Self-Attention okamžitě propojí „vyschla“ přes celou větu se slovem „řeky“ (74 %), i když je od něj vzdáleno 4 slova.',
    weights: [
      { target: 'řeky', weight: 74 },
      { target: 'Banka', weight: 18 },
      { target: 'protože', weight: 8 }
    ]
  }
];

const SelfAttentionVisualizer: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(6);
  const current = ATTENTION_SENTENCE[activeIdx] ?? ATTENTION_SENTENCE[6];
  const weightMap = new Map(current.weights.map((w) => [w.target, w.weight]));

  return (
    <div className="pt-5 border-t border-slate-800/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-slate-400">
          Interaktivní Self-Attention: Která slova spolu ve větě souvisí?
        </h3>
        <span className="text-xs font-mono text-sky-300">
          Dotaz (Query): „{current.token}“
        </span>
      </div>

      <div className="bg-[#0B0F17] border border-slate-800 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {ATTENTION_SENTENCE.map((item, idx) => {
            const isSelected = idx === activeIdx;
            const targetWeight = weightMap.get(item.token);
            return (
              <button
                key={`${item.token}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-2.5 py-1.5 rounded-md border text-xs font-mono transition-colors ${
                  isSelected
                    ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-semibold'
                    : targetWeight
                      ? 'bg-emerald-500/12 border-emerald-400/50 text-emerald-200'
                      : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {item.token}
                {!isSelected && targetWeight !== undefined && (
                  <span className="ml-1.5 text-emerald-300 tabular-nums">{targetWeight}%</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          {current.weights.map((w) => (
            <div key={w.target} className="flex items-center gap-3 text-xs font-mono">
              <span className="w-20 text-slate-300 truncate">{w.target}</span>
              <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-200"
                  style={{ width: `${w.weight}%` }}
                />
              </div>
              <span className="w-10 text-right tabular-nums text-emerald-300">{w.weight}%</span>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">{current.explanation}</p>
      </div>
    </div>
  );
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selected,
  allNodesById,
  allCommitsById,
  onSelectNode,
  onSelectCommit,
  prevLabel,
  nextLabel,
  onPrev,
  onNext,
  mobileOpen,
  onCloseMobile
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const renderContent = () => {
    if (!selected) {
      return (
        <div className="p-8 text-sm text-slate-400 max-w-2xl mx-auto">
          Vyberte libovolný pojem nebo historický milník v levém sloupci pro zobrazení podrobného výkladu.
        </div>
      );
    }

    const item = selected.item;
    const title = selected.kind === 'node' ? selected.item.label : selected.item.title;
    const subtitle =
      selected.kind === 'node'
        ? `${selected.item.category} · ${selected.item.abbr} · ${selected.item.path}`
        : `${selected.item.year} · ${selected.item.hash} · ${selected.item.category} · ${selected.item.authors}`;

    const linkedCommits =
      selected.kind === 'node'
        ? selected.item.relatedCommitIds
            .map((id) => allCommitsById.get(id))
            .filter((c): c is GitMilestone => Boolean(c))
        : [];

    const linkedNodes =
      selected.kind === 'commit'
        ? selected.item.relatedNodeIds
            .map((id) => allNodesById.get(id))
            .filter((n): n is SemanticNode => Boolean(n))
        : [];

    const normalizedSources: SourceReference[] = [
      ...(item.sources ?? []),
      ...(selected.kind === 'node' &&
      selected.item.referenceUrl &&
      !(item.sources ?? []).some((s) => s.url === selected.item.referenceUrl)
        ? [
            {
              title: selected.item.referenceLabel ?? selected.item.referenceUrl,
              authors: 'Google Developers',
              year: 'Kurz',
              kind: 'docs' as const,
              url: selected.item.referenceUrl
            }
          ]
        : [])
    ];

    const showNlpDiagram =
      (selected.kind === 'node' &&
        (selected.item.id === 'transformer' || selected.item.id === 'llm')) ||
      (selected.kind === 'commit' &&
        (selected.item.id === 'transformer_hist' ||
          selected.item.id === 'bert_2018' ||
          selected.item.id === 't5_2019' ||
          selected.item.id === 'gpt1_2018'));

    return (
      <div className="flex flex-col h-full">
        {/* Reading Header */}
        <div className="px-6 xl:px-10 py-4 border-b border-slate-800/90 flex items-start justify-between gap-4 shrink-0 bg-[#111827]/70">
          <div className="max-w-3xl min-w-0 space-y-1">
            <div className="text-xs font-mono tabular-nums text-sky-300 truncate">
              {subtitle}
            </div>
            <h1 className="text-lg font-semibold text-slate-100 leading-snug">{title}</h1>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Zpět na seznam"
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wide Editorial Reading Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-3xl mx-auto px-6 xl:px-10 py-6 space-y-6">
            {/* 1. Definice */}
            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-sky-400" />
                Definice a koncept
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">{item.description}</p>
              {selected.kind === 'node' &&
                selected.item.keyModels &&
                selected.item.keyModels.length > 0 && (
                  <div className="pt-1 text-xs font-mono text-slate-400">
                    <span className="text-slate-300">Klíčové modely a formáty: </span>
                    {selected.item.keyModels.join(' · ')}
                  </div>
                )}
            </div>

            {/* 2. Princip */}
            <div className="pt-5 border-t border-slate-800/80 space-y-2">
              <h2 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                Hlavní princip fungování
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">{item.principles}</p>
            </div>

            {/* 3. Matematika */}
            <div className="pt-5 border-t border-slate-800/80 space-y-2">
              <h2 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                Matematicko–algoritmický aparát
              </h2>
              <pre className="text-xs font-mono text-emerald-300 bg-[#0B0F17] border border-slate-800 rounded-md p-4 whitespace-pre-wrap leading-relaxed">
                {item.math}
              </pre>
            </div>

            {/* 4. Případová studie */}
            {item.example && (
              <div className="pt-5 border-t border-slate-800/80 space-y-2.5">
                <h2 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-purple-400" />
                  Případová studie z historie AI
                </h2>
                <h3 className="text-sm font-semibold text-slate-100">{item.example.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.example.summary}</p>
                <p className="text-sm text-slate-300 leading-relaxed">{item.example.detail}</p>
                <div className="pt-1 text-xs font-mono text-slate-300 leading-relaxed">
                  <span className="text-sky-300 font-semibold">Technické řešení: </span>
                  {item.example.mathContext}
                </div>
              </div>
            )}

            {/* Interactive Overfitting Chart */}
            {selected.kind === 'node' && selected.item.id === 'overfitting' && (
              <OverfittingInteractiveChart />
            )}

            {/* Interactive Self-Attention Visualizer */}
            {((selected.kind === 'node' && selected.item.id === 'transformer') ||
              (selected.kind === 'commit' && selected.item.id === 'transformer_hist')) && (
              <SelfAttentionVisualizer />
            )}

            {/* Paper-Inspired Concept & Milestone Diagrams */}
            {selected.kind === 'node' ? (
              <ConceptDiagram nodeId={selected.item.id} />
            ) : (
              <MilestoneDiagram commitId={selected.item.id} />
            )}

            {/* NLP Architecture Diagram (DeepLearning.AI) */}
            {showNlpDiagram && (
              <div className="pt-5 border-t border-slate-800/80 space-y-2.5">
                <h2 className="text-xs font-semibold text-slate-400">
                  Větvení jazykových modelů (DeepLearning.AI / LLM-book.com)
                </h2>
                <div className="rounded-md overflow-hidden bg-white border border-slate-700/70">
                  <img
                    src="./assets/aistudio/LLMs-timeline_d6e0a65e.png"
                    alt="A Recent History of Language AI — Decoder-only, Encoder-only a Encoder-Decoder"
                    className="w-full h-auto object-contain"
                    loading="lazy"
                  />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Po zavedení Attention (2017) se NLP rozdělilo na Decoder-only (GPT), Encoder-only (BERT, RoBERTa) a Encoder-Decoder (T5, Switch, Flan-T5).
                </p>
              </div>
            )}

            {/* Verified Academic Sources & Papers */}
            {normalizedSources.length > 0 && (
              <div className="pt-5 border-t border-slate-800/80 space-y-2.5">
                <h2 className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  Zdroje a původní studie
                </h2>
                <ul className="divide-y divide-slate-800/70">
                  {normalizedSources.map((src) => (
                    <li key={src.url} className="py-2.5 first:pt-1 last:pb-0">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums text-slate-400">
                            <span className="text-emerald-300">{src.year}</span>
                            <span aria-hidden="true">·</span>
                            <span>{src.authors}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-300">{SOURCE_KIND_LABELS[src.kind]}</span>
                          </div>
                          <div className="text-sm font-medium text-sky-300 group-hover:text-sky-200 group-hover:underline underline-offset-4 leading-snug">
                            {src.title}
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-sky-300 shrink-0 mt-1 transition-colors" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Cross-Links between 1. Pojmy and 2. Vývoj */}
            {(linkedCommits.length > 0 || linkedNodes.length > 0) && (
              <div className="pt-5 border-t border-slate-800/80 space-y-2.5">
                <h2 className="text-xs font-semibold text-slate-400">
                  {selected.kind === 'node'
                    ? 'Související milníky v kroku 2. Vývoj'
                    : 'Související koncepty v kroku 1. Pojmy'}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {linkedCommits.map((commit) => (
                    <button
                      key={commit.id}
                      type="button"
                      onClick={() => onSelectCommit(commit)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-200 bg-[#151D2C] hover:bg-slate-800 border border-slate-700/80 rounded-md transition-colors"
                    >
                      <span className="tabular-nums text-sky-300">{commit.year}</span>
                      <span>{commit.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                  {linkedNodes.map((node) => (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onSelectNode(node)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#151D2C] hover:bg-slate-800 border border-slate-700/80 rounded-md transition-colors"
                    >
                      <span>{node.label}</span>
                      <span className="font-mono text-emerald-300">({node.abbr})</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sequential Prev / Next Navigation */}
            {(onPrev || onNext) && (
              <div className="pt-5 border-t border-slate-800/80 flex items-center justify-between gap-3">
                {onPrev && prevLabel ? (
                  <button
                    type="button"
                    onClick={onPrev}
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white bg-[#111827] hover:bg-slate-800 border border-slate-800 rounded-md transition-colors min-w-0 max-w-[48%]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">Předchozí: {prevLabel}</span>
                  </button>
                ) : (
                  <span />
                )}

                {onNext && nextLabel && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs text-sky-200 hover:text-white bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/40 rounded-md transition-colors min-w-0 max-w-[48%] ml-auto"
                  >
                    <span className="truncate">Další: {nextLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Wide Reading Pane */}
      <main
        aria-label="Čtecí panel výkladu"
        className="hidden lg:flex flex-col flex-1 bg-[#0E1420]/65 overflow-hidden"
      >
        {renderContent()}
      </main>

      {/* Mobile / Tablet Slide-over Reading Sheet */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={onCloseMobile}
        >
          <div
            className="w-full max-w-xl h-full bg-[#111827] border-l border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderContent()}
          </div>
        </div>
      )}
    </>
  );
};
