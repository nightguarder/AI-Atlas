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
  isOrg?: boolean;
}

export interface DecodedRepoSummary {
  normalizedId: string;
  org: string | null;
  modelName: string;
  formatLabel: string;
  runtimeLabel: string;
  paramsLabel: string;
  estimatedRamGb: number | null;
}

const KNOWN_ORGS: Record<string, string> = {
  'mlx-community': 'Komunitní repozitář konverzí optimalizovaných pro Apple Silicon (Apple MLX).',
  bartowski: 'Známý komunitní autor vysoce kvalitních GGUF (imatrix) a EXL2 kvantizací pro llama.cpp.',
  unsloth: 'Tým Unsloth: Dynamic 2.0 GGUF kvantizace (UD) a rychlé fine-tuning verze modelů.',
  'lmstudio-community': 'Kurátorované MLX a GGUF balíčky ověřené pro aplikaci LM Studio.',
  qwen: 'Oficiální účet týmu Alibaba Qwen (původní BF16/FP8/AWQ/GPTQ váhy).',
  google: 'Oficiální účet Google / Google DeepMind (Gemma, MedGemma, T5).',
  'meta-llama': 'Oficiální účet Meta AI pro modely řady Llama.',
  mistralai: 'Oficiální účet Mistral AI (Mistral, Mixtral, Codestral, Pixtral).',
  'deepseek-ai': 'Oficiální účet DeepSeek (DeepSeek-V3, DeepSeek-R1).',
  nvidia: 'Oficiální účet NVIDIA (NVFP4 kvantizace pro Blackwell, Nemotron).',
  microsoft: 'Oficiální účet Microsoft (řada Phi a výzkumné modely).',
  openai: 'Oficiální účet OpenAI (Whisper, open-weight modely GPT-OSS).',
  'hugging-quants': 'Komunitní kvantizace AWQ, GPTQ a BNB pro vLLM a Transformers.',
  redhatai: 'Red Hat AI (dříve Neural Magic) – FP8 a INT4/W4A16 kvantizace pro produkční vLLM.'
};

const FAMILY_DESCRIPTIONS: Record<string, string> = {
  qwen: 'Rodina otevřených modelů od Alibaba Cloud (silná v kódování, matematice i vícejazyčnosti).',
  qwen2: 'Druhá generace modelů Alibaba Qwen (vysoká kvalita v menších velikostech i vizi).',
  'qwen2.5': 'Generace Qwen 2.5 se specializovanými verzemi Coder a Math.',
  qwen3: 'Třetí generace Alibaba Qwen s podporou hybridního uvažování (/think) a MoE variant.',
  llama: 'Otevřená rodina modelů od Meta AI, která odstartovala lokální ekosystém LLM.',
  gemma: 'Lehké otevřené modely od Google DeepMind vycházející z výzkumu Gemini.',
  medgemma: 'Lékařská a biomedicínská varianta Google Gemma trénovaná na klinickém textu a snímcích.',
  deepseek: 'Čínská výzkumná laboratoř známá modely DeepSeek-V3 (MLA + MoE) a uvažujícím R1.',
  mistral: 'Rychlé evropské modely od Mistral AI (Sliding Window Attention, silné malé váhy).',
  mixtral: 'Sparse Mixture-of-Experts řada od Mistral AI.',
  whisper: 'Otevřený řečový model (STT) od OpenAI pro přesný vícejazyčný přepis audia.',
  phi: 'Kompaktní modely od Microsoftu trénované na vysoce kvalitních syntetických datech.',
  nemotron: 'Modely a post-tréninkové adaptace od NVIDIA optimalizované pro reasoning a tool use.',
  smollm: 'Ultra-kompaktní modely od Hugging Face určené přímo na mobily a edge zařízení.',
  glm: 'Rodina modelů od Zhipu AI se silným nástrojovým voláním a uvažováním.',
  olmo: 'Plně otevřené modely od Allen Institute for AI (včetně dat a trénovacího kódu).',
  granite: 'Podniková rodina modelů od IBM s transparentním původem dat.',
  'gpt-oss': 'Otevřené váhy od OpenAI (např. 20B / 120B MoE v MXFP4).'
};

