import {
  AbbreviationTokenInfo,
  MlxFamily,
  MlxModelEntry,
  ModelFormatSpec
} from '../types/ai';

export const MODEL_FORMAT_COMPARISON: ModelFormatSpec[] = [
  {
    id: 'mlx',
    name: 'Apple MLX (safetensors)',
    creator: 'Apple (ml-explore) & mlx-community',
    mathRepresentation: 'Afinní skupinová kvantizace (typicky skupiny po 64 vahách)',
    blockAndScale: '4bit / 6bit / 8bit / DWQ / QAT + bf16',
    targetHardware: 'Exkluzivně Apple Silicon (M1 / M2 / M3 / M4 / M5 Unified Memory)',
    runtimes: 'mlx-lm, mlx-vlm, mlx-whisper, LM Studio, Ollama (Mac)',
    whenToUse: 'Nejvyšší rychlost a nejnižší režie na každém Macu se sjednocenou pamětí.'
  },
  {
    id: 'gguf',
    name: 'GGUF (formát llama.cpp)',
    creator: 'Georgi Gerganov & komunita llama.cpp (nástupce GGML)',
    mathRepresentation: 'Smíšená bloková celočíselná kvantizace (k-quants & i-quants)',
    blockAndScale: 'Q4_K_M, Q5_K_M, Q8_0, IQ4_XS (~4,5–4,8 bitu/váhu)',
    targetHardware: 'Univerzální: x86/ARM CPU, starší NVIDIA RTX 30/40, AMD i Mac',
    runtimes: 'llama.cpp, Ollama, LM Studio, KoboldCpp',
    whenToUse: 'Nejlepší přenositelnost, částečný offload mezi VRAM a RAM, nebo na Windows/Linux GPU.'
  },
  {
    id: 'nvfp4',
    name: 'NVFP4 (NVIDIA Blackwell)',
    creator: 'NVIDIA (Blackwell Tensor Cores)',
    mathRepresentation: 'Nativní 4-bitový float (E2M1) s dvoustupňovým škálováním',
    blockAndScale: 'Blok 16 vah + FP8 (E4M3) škála (~4,5 bitu/váhu)',
    targetHardware: 'NVIDIA Blackwell (RTX řada 50, B200 / B300 datacentra)',
    runtimes: 'TensorRT-LLM, vLLM, moderní llama.cpp s CUDA Blackwell',
    whenToUse: 'Maximální propustnost a 95–99 % přesnost na nejnovějších NVIDIA Blackwell kartách.'
  },
  {
    id: 'mxfp4',
    name: 'MXFP4 (Open Microscaling)',
    creator: 'Open Compute Project (OCP)',
    mathRepresentation: '4-bitový float (E2M1) s mocninnou exponentní škálou',
    blockAndScale: 'Blok 32 vah + E8M0 škála (~4,25 bitu/váhu)',
    targetHardware: 'Multi-vendor akcelerátory (AMD Instinct MI355X, NVIDIA Blackwell)',
    runtimes: 'vLLM, ROCm, llama.cpp',
    whenToUse: 'Otevřený průmyslový standard pro datacentra s AMD nebo smíšenými akcelerátory.'
  },
  {
    id: 'safetensors',
    name: 'Safetensors (FP16 / BF16 / FP8)',
    creator: 'Hugging Face',
    mathRepresentation: 'Plná nebo poloviční plovoucí přesnost bez ztrátové komprese',
    blockAndScale: '16 bitů (BF16/FP16) nebo 8 bitů (FP8 E4M3)',
    targetHardware: 'Datacentrové GPU (H100/H200/A100) a zdroj pro konverze',
    runtimes: 'PyTorch, Transformers, vLLM, SGLang',
    whenToUse: 'Pro další trénink (fine-tuning), destilaci nebo převod do MLX / GGUF.'
  }
];

