import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  RefreshCw,
  RotateCcw,
  Scale,
  X
} from 'lucide-react';
import curatedCatalogJson from '../data/mlxCatalog.json';
import { MlxFamily, MlxModelEntry } from '../types/ai';
import {
  MLX_ABBREVIATION_GLOSSARY,
  MODEL_FORMAT_COMPARISON,
  decodeRepoNameTokens,
  parseHuggingFaceMlxModel,
  summarizeDecodedRepo
} from '../utils/mlxParser';

interface MlxModelsPageProps {
  searchQuery: string;
  onResetSearch: () => void;
}

const FAMILIES: ('All' | MlxFamily)[] = ['All', 'Qwen', 'Llama', 'DeepSeek', 'Gemma', 'Whisper'];

const DECODER_PRESETS = [
  'mlx-community/Qwen3-30B-A3B-Instruct-2507-4bit',
  'mlx-community/medgemma-2-26B-A4B-it-MLX-3bit',
  'bartowski/Qwen3-30B-A3B-Q4_K_M-GGUF',
  'unsloth/DeepSeek-R1-0528-Qwen3-8B-UD-Q4_K_XL',
  'Qwen/Qwen3-32B-AWQ',
  'google/gemma-3n-E4B-it',
  'nvidia/DeepSeek-R1-NVFP4'
];

type SortField = 'downloads' | 'ram' | 'recent';
type RamBudget = 'all' | 16 | 32 | 64;

interface HfApiModel {
  id: string;
  downloads?: number;
  likes?: number;
  lastModified?: string;
  tags?: string[];
  pipeline_tag?: string;
  library_name?: string;
}

