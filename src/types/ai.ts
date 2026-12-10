export type BranchId = 'core' | 'nlp' | 'encoder' | 'encdec' | 'speech' | 'vision';

export type EraId = 'roots' | '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s';

export type CommitEventType = 'commit' | 'branch' | 'merge' | 'winter';

export type SourceKind = 'paper' | 'study' | 'docs';

export interface SourceReference {
  title: string;
  authors: string;
  year: string;
  kind: SourceKind;
  url: string;
}

export interface CaseStudy {
  title: string;
  summary: string;
  detail: string;
  mathContext: string;
}

export interface SemanticNode {
  id: string;
  label: string;
  abbr: string;
  category: string;
  path: string;
  keyModels?: string[];
  description: string;
  principles: string;
  math: string;
  example?: CaseStudy;
  referenceUrl?: string;
  referenceLabel?: string;
  sources?: SourceReference[];
  relatedCommitIds: string[];
  children: SemanticNode[];
}

export interface GitMilestone {
  id: string;
  hash: string;
  year: string;
  era: EraId;
  title: string;
  lane: 0 | 1 | 2 | 3 | 4 | 5;
  branch: BranchId;
  eventType: CommitEventType;
  parents: string[];
  category: string;
  authors: string;
  description: string;
  principles: string;
  math: string;
  example?: CaseStudy;
  sources?: SourceReference[];
  relatedNodeIds: string[];
}

export type MlxFamily = 'Qwen' | 'Llama' | 'DeepSeek' | 'Gemma' | 'Whisper' | 'Other';

export interface MlxModelEntry {
  id: string;
  name: string;
  family: MlxFamily;
  totalParams: string;
  activeParams: string;
  isMoe: boolean;
  quantization: string;
  variantTags: string[];
  estimatedRamGb: number;
  recommendedChip: string;
  contextWindow: string;
  modality: 'Text' | 'Vision-Language' | 'Reasoning' | 'Speech (STT)';
  downloads: number;
  likes: number;
  lastModified: string;
  summary: string;
  source: 'curated' | 'live';
}

export interface AbbreviationTokenInfo {
  token: string;
  category: 'Architektura' | 'Ladění' | 'Kvantizace' | 'Formát' | 'Ekosystém';
  shortMeaning: string;
  detailedExplanation: string;
  exampleUsage: string;
}

export interface ModelFormatSpec {
  id: string;
  name: string;
  creator: string;
  mathRepresentation: string;
  blockAndScale: string;
  targetHardware: string;
  runtimes: string;
  whenToUse: string;
}

export type SelectedEntity =
  | { kind: 'node'; item: SemanticNode }
  | { kind: 'commit'; item: GitMilestone };