export const MLX_ABBREVIATION_GLOSSARY: AbbreviationTokenInfo[] = [
  {
    token: 'A3B / A4B / A22B',
    category: 'Architektura',
    shortMeaning: 'Aktivní parametry na jeden token (MoE)',
    detailedExplanation:
      'U řídkých modelů Mixture-of-Experts (MoE) udává první číslo celkové parametry v RAM (např. 30B), zatímco A3B či A4B znamená, že se pro jeden token aktivují jen 3 nebo 4 miliardy parametrů. Generování je tak násobně rychlejší.',
    exampleUsage: 'Qwen3-30B-A3B-Instruct-4bit (30B celkem, 3B aktivních)'
  },
  {
    token: 'it / Instruct',
    category: 'Ladění',
    shortMeaning: 'Instruct-Tuned (doladěno pro dialog a úkoly)',
    detailedExplanation:
      'Označuje model doladěný pomocí SFT a chatovací šablony pro plnění instrukcí a rozhovor. Základní (Base / pt) varianty bez této přípony jen doplňují text.',
    exampleUsage: 'gemma-3-27b-it-qat-4bit'
  },
  {
    token: 'QAT',
    category: 'Kvantizace',
    shortMeaning: 'Quantization-Aware Training',
    detailedExplanation:
      'Model byl již během tréninku vystaven simulaci 4-bitového zaokrouhlování. Váhy jsou vůči kompresi odolné a 4-bitová QAT verze drží kvalitu téměř na úrovni 16-bitu.',
    exampleUsage: 'gemma-3-27b-it-qat-4bit'
  },
  {
    token: 'DWQ',
    category: 'Kvantizace',
    shortMeaning: 'Distilled Weight Quantization (MLX)',
    detailedExplanation:
      'Metoda používaná v MLX: přesnější učitelský model (např. 6-bit/bf16) destiluje výstupní pravděpodobnosti do 4-bitových vah se škálami optimalizovanými učením.',
    exampleUsage: 'Qwen3-8B-4bit-DWQ'
  },
  {
    token: 'GGUF / Q4_K_M / Q8_0',
    category: 'Formát',
    shortMeaning: 'Kontejner a k-kvanty pro llama.cpp',
    detailedExplanation:
      'GGUF (GPT-Generated Unified Format) ukládá váhy, tokenizér i šablonu do jediného souboru pro llama.cpp/Ollamu. Q4_K_M drží důležité vrstvy pozornosti v 6–8 bitech a zbytek ve 4 bitech; Q8_0 je téměř bezztrátový 8-bit.',
    exampleUsage: 'Qwen3-30B-A3B-Q4_K_M.gguf (llama.cpp)'
  },
  {
    token: 'NVFP4 / MXFP4',
    category: 'Formát',
    shortMeaning: '4-bitové float formáty pro GPU akcelerátory',
    detailedExplanation:
      'NVFP4 je nativní formát NVIDIA Blackwell (E2M1 nad bloky 16 vah s FP8 škálou); MXFP4 je otevřený standard OCP (blok 32 vah, E8M0 škála). Na Macu s Apple Silicon nemají hardwarovou akceleraci – tam volte MLX.',
    exampleUsage: 'DeepSeek-R1-NVFP4 (RTX 5090 / B200)'
  },
  {
    token: '4bit / 6bit / 8bit / bf16',
    category: 'Kvantizace',
    shortMeaning: 'Bitová šířka uložení vah modelu',
    detailedExplanation:
      '4bit zabere zhruba 4× méně Unified Memory než bf16 (Brain Float 16) a výrazně zrychlí čtení z paměti; 8bit nabízí téměř nulovou ztrátu kvality za cenu dvojnásobné RAM.',
    exampleUsage: 'Llama-3.3-70B-Instruct-4bit (~40 GB RAM vs. ~140 GB bf16)'
  },
  {
    token: 'MoE / 16E / Thinking',
    category: 'Architektura',
    shortMeaning: 'Směs expertů & krokové uvažování',
    detailedExplanation:
      'MoE (např. 16E = 16 expertů) směruje každý token jen k několika expertům. Thinking / R1 / Distill značí modely s vnitřním uvažováním (<think>) před finální odpovědí.',
    exampleUsage: 'Llama-4-Scout-17B-16E-Instruct-4bit'
  }
];

export interface DecodedTokenPart {
  raw: string;
  meaning: string | null;
  category: string | null;
}