export function normalizeHfRepoId(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(?:www\.)?huggingface\.co\//i, '')
    .replace(/\/(?:tree|blob)\/[^/]+.*$/i, '')
    .replace(/^\/+|\/+$/g, '');
}

function splitModelSegments(modelName: string): string[] {
  const withoutExt = modelName.replace(/\.(gguf|safetensors|bin)$/i, '');
  const roughParts = withoutExt.split(/[-\s/]+/).filter(Boolean);
  const result: string[] = [];

  for (const part of roughParts) {
    // Keep quantization compounds intact: Q4_K_M, IQ4_XS, Q8_0, UD_Q4_K_XL, FP8_Dynamic, W4A16
    if (/^(?:UD_)?(?:I?Q\d+(?:_[A-Z0-9]+)+|Q\d+_\d+|FP8_[A-Za-z0-9]+)$/i.test(part)) {
      result.push(part);
    } else if (part.includes('_')) {
      result.push(...part.split('_').filter(Boolean));
    } else {
      result.push(part);
    }
  }
  return result;
}

function decodeSingleToken(raw: string): DecodedTokenPart {
  const lower = raw.toLowerCase();

  if (/^a\d+(?:\.\d+)?b$/i.test(raw)) {
    return {
      raw,
      category: 'Aktivní parametry (MoE)',
      meaning: `Pouze ${raw.slice(1)} aktivních parametrů na jeden token v rámci MoE architektury (rychlá inference).`
    };
  }
  if (/^e\d+(?:\.\d+)?b$/i.test(raw)) {
    return {
      raw,
      category: 'Efektivní parametry (PLE)',
      meaning: `Efektivně ${raw.slice(1)} aktivních parametrů v paměti díky Per-Layer Embeddings (např. Gemma 3n / MatFormer).`
    };
  }
  if (/^\d+(?:\.\d+)?b$/i.test(raw)) {
    return {
      raw,
      category: 'Velikost modelu',
      meaning: `Celkový počet parametrů neuronové sítě (${raw} = miliard vah).`
    };
  }
  if (/^\d+(?:\.\d+)?m$/i.test(raw)) {
    return {
      raw,
      category: 'Velikost modelu',
      meaning: `Kompaktní model s ${raw.slice(0, -1)} miliony parametrů (vhodný i pro CPU/mobil).`
    };
  }
  if (/^\d+e$/i.test(raw)) {
    return {
      raw,
      category: 'Počet expertů (MoE)',
      meaning: `Mixture-of-Experts konfigurace s ${raw.slice(0, -1)} experty v každé MoE vrstvě.`
    };
  }
  if (lower === 'it' || lower === 'instruct' || lower === 'chat') {
    return {
      raw,
      category: 'Ladění (SFT / RL)',
      meaning: 'Instruct / Chat varianta doladěná pro plnění pokynů a rozhovor v chatovací šabloně.'
    };
  }
  if (lower === 'base' || lower === 'pt') {
    return {
      raw,
      category: 'Základní model',
      meaning: 'Pre-trained (Base) verze před instrukčním laděním – jen doplňuje text, vhodná k dalšímu fine-tuningu.'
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
      meaning: 'Distilled Weight Quantization: váhy destilovány z přesnějšího učitele pro lepší přesnost ve 4-bitu.'
    };
  }
  if (lower === 'mlx') {
    return {
      raw,
      category: 'Formát Apple MLX',
      meaning: 'Optimalizováno pro framework Apple MLX na procesorech Apple Silicon (M1–M5) se sjednocenou pamětí.'
    };
  }
  if (lower === 'gguf') {
    return {
      raw,
      category: 'Kontejner llama.cpp',
      meaning: 'GGUF: jednotný binární souborový formát pro llama.cpp, Ollamu a LM Studio (CPU + GPU offload).'
    };
  }
  if (lower === 'ud') {
    return {
      raw,
      category: 'Unsloth Dynamic Quant',
      meaning: 'Unsloth Dynamic 2.0: citlivé vrstvy (attention, router) zůstávají v 6–8 bitech, ostatní jdou níže pro zachování inteligence.'
    };
  }
  if (/^(?:i?q\d+(?:_[a-z0-9]+)*|q\d+_\d+|iq[1-4](?:_[a-z]+)?)$/i.test(lower)) {
    const isIquant = lower.startsWith('iq');
    return {
      raw,
      category: 'GGUF Kvantizace',
      meaning: isIquant
        ? `Importance-Matrix kvantizace (${raw}): llama.cpp drží klíčové váhy podle kalibračních dat v nejvyšší přesnosti.`
        : `Schéma blokové kvantizace llama.cpp (${raw}): K = k-quant, S/M/L = velikost (Small/Medium/Large), XL = extra vysoká přesnost.`
    };
  }
  if (lower === 'awq') {
    return {
      raw,
      category: 'GPU Kvantizace (AWQ)',
      meaning: 'Activation-aware Weight Quantization: chrání ~1 % nejvýznamnějších kanálů před 4-bitovým zaokrouhlením (vLLM, AutoAWQ).'
    };
  }
  if (lower === 'gptq') {
    return {
      raw,
      category: 'GPU Kvantizace (GPTQ)',
      meaning: 'Kvantizace pomocí druhé derivace (Hessianu) pro rychlou 4-bitovou GPU inferenci (vLLM, ExLlama, Transformers).'
    };
  }
  if (lower === 'exl2' || lower === 'exl3') {
    return {
      raw,
      category: 'Formát ExLlama',
      meaning: `${raw.toUpperCase()}: flexibilní kvantizace se smíšeným počtem bitů na váhu (bpw) optimalizovaná pro NVIDIA GPU.`
    };
  }
  if (/^(?:w\d+a\d+|int4|int8)$/i.test(lower)) {
    return {
      raw,
      category: 'Celočíselná přesnost',
      meaning: `${raw.toUpperCase()}: bitová šířka vah (W) a aktivací (A) pro akcelerovanou GPU inferenci (vLLM / TensorRT-LLM).`
    };
  }
  if (lower === 'nvfp4') {
    return {
      raw,
      category: 'NVIDIA Blackwell Formát',
      meaning: 'NVFP4: nativní 4-bitový float (E2M1) s FP8 škálováním na bloku 16 vah pro Tensor Cores NVIDIA Blackwell.'
    };
  }
  if (lower === 'mxfp4') {
    return {
      raw,
      category: 'OCP Microscaling Formát',
      meaning: 'MXFP4: otevřený 4-bitový float (E2M1) s E8M0 škálou na bloku 32 vah pro AMD i NVIDIA GPU.'
    };
  }
  if (/^(?:[2-8])bit$/i.test(lower)) {
    return {
      raw,
      category: 'Bitová přesnost',
      meaning: `${raw}: komprese každé váhy na ${raw.replace(/bit/i, '')} bity pro úsporu paměti při zachování rychlosti.`
    };
  }
  if (lower === 'bf16' || lower === 'fp16' || lower === 'fp8' || lower === 'fp8_dynamic' || lower === 'dynamic') {
    return {
      raw,
      category: 'Numerický formát',
      meaning: `${raw.toUpperCase()}: plovoucí přesnost (BF16/FP16 bez komprese, FP8 = 8-bit float pro H100/H200/Ada nebo dynamická kalibrace).`
    };
  }
  if (lower === 'r1' || lower === 'thinking' || lower === 'reasoning' || lower === 'distill') {
    return {
      raw,
      category: 'Uvažování / Destilace',
      meaning:
        lower === 'distill'
          ? 'Znalosti a uvažování destilované z většího učitelského modelu.'
          : 'Model optimalizovaný pro krokové řetězení myšlenek (<think>) před finální odpovědí.'
    };
  }
  if (lower === 'coder' || lower === 'math' || lower === 'vl' || lower === 'vlm' || lower === 'omni' || lower === 'ocr') {
    const specialtyMap: Record<string, string> = {
      coder: 'Varianta speciálně trénovaná na zdrojových kódech a softwarovém inženýrství.',
      math: 'Varianta zaměřená na matematické důkazy a symbolické výpočty.',
      vl: 'Vision-Language: multimodální model schopný číst obrázky i video vedle textu.',
      vlm: 'Vision-Language Model: zpracovává současně obrazový vstup i textové instrukce.',
      omni: 'Omni-modální varianta sjednocující text, obraz a zvuk v jednom modelu.',
      ocr: 'Specializováno na čtení dokumentů, tabulek a optické rozpoznávání textu.'
    };
    return {
      raw,
      category: 'Specializace / Modalita',
      meaning: specialtyMap[lower]
    };
  }
  if (lower === 'abliterated' || lower === 'uncensored') {
    return {
      raw,
      category: 'Úprava chování',
      meaning: 'Varianta s potlačeným směrem odmítání v aktivačním prostoru (výzkumné / nefiltrované účely).'
    };
  }
  if (lower === 'turbo' || lower === 'large' || lower === 'small' || lower === 'mini' || lower === 'nano' || lower === 'flash' || lower === 'pro') {
    return {
      raw,
      category: 'Velikostní / Rychlostní profil',
      meaning: `Označení třídy modelu (${raw}) podle poměru rychlosti, latence a kapacity.`
    };
  }
  if (/^(?:24|25|26)(?:0[1-9]|1[0-2])$/.test(raw) || /^(?:0[1-9]|1[0-2])[0-3]\d$/.test(raw)) {
    return {
      raw,
      category: 'Datum vydání / Snapshot',
      meaning: `Časová značka vydání nebo checkpointu modelu (${raw}, např. RRMM nebo MMDD).`
    };
  }
  if (FAMILY_DESCRIPTIONS[lower]) {
    return {
      raw,
      category: 'Rodina modelu',
      meaning: FAMILY_DESCRIPTIONS[lower]
    };
  }
  if (/^(?:v?\d+(?:\.\d+)*n?)$/i.test(raw)) {
    return {
      raw,
      category: 'Generace / Verze řady',
      meaning: `Číslo verze nebo generace v rámci dané rodiny modelů (${raw}).`
    };
  }

  return {
    raw,
    category: 'Identifikátor / Varianta',
    meaning: `Specifické označení architektury, podtypu nebo revize (${raw}).`
  };
}