export const MlxModelsPage: React.FC<MlxModelsPageProps> = ({
  searchQuery,
  onResetSearch
}) => {
  const curatedCatalog = curatedCatalogJson as MlxModelEntry[];

  const [models, setModels] = useState<MlxModelEntry[]>(curatedCatalog);
  const [dataSourceState, setDataSourceState] = useState<'loading' | 'live' | 'fallback'>('loading');
  const [selectedFamily, setSelectedFamily] = useState<'All' | MlxFamily>('All');
  const [maxRamGb, setMaxRamGb] = useState<RamBudget>('all');
  const [sortBy, setSortBy] = useState<SortField>('downloads');
  const [comparedIds, setComparedIds] = useState<string[]>([
    'mlx-community/Qwen3-30B-A3B-Instruct-2507-4bit',
    'mlx-community/gemma-3-27b-it-qat-4bit'
  ]);
  const [decoderRepoId, setDecoderRepoId] = useState<string>(DECODER_PRESETS[0]);
  const [selectedTokenIndex, setSelectedTokenIndex] = useState<number>(1);
  const [hfLookupState, setHfLookupState] = useState<{
    status: 'idle' | 'loading' | 'found' | 'not_found';
    data?: HfApiModel;
  }>({ status: 'idle' });
  const [showGlossary, setShowGlossary] = useState<boolean>(true);
  const [showFormats, setShowFormats] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const fetchLiveModels = useCallback(async () => {
    setDataSourceState('loading');
    try {
      const response = await fetch(
        'https://huggingface.co/api/models?author=mlx-community&sort=downloads&direction=-1&limit=45',
        { headers: { Accept: 'application/json' } }
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rawList = (await response.json()) as HfApiModel[];
      if (!Array.isArray(rawList) || rawList.length === 0) {
        throw new Error('Empty HF response');
      }

      const curatedMap = new Map(curatedCatalog.map((m) => [m.id.toLowerCase(), m]));
      const mergedMap = new Map<string, MlxModelEntry>();

      // Keep curated models first and enrich with live HF download/like counts if present
      for (const curated of curatedCatalog) {
        mergedMap.set(curated.id.toLowerCase(), curated);
      }

      for (const hfItem of rawList) {
        if (!hfItem.id) continue;
        const key = hfItem.id.toLowerCase();
        const existing = curatedMap.get(key);
        if (existing) {
          mergedMap.set(key, {
            ...existing,
            downloads: hfItem.downloads ?? existing.downloads,
            likes: hfItem.likes ?? existing.likes,
            lastModified: hfItem.lastModified
              ? hfItem.lastModified.slice(0, 10)
              : existing.lastModified,
            source: 'live'
          });
        } else {
          const parsed = parseHuggingFaceMlxModel(hfItem);
          mergedMap.set(key, parsed);
        }
      }

      setModels(Array.from(mergedMap.values()));
      setDataSourceState('live');
    } catch {
      setModels(curatedCatalog);
      setDataSourceState('fallback');
    }
  }, [curatedCatalog]);

  useEffect(() => {
    void fetchLiveModels();
  }, [fetchLiveModels]);

  const decodedTokens = useMemo(() => decodeRepoNameTokens(decoderRepoId), [decoderRepoId]);
  const repoSummary = useMemo(() => summarizeDecodedRepo(decoderRepoId), [decoderRepoId]);

  const safeTokenIdx =
    decodedTokens.length > 0 ? Math.min(selectedTokenIndex, decodedTokens.length - 1) : 0;
  const activeTokenInfo = decodedTokens[safeTokenIdx] ?? null;

  const lookupDecoderRepoOnHf = async () => {
    const target = repoSummary.normalizedId;
    if (!target || !target.includes('/')) {
      setHfLookupState({ status: 'not_found' });
      return;
    }
    setHfLookupState({ status: 'loading' });
    try {
      const encoded = target
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      const res = await fetch(`https://huggingface.co/api/models/${encoded}`, {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) {
        setHfLookupState({ status: 'not_found' });
        return;
      }
      const data = (await res.json()) as HfApiModel;
      setHfLookupState({ status: 'found', data });
    } catch {
      setHfLookupState({ status: 'not_found' });
    }
  };

  const filteredModels = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = models.filter((model) => {
      if (selectedFamily !== 'All' && model.family !== selectedFamily) {
        return false;
      }
      if (maxRamGb !== 'all' && model.estimatedRamGb > maxRamGb) {
        return false;
      }
      if (q) {
        const hay = [
          model.id,
          model.family,
          model.quantization,
          model.activeParams,
          model.summary,
          ...model.variantTags
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'ram') return a.estimatedRamGb - b.estimatedRamGb;
      if (sortBy === 'recent') return b.lastModified.localeCompare(a.lastModified);
      return b.downloads - a.downloads;
    });
  }, [models, selectedFamily, maxRamGb, searchQuery, sortBy]);

  const comparedModels = useMemo(
    () =>
      comparedIds
        .map((id) => models.find((m) => m.id === id))
        .filter((m): m is MlxModelEntry => Boolean(m)),
    [comparedIds, models]
  );

  const toggleCompare = (id: string) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const getRunCommand = (model: MlxModelEntry) => {
    if (model.family === 'Whisper') {
      return `uvx --from mlx-whisper mlx_whisper audio.wav --model ${model.id}`;
    }
    if (model.modality === 'Vision-Language') {
      return `uvx --from mlx-vlm mlx_vlm.generate --model ${model.id} --prompt "Popiš obrázek"`;
    }
    return `uvx --from mlx-lm mlx_lm.generate --model ${model.id} --prompt "Vysvětli kvantizaci QAT"`;
  };

  const handleCopyCommand = async (model: MlxModelEntry) => {
    const cmd = getRunCommand(model);
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(model.id);
      setTimeout(() => setCopiedId((curr) => (curr === model.id ? null : curr)), 1800);
    } catch {
      // Clipboard API unavailable in restricted iframe contexts
    }
  };

  const selectDecoderRepo = (repoId: string, scrollToTop = false) => {
    setDecoderRepoId(repoId);
    setSelectedTokenIndex(repoId.includes('/') ? 1 : 0);
    setHfLookupState({ status: 'idle' });
    if (scrollToTop) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto custom-scrollbar bg-[#0B0F17] ide-grid-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono text-sky-300">
              Hugging Face Hub · mlx-community · Apple Silicon MLX
            </div>
            <h1 className="text-lg font-semibold text-slate-100 tracking-tight">
              Otevřené modely na Hugging Face a Apple MLX
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Přehled otevřených vah komunity <span className="font-mono text-slate-200">mlx-community</span>, srovnání parametrů vedle sebe, formáty MLX/GGUF/NVFP4 a dekodér zkratek.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono text-slate-400">
              {dataSourceState === 'loading'
                ? 'Načítám Hugging Face API...'
                : dataSourceState === 'live'
                  ? `Live HF Hub · ${models.length} modelů`
                  : `Záložní katalog · ${models.length} modelů`}
            </span>
            <button
              type="button"
              onClick={() => void fetchLiveModels()}
              disabled={dataSourceState === 'loading'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#111827] hover:bg-slate-800 border border-slate-700/80 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataSourceState === 'loading' ? 'animate-spin' : ''}`}
              />
              Obnovit z HF
            </button>
          </div>
        </div>

        {/* Section 1: Universal Hugging Face Naming Decoder & Abbreviation Guide */}
        <section
          aria-label="Dekodér názvů a zkratek Hugging Face modelů"
          className="rounded-lg border border-slate-800/90 bg-[#111827]/95 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Univerzální dekodér názvů HF modelů (MLX, GGUF, AWQ, FP8, NVFP4, QAT, A4B)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Vložte libovolný název nebo URL z Hugging Face (např. bartowski, unsloth, Qwen, google, mlx-community) a klikněte na libovolnou část.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowGlossary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-md transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              {showGlossary ? 'Skrýt slovníček zkratek' : 'Zobrazit slovníček zkratek'}
            </button>
          </div>

          {/* Custom Repo Input & Preset Switcher */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <label htmlFor="custom-repo-decoder" className="text-xs font-mono text-slate-400 shrink-0">
                HF název nebo URL:
              </label>
              <input
                id="custom-repo-decoder"
                type="text"
                value={decoderRepoId}
                onChange={(e) => {
                  const val = e.target.value;
                  setDecoderRepoId(val);
                  setHfLookupState({ status: 'idle' });
                  setSelectedTokenIndex(val.includes('/') ? 1 : 0);
                }}
                placeholder="např. bartowski/Qwen3-30B-A3B-Q4_K_M-GGUF nebo google/gemma-3-27b-it"
                className="flex-1 min-w-0 px-3 py-1.5 text-xs font-mono bg-[#0B0F17] border border-slate-800 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
              {repoSummary.normalizedId.includes('/') && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void lookupDecoderRepoOnHf()}
                    disabled={hfLookupState.status === 'loading'}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-200 bg-[#0B0F17] hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    {hfLookupState.status === 'loading' ? 'Ověřuji...' : 'Ověřit na HF'}
                  </button>
                  <a
                    href={`https://huggingface.co/${repoSummary.normalizedId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/12 hover:bg-sky-500/20 border border-sky-500/40 rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>HF Repo</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-mono mr-1">Ukázky:</span>
              {DECODER_PRESETS.map((preset) => {
                const active = repoSummary.normalizedId === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => selectDecoderRepo(preset)}
                    className={`px-2.5 py-1 font-mono rounded-md border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-500/15 border-sky-400/60 text-sky-200'
                        : 'bg-[#0B0F17] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Token Breakdown Strip */}
          <div className="p-4 rounded-lg bg-[#0B0F17] border border-slate-800/90 space-y-3">
            {decodedTokens.length === 0 ? (
              <div className="text-xs text-slate-400">
                Zadejte název repozitáře nebo celou Hugging Face adresu výše.
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
                {decodedTokens.map((part, idx) => {
                  const isSelected = idx === safeTokenIdx;
                  const nextPart = decodedTokens[idx + 1];
                  return (
                    <React.Fragment key={`${part.raw}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => setSelectedTokenIndex(idx)}
                        className={`px-2 py-1 rounded border transition-colors ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-200 font-semibold'
                            : part.isOrg
                              ? 'bg-[#111827] border-slate-800 text-sky-300 hover:border-slate-600'
                              : 'bg-[#151D2C] border-slate-800 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        {part.raw}
                      </button>
                      {nextPart && (
                        <span aria-hidden="true" className="text-slate-500">
                          {part.isOrg ? '/' : '-'}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {activeTokenInfo && (
              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-baseline gap-2 text-xs">
                <span className="font-mono font-semibold text-emerald-300 shrink-0">
                  {activeTokenInfo.raw} · {activeTokenInfo.category}:
                </span>
                <span className="text-slate-200 leading-relaxed">
                  {activeTokenInfo.meaning}
                </span>
              </div>
            )}

            {/* Auto-Detected Format, Params, Memory & Optional Live HF Metadata */}
            {decodedTokens.length > 0 && (
              <div className="pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-slate-400">
                <span className="text-sky-300">{repoSummary.formatLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{repoSummary.paramsLabel}</span>
                {repoSummary.estimatedRamGb !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">~{repoSummary.estimatedRamGb} GB RAM/VRAM</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>Runtime: {repoSummary.runtimeLabel}</span>
                {hfLookupState.status === 'found' && hfLookupState.data && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300">
                      HF Hub: {(hfLookupState.data.downloads ?? 0).toLocaleString('cs-CZ')} stažení
                      {hfLookupState.data.pipeline_tag ? ` (${hfLookupState.data.pipeline_tag})` : ''}
                    </span>
                  </>
                )}
                {hfLookupState.status === 'not_found' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-300">Repozitář na veřejném HF Hubu nenalezen</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Structured Glossary Reference */}
          {showGlossary && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 pt-2">
              {MLX_ABBREVIATION_GLOSSARY.map((term) => (
                <div
                  key={term.token}
                  className="p-3.5 rounded-lg bg-[#0D131F] border border-slate-800/80 space-y-1.5"
                >
                  <div className="text-xs font-mono text-slate-400">{term.category}</div>
                  <div className="font-mono text-sm font-semibold text-sky-300">
                    {term.token}
                  </div>
                  <div className="text-xs font-medium text-slate-100">{term.shortMeaning}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {term.detailedExplanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 1B: Model Formats & Hardware Guide (MLX vs GGUF / llama.cpp vs NVFP4 vs MXFP4) */}
        <section
          aria-label="Porovnání formátů modelů MLX, GGUF a NVFP4"
          className="rounded-lg border border-slate-800/90 bg-[#111827]/95 overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Formáty vah: Apple MLX vs. GGUF (llama.cpp) vs. NVFP4 (NVIDIA)
                </h2>
                <p className="text-xs text-slate-400">
                  Srovnání formátů pro Apple Silicon, lokální CPU/GPU a akcelerátory NVIDIA Blackwell.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowFormats((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap"
            >
              {showFormats ? 'Skrýt tabulku formátů' : 'Zobrazit tabulku formátů'}
            </button>
          </div>

          {showFormats && (
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0E1420]">
                    <th className="py-3 px-4 font-medium text-slate-400 min-w-[180px]">Formát</th>
                    <th className="py-3 px-4 font-medium text-slate-400 min-w-[200px]">Matematika &amp; Kvantizace</th>
                    <th className="py-3 px-4 font-medium text-slate-400 min-w-[200px]">Cílový hardware</th>
                    <th className="py-3 px-4 font-medium text-slate-400 min-w-[180px]">Runtime / Nástroje</th>
                    <th className="py-3 px-4 font-medium text-slate-400 min-w-[240px]">Kdy jej stáhnout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {MODEL_FORMAT_COMPARISON.map((fmt) => (
                    <tr key={fmt.id} className="hover:bg-[#151D2C]/70 transition-colors">
                      <td className="py-3 px-4 align-top">
                        <div className="font-mono font-semibold text-sky-300">{fmt.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{fmt.creator}</div>
                      </td>
                      <td className="py-3 px-4 align-top space-y-1">
                        <div className="text-slate-200">{fmt.mathRepresentation}</div>
                        <div className="font-mono text-xs text-amber-300">{fmt.blockAndScale}</div>
                      </td>
                      <td className="py-3 px-4 align-top text-slate-200">{fmt.targetHardware}</td>
                      <td className="py-3 px-4 align-top font-mono text-xs text-emerald-300">
                        {fmt.runtimes}
                      </td>
                      <td className="py-3 px-4 align-top text-slate-300 leading-relaxed">
                        {fmt.whenToUse}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Section 2: Side-by-Side Comparison Matrix */}
        {comparedModels.length > 0 && (
          <section
            aria-label="Porovnání vybraných modelů vedle sebe"
            className="rounded-lg border border-slate-800/90 bg-[#111827]/95 overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Porovnání parametrů vedle sebe ({comparedModels.length}/4)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setComparedIds([])}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Vyčistit porovnání
              </button>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-[#0E1420]">
                    <th className="py-3 px-4 font-medium text-slate-400 w-44">Parametr</th>
                    {comparedModels.map((model) => (
                      <th key={model.id} className="py-3 px-4 font-mono text-slate-100 min-w-[220px]">
                        <div className="flex items-start justify-between gap-2">
                          <span className="truncate">{model.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(model.id)}
                            aria-label={`Odebrat ${model.name} z porovnání`}
                            className="text-slate-500 hover:text-slate-200 shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Rodina & Architektura</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 text-slate-200">
                        {m.family} · {m.isMoe ? 'MoE (Mixture of Experts)' : 'Dense'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Celkové parametry</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-100">
                        {m.totalParams}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Aktivní na token</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono tabular-nums text-emerald-300">
                        {m.activeParams}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Kvantizace / Formát</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono text-amber-300">
                        {m.quantization}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Odhad Unified Memory</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono tabular-nums text-sky-300">
                        ~{m.estimatedRamGb} GB RAM
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Doporučený Mac</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 text-slate-300">
                        {m.recommendedChip}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Kontext & Modalita</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-300">
                        {m.contextWindow} · {m.modality}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Stažení (HF Hub)</td>
                    {comparedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono tabular-nums text-slate-200">
                        {m.downloads.toLocaleString('cs-CZ')}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Section 3: Family Filter Toolbar & Model Catalog */}
        <section aria-label="Katalog MLX modelů" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {FAMILIES.map((family) => {
                const isActive = selectedFamily === family;
                return (
                  <button
                    key={family}
                    type="button"
                    onClick={() => setSelectedFamily(family)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-sky-500/15 border-sky-400/60 text-sky-200'
                        : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {family === 'All' ? 'Všechny rodiny' : family}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs shrink-0">
              <div className="flex items-center gap-2">
                <label htmlFor="mlx-ram-filter" className="text-slate-400">
                  Paměť Mac:
                </label>
                <select
                  id="mlx-ram-filter"
                  value={String(maxRamGb)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMaxRamGb(val === 'all' ? 'all' : (Number(val) as 16 | 32 | 64));
                  }}
                  className="bg-[#111827] border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  <option value="all">Všechny RAM</option>
                  <option value="16">do 16 GB RAM</option>
                  <option value="32">do 32 GB RAM</option>
                  <option value="64">do 64 GB RAM</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="mlx-sort" className="text-slate-400">
                  Řadit podle:
                </label>
                <select
                  id="mlx-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortField)}
                  className="bg-[#111827] border border-slate-800 rounded-md px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  <option value="downloads">Počet stažení</option>
                  <option value="ram">Náročnost na RAM</option>
                  <option value="recent">Poslední aktualizace</option>
                </select>
              </div>
            </div>
          </div>

          {dataSourceState === 'loading' && models.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-lg border border-slate-800 bg-[#111827] animate-pulse"
                />
              ))}
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="p-8 rounded-lg border border-slate-800 bg-[#111827] text-center space-y-3">
              <p className="text-sm font-medium text-slate-200">
                Pro zvolený filtr a hledání nebyl nalezen žádný MLX model.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFamily('All');
                  setMaxRamGb('all');
                  onResetSearch();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/15 border border-sky-500/40 rounded-md hover:bg-sky-500/25 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Resetovat filtry
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80 border border-slate-800/90 rounded-lg bg-[#111827]/90 overflow-hidden">
              {filteredModels.map((model) => {
                const isCompared = comparedIds.includes(model.id);
                const isCopied = copiedId === model.id;

                return (
                  <article
                    key={model.id}
                    className="p-4 sm:p-5 hover:bg-[#151D2C]/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono tabular-nums text-slate-400">
                        <span className="text-sky-300 font-medium">{model.family}</span>
                        <span aria-hidden="true">·</span>
                        <span>{model.totalParams} celkem</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-300">{model.activeParams} aktivních</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300">{model.quantization}</span>
                        <span aria-hidden="true">·</span>
                        <span>~{model.estimatedRamGb} GB RAM</span>
                        <span aria-hidden="true">·</span>
                        <span>{model.downloads.toLocaleString('cs-CZ')} stažení</span>
                      </div>

                      <h3 className="font-mono text-sm font-semibold text-slate-100 break-all">
                        {model.id}
                      </h3>

                      <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                        {model.summary}
                      </p>

                      <div className="text-xs font-mono text-slate-400">
                        Tagy: {model.variantTags.join(' · ')} · Doporučeno: {model.recommendedChip}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => selectDecoderRepo(model.id, true)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-[#0B0F17] border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap"
                      >
                        Dekódovat název
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyCommand(model)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white bg-[#0B0F17] border border-slate-800 hover:border-slate-700 rounded-md transition-colors whitespace-nowrap"
                        title={getRunCommand(model)}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Zkopírováno</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                            <span>CLI příkaz</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCompare(model.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                          isCompared
                            ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                            : 'bg-[#0B0F17] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>{isCompared ? 'V porovnání' : 'Porovnat'}</span>
                      </button>

                      <a
                        href={`https://huggingface.co/${model.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/12 hover:bg-sky-500/20 border border-sky-500/40 rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>HF Repo</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