export function decodeRepoNameTokens(repoId: string): DecodedTokenPart[] {
  const cleanName = repoId.includes('/') ? repoId.split('/').slice(1).join('/') : repoId;
  const parts = cleanName.split(/[-_.]/).filter(Boolean);

  return parts.map((raw) => {
    const lower = raw.toLowerCase();

    if (/^a\d+(\.\d+)?b$/i.test(raw)) {
      return {
        raw,
        category: 'Aktivní parametry (MoE)',
        meaning: `Pouze ${raw.slice(1)} aktivních parametrů na každý generovaný token v rámci MoE architektury.`
      };
    }
    if (/^\d+(\.\d+)?b$/i.test(raw)) {
      return {
        raw,
        category: 'Velikost modelu',
        meaning: `Celkový počet parametrů neuronové sítě (${raw} = miliard vah).`
      };
    }
    if (/^\d+e$/i.test(raw)) {
      return {
        raw,
        category: 'Počet expertů',
        meaning: `Mixture-of-Experts konfigurace s ${raw.slice(0, -1)} experty v každé MoE vrstvě.`
      };
    }
    if (lower === 'it' || lower === 'instruct') {
      return {
        raw,
        category: 'Ladění (SFT)',
        meaning: 'Instruct-Tuned: doladěno pro plnění instrukcí a dialog v chatovací šabloně.'
      };
    }
    if (lower === 'qat') {
      return {
        raw,
        category: 'Kvantizační trénink',
        meaning: 'Quantization-Aware Training: trénováno s ohledem na nižší bitovou šířku pro minimální ztrátu přesnosti.'
      };
    }
    if (lower === 'dwq') {
      return {
        raw,
        category: 'Kvantizace MLX',
        meaning: 'Distilled Weight Quantization: váhy destilovány z přesnějšího učitele pro lepší perplexitu ve 4-bitu.'
      };
    }
    if (lower === 'gguf') {
      return {
        raw,
        category: 'Kontejner llama.cpp',
        meaning: 'GGUF: jednotný binární souborový formát pro llama.cpp, Ollamu a LM Studio (CPU + GPU offload).'
      };
    }
    if (/^(q[2-8]|iq[1-4]|k|m|s|xs|0)$/i.test(lower) || /^(q[2-8]_k_[ms]|q8_0)$/i.test(lower)) {
      return {
        raw,
        category: 'GGUF Kvantizace',
        meaning: `Schéma llama.cpp kvantizace (${raw}): kombinuje přesnější vrstvy pozornosti se zkomprimovanými bloky.`
      };
    }
    if (lower === 'nvfp4') {
      return {
        raw,
        category: 'NVIDIA Blackwell Formát',
        meaning: 'NVFP4: nativní 4-bitový float (E2M1) s FP8 škálováním na bloku 16 vah pro Tensor Cores Blackwell.'
      };
    }
    if (lower === 'mxfp4') {
      return {
        raw,
        category: 'OCP Microscaling Formát',
        meaning: 'MXFP4: otevřený 4-bitový float (E2M1) s E8M0 škálou na bloku 32 vah pro AMD i NVIDIA GPU.'
      };
    }
    if (/^(3|4|5|6|8)bit$/i.test(lower)) {
      return {
        raw,
        category: 'Bitová přesnost',
        meaning: `${raw}: komprese každé váhy na ${raw.replace(/bit/i, '')} bity pro úsporu Apple Silicon Unified Memory.`
      };
    }
    if (lower === 'bf16' || lower === 'fp16' || lower === 'fp8') {
      return {
        raw,
        category: 'Numerický formát',
        meaning: `${raw.toUpperCase()}: standardní plovoucí přesnost bez agresivní 4-bitové komprese.`
      };
    }
    if (lower === 'r1' || lower === 'thinking' || lower === 'distill') {
      return {
        raw,
        category: 'Uvažování / Destilace',
        meaning:
          lower === 'distill'
            ? 'Znalosti a uvažování destilované z většího učitelského modelu.'
            : 'Model optimalizovaný pro krokové řetězení myšlenek (Chain-of-Thought).'
      };
    }
    if (lower === 'coder') {
      return {
        raw,
        category: 'Specializace',
        meaning: 'Varianta speciálně trénovaná na zdrojových kódech a softwarovém inženýrství.'
      };
    }
    if (lower === 'turbo' || lower === 'large') {
      return {
        raw,
        category: 'Profil modelu',
        meaning:
          lower === 'turbo'
            ? 'Zrychlená varianta se zredukovaným počtem dekodérových vrstev pro nízkou latenci.'
            : 'Největší varianta řady pro maximální přesnost přepisu.'
      };
    }
    if (
      lower === 'qwen' ||
      lower === 'qwen3' ||
      lower === 'qwen2' ||
      lower === 'llama' ||
      lower === 'gemma' ||
      lower === 'deepseek' ||
      lower === 'whisper'
    ) {
      return {
        raw,
        category: 'Rodina modelu',
        meaning: `Základní rodina otevřené architektury (${raw}).`
      };
    }

    return {
      raw,
      category: 'Verze / Identifikátor',
      meaning: `Označení edice, generace nebo revize (${raw}).`
    };
  });
}

export function detectMlxFamily(repoId: string): MlxFamily {
  const lower = repoId.toLowerCase();
  if (lower.includes('qwen')) return 'Qwen';
  if (lower.includes('llama')) return 'Llama';
  if (lower.includes('deepseek')) return 'DeepSeek';
  if (lower.includes('gemma')) return 'Gemma';
  if (lower.includes('whisper')) return 'Whisper';
  return 'Other';
}