export function decodeRepoNameTokens(repoId: string): DecodedTokenPart[] {
  const normalized = normalizeHfRepoId(repoId);
  if (!normalized) return [];

  const hasOrg = normalized.includes('/');
  const org = hasOrg ? normalized.split('/')[0] : null;
  const cleanName = hasOrg ? normalized.split('/').slice(1).join('/') : normalized;
  const tokens: DecodedTokenPart[] = [];

  if (org) {
    const orgDesc =
      KNOWN_ORGS[org.toLowerCase()] ??
      `Autor nebo organizace na Hugging Face Hubu (${org}) – může jít o původního tvůrce vah nebo komunitního kvantizátora.`;
    tokens.push({
      raw: org,
      category: 'Organizace / Autor na HF',
      meaning: orgDesc,
      isOrg: true
    });
  }

  for (const raw of splitModelSegments(cleanName)) {
    tokens.push(decodeSingleToken(raw));
  }

  return tokens;
}

export function summarizeDecodedRepo(repoId: string): DecodedRepoSummary {
  const normalized = normalizeHfRepoId(repoId);
  const hasOrg = normalized.includes('/');
  const org = hasOrg ? normalized.split('/')[0] : null;
  const modelName = hasOrg ? normalized.split('/').slice(1).join('/') : normalized;
  const lower = modelName.toLowerCase();

  let formatLabel = 'Safetensors (BF16 / FP16)';
  let runtimeLabel = 'Transformers / vLLM / SGLang';
  let bitsMultiplier = 2.05;

  if (lower.includes('gguf') || /(?:^|[-_.])(?:i?q[1-8](?:_[a-z0-9]+)*|q[2-8]_\d+)(?:[-_.]|$)/i.test(modelName)) {
    formatLabel = 'GGUF (llama.cpp)';
    runtimeLabel = 'llama.cpp · Ollama · LM Studio';
    if (/q8_0/i.test(modelName)) bitsMultiplier = 1.1;
    else if (/q6_k/i.test(modelName)) bitsMultiplier = 0.85;
    else if (/q5/i.test(modelName)) bitsMultiplier = 0.72;
    else if (/q3|iq3/i.test(modelName)) bitsMultiplier = 0.48;
    else if (/q2|iq2/i.test(modelName)) bitsMultiplier = 0.36;
    else bitsMultiplier = 0.6;
  } else if (lower.includes('nvfp4')) {
    formatLabel = 'NVFP4 (NVIDIA Blackwell)';
    runtimeLabel = 'TensorRT-LLM · vLLM (Blackwell GPU)';
    bitsMultiplier = 0.58;
  } else if (lower.includes('mxfp4')) {
    formatLabel = 'MXFP4 (Open Microscaling)';
    runtimeLabel = 'vLLM · ROCm · llama.cpp';
    bitsMultiplier = 0.56;
  } else if (lower.includes('awq')) {
    formatLabel = 'AWQ (4-bit GPU)';
    runtimeLabel = 'vLLM · SGLang · AutoAWQ';
    bitsMultiplier = 0.6;
  } else if (lower.includes('gptq')) {
    formatLabel = 'GPTQ (4-bit GPU)';
    runtimeLabel = 'vLLM · Transformers · ExLlama';
    bitsMultiplier = 0.6;
  } else if (lower.includes('exl2') || lower.includes('exl3')) {
    formatLabel = 'EXL2 / EXL3';
    runtimeLabel = 'ExLlamaV2 · TabbyAPI (NVIDIA GPU)';
    bitsMultiplier = 0.6;
  } else if (/\bfp8\b|fp8_/i.test(modelName)) {
    formatLabel = 'FP8 (8-bit Float)';
    runtimeLabel = 'vLLM · SGLang (H100 / Ada GPU)';
    bitsMultiplier = 1.08;
  } else if (
    org?.toLowerCase() === 'mlx-community' ||
    /\bmlx\b/i.test(modelName) ||
    /(?:^|[-_.])[2-8]bit(?:[-_.]|$)/i.test(modelName)
  ) {
    formatLabel = 'Apple MLX (safetensors)';
    runtimeLabel = 'mlx-lm · mlx-vlm · LM Studio (Mac)';
    const bitMatch = modelName.match(/(?:^|[-_.])([2-8])bit(?:[-_.]|$)/i);
    const bits = bitMatch ? Number(bitMatch[1]) : 4;
    if (bits <= 3) bitsMultiplier = 0.46;
    else if (bits === 4) bitsMultiplier = 0.62;
    else if (bits <= 6) bitsMultiplier = 0.88;
    else bitsMultiplier = 1.15;
  }

  const totalMatch = modelName.match(/(?:^|[-_.])(\d+(?:\.\d+)?)B(?:[-_.]|$)/i);
  const activeMatch = modelName.match(/(?:^|[-_.])[AE](\d+(?:\.\d+)?)B(?:[-_.]|$)/i);

  const totalB = totalMatch ? parseFloat(totalMatch[1]) : null;
  const paramsLabel = totalMatch
    ? activeMatch
      ? `${totalMatch[1]}B celkem · ${activeMatch[1]}B aktivních`
      : `${totalMatch[1]}B (Dense)`
    : activeMatch
      ? `${activeMatch[1]}B aktivních`
      : 'Velikost neuvedena v názvu';

  const estimatedRamGb = totalB !== null ? Math.max(1.5, Math.round(totalB * bitsMultiplier * 10) / 10) : null;

  return {
    normalizedId: normalized,
    org,
    modelName,
    formatLabel,
    runtimeLabel,
    paramsLabel,
    estimatedRamGb
  };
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