export function parseHuggingFaceMlxModel(hfItem: {
  id: string;
  downloads?: number;
  likes?: number;
  lastModified?: string;
  tags?: string[];
}): MlxModelEntry {
  const fullId = hfItem.id;
  const shortName = fullId.includes('/') ? fullId.split('/').slice(1).join('/') : fullId;
  const family = detectMlxFamily(fullId);

  const totalMatch = shortName.match(/(?:^|[-_])(\d+(?:\.\d+)?)B(?:[-_]|$)/i);
  const activeMatch = shortName.match(/(?:^|[-_])A(\d+(?:\.\d+)?)B(?:[-_]|$)/i);
  const quantMatch = shortName.match(/(3bit|4bit|5bit|6bit|8bit|bf16|fp16|mxfp4|nvfp4)/i);

  const totalB = totalMatch ? parseFloat(totalMatch[1]) : family === 'Whisper' ? 0.8 : 8;
  const totalParams = totalMatch ? `${totalMatch[1]}B` : family === 'Whisper' ? '0.8B' : 'Neznámé';
  const isMoe = Boolean(activeMatch || /16e|moe|mixtral/i.test(shortName));
  const activeParams = activeMatch
    ? `${activeMatch[1]}B (A${activeMatch[1]}B)`
    : isMoe
      ? 'MoE podmnožina'
      : totalMatch
        ? `${totalMatch[1]}B (Dense)`
        : 'Dense';

  const quantRaw = quantMatch ? quantMatch[1].toLowerCase() : '4bit';
  const hasQat = /\bqat\b/i.test(shortName);
  const hasDwq = /\bdwq\b/i.test(shortName);

  const quantLabel = [
    quantRaw.replace('bit', '-bit'),
    hasQat ? 'QAT' : '',
    hasDwq ? 'DWQ' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const bitsMultiplier =
    quantRaw.includes('bf16') || quantRaw.includes('fp16')
      ? 2.1
      : quantRaw.includes('8bit')
        ? 1.15
        : quantRaw.includes('6bit')
          ? 0.9
          : 0.62;

  const estimatedRamGb = Math.max(2, Math.round(totalB * bitsMultiplier * 10) / 10);

  let recommendedChip = 'MacBook Air / Pro (16 GB)';
  if (estimatedRamGb > 140) recommendedChip = 'Mac Studio M2/M3 Ultra (192–512 GB)';
  else if (estimatedRamGb > 54) recommendedChip = 'M2/M3/M4 Max (96–128 GB)';
  else if (estimatedRamGb > 26) recommendedChip = 'M-Pro / Max (48–64 GB)';
  else if (estimatedRamGb > 13) recommendedChip = 'M-Pro / Max (24–32 GB)';

  const tags: string[] = [];
  if (activeMatch) tags.push(`A${activeMatch[1]}B`);
  if (isMoe) tags.push('MoE');
  if (/(?:^|[-_])(it|instruct)(?:[-_]|$)/i.test(shortName)) tags.push('it');
  if (hasQat) tags.push('QAT');
  if (hasDwq) tags.push('DWQ');
  if (quantMatch) tags.push(quantMatch[1]);
  if (/vlm|vl|gemma-3|llama-4/i.test(shortName)) tags.push('VLM');
  if (/r1|thinking/i.test(shortName)) tags.push('Thinking');

  const isSpeech = family === 'Whisper' || hfItem.tags?.includes('automatic-speech-recognition');
  const isReasoning = /r1|thinking|o1/i.test(shortName);
  const isVision =
    /vlm|\bvl\b|vision|gemma-3|llama-4/i.test(shortName) ||
    hfItem.tags?.includes('image-text-to-text');

  const modality: MlxModelEntry['modality'] = isSpeech
    ? 'Speech (STT)'
    : isReasoning
      ? 'Reasoning'
      : isVision
        ? 'Vision-Language'
        : 'Text';

  return {
    id: fullId,
    name: shortName,
    family,
    totalParams,
    activeParams,
    isMoe,
    quantization: quantLabel,
    variantTags: tags.length > 0 ? tags : ['MLX'],
    estimatedRamGb,
    recommendedChip,
    contextWindow: isSpeech ? '30s okna' : '128k',
    modality,
    downloads: hfItem.downloads ?? 0,
    likes: hfItem.likes ?? 0,
    lastModified: hfItem.lastModified ? hfItem.lastModified.slice(0, 10) : '2026-01-01',
    summary: `Konverze repozitáře ${shortName} z komunity mlx-community optimalizovaná pro lokální běh na Apple Silicon.`,
    source: 'live'
  };
}
