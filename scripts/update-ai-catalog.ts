import fs from 'node:fs/promises';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import type { GitMilestone, MlxModelEntry } from '../src/types/ai';
import { parseHuggingFaceMlxModel } from '../src/utils/mlxParser';

interface HfApiModel {
  id: string;
  downloads?: number;
  likes?: number;
  lastModified?: string;
  tags?: string[];
}

const ROOT_DIR = process.cwd();
const MLX_CATALOG_PATH = path.join(ROOT_DIR, 'src/data/mlxCatalog.json');
const TIMELINE_PATH = path.join(ROOT_DIR, 'src/data/timelineEvents.json');

const TRACKED_FAMILIES = new Set(['Qwen', 'Llama', 'DeepSeek', 'Gemma', 'Whisper']);

async function updateMlxCatalog(): Promise<number> {
  const rawExisting = await fs.readFile(MLX_CATALOG_PATH, 'utf8');
  const existing = JSON.parse(rawExisting) as MlxModelEntry[];
  const byId = new Map(existing.map((entry) => [entry.id.toLowerCase(), entry]));

  const response = await fetch(
    'https://huggingface.co/api/models?author=mlx-community&sort=downloads&direction=-1&limit=60',
    { headers: { Accept: 'application/json' } }
  );

  if (!response.ok) {
    throw new Error(`Hugging Face API returned ${response.status}`);
  }

  const hfModels = (await response.json()) as HfApiModel[];
  let addedCount = 0;

  for (const hfModel of hfModels) {
    if (!hfModel.id) continue;
    const key = hfModel.id.toLowerCase();
    const prev = byId.get(key);

    if (prev) {
      byId.set(key, {
        ...prev,
        downloads: hfModel.downloads ?? prev.downloads,
        likes: hfModel.likes ?? prev.likes,
        lastModified: hfModel.lastModified
          ? hfModel.lastModified.slice(0, 10)
          : prev.lastModified
      });
    } else {
      const parsed = parseHuggingFaceMlxModel(hfModel);
      if (TRACKED_FAMILIES.has(parsed.family) && (hfModel.downloads ?? 0) >= 5000) {
        byId.set(key, { ...parsed, source: 'curated' });
        addedCount += 1;
      }
    }
  }

  const sorted = Array.from(byId.values()).sort((a, b) => b.downloads - a.downloads);
  await fs.writeFile(MLX_CATALOG_PATH, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
  console.log(`MLX catalog synced: ${sorted.length} entries (${addedCount} new).`);
  return addedCount;
}

async function researchNewTimelineMilestones(): Promise<number> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('GEMINI_API_KEY not set; skipping AI milestone web research step.');
    return 0;
  }

  const rawTimeline = await fs.readFile(TIMELINE_PATH, 'utf8');
  const timeline = JSON.parse(rawTimeline) as GitMilestone[];
  const existingIds = new Set(timeline.map((t) => t.id));
  const latestTitles = timeline.slice(-6).map((t) => `${t.year}: ${t.title}`).join('; ');
  const currentYear = new Date().getUTCFullYear();

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });

  const prompt = [
    `Jsi technický kurátor historie umělé inteligence. Aktuální rok je ${currentYear}.`,
    `Poslední zaznamenané milníky v našem Git-tree grafu jsou: ${latestTitles}.`,
    `Pomocí Google Search zjisti, zda se od posledních milníků objevil skutečně přelomový, široce ověřený průlom v AI (model, architektura nebo open-weights milník) se skutečným odkazem na původní článek nebo technickou zprávu.`,
    `Pokud žádný zásadní nový milník nechybí, vrať přesně prázdné JSON pole: []`,
    `Pokud existuje maximálně 1–2 skutečně zásadní nové milníky, vrať JSON pole objektů se strukturou:`,
    `[{ "id": "snake_case_id", "hash": "7hexchars", "year": "${currentYear}", "era": "2020s", "title": "...", "lane": 0, "branch": "core", "eventType": "commit", "parents": ["agentic_2026"], "category": "...", "authors": "...", "description": "...", "principles": "...", "math": "...", "example": { "title": "...", "summary": "...", "detail": "...", "mathContext": "..." }, "sources": [{ "title": "Exact paper or technical report title", "authors": "Authors / Lab", "year": "${currentYear}", "kind": "paper", "url": "https://arxiv.org/abs/..." }], "relatedNodeIds": ["llm"] }]`,
    `Pravidla pro sources: 1 původní článek + 1–2 ověřené podpůrné reference (pouze reálné URL z výsledků Google Search, nikdy nevymýšlej URL). kind je 'paper' | 'study' | 'docs'.`,
    `Platné dvojice lane/branch jsou pouze: (0,"core"), (1,"nlp"), (2,"encoder"), (3,"encdec"), (4,"speech"), (5,"vision"). Odpověz čistým JSON polem bez markdown komentářů.`
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const groundingUrls = new Set(
    (response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [])
      .map((chunk) => chunk.web?.uri)
      .filter((uri): uri is string => typeof uri === 'string' && uri.startsWith('https://'))
  );

  const text = (response.text ?? '').trim();
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    console.log('No structured milestones returned from Gemini research.');
    return 0;
  }

  let candidates: unknown;
  try {
    candidates = JSON.parse(jsonMatch[0]);
  } catch {
    console.warn('Could not parse candidate milestone JSON; skipping.');
    return 0;
  }

  if (!Array.isArray(candidates) || candidates.length === 0) {
    console.log('No new AI milestones to append.');
    return 0;
  }

  let added = 0;
  for (const item of candidates) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<GitMilestone>;
    if (
      typeof candidate.id === 'string' &&
      !existingIds.has(candidate.id) &&
      typeof candidate.title === 'string' &&
      typeof candidate.year === 'string' &&
      typeof candidate.description === 'string' &&
      (candidate.branch === 'core' ||
        candidate.branch === 'nlp' ||
        candidate.branch === 'encoder' ||
        candidate.branch === 'encdec' ||
        candidate.branch === 'speech' ||
        candidate.branch === 'vision')
    ) {
      const validParents = (candidate.parents ?? []).filter((pid) => existingIds.has(pid));
      const validSources = Array.isArray(candidate.sources)
        ? candidate.sources.filter((src) => {
            if (!src || typeof src.url !== 'string' || !src.url.startsWith('https://')) {
              return false;
            }
            if (groundingUrls.size > 0) {
              return (
                groundingUrls.has(src.url) ||
                src.url.startsWith('https://arxiv.org/abs/') ||
                src.url.startsWith('https://doi.org/')
              );
            }
            return true;
          })
        : [];
      const laneByBranch = {
        core: 0,
        nlp: 1,
        encoder: 2,
        encdec: 3,
        speech: 4,
        vision: 5
      } as const;
      timeline.push({
        id: candidate.id,
        hash: (candidate.hash ?? Math.random().toString(16).slice(2, 9)).slice(0, 7),
        year: candidate.year,
        era: '2020s',
        title: candidate.title,
        lane: laneByBranch[candidate.branch],
        branch: candidate.branch,
        eventType: candidate.eventType === 'merge' ? 'merge' : 'commit',
        parents: validParents.length > 0 ? validParents : ['agentic_2026'],
        category: candidate.category ?? 'Aktuální vývoj',
        authors: candidate.authors ?? 'AI komunita',
        description: candidate.description,
        principles: candidate.principles ?? candidate.description,
        math: candidate.math ?? 'Moderní hluboké učení a Transformer architektura.',
        example: candidate.example,
        sources: validSources.length > 0 ? validSources : undefined,
        relatedNodeIds:
          Array.isArray(candidate.relatedNodeIds) && candidate.relatedNodeIds.length > 0
            ? candidate.relatedNodeIds
            : ['ai']
      });
      existingIds.add(candidate.id);
      added += 1;
    }
  }

  if (added > 0) {
    await fs.writeFile(TIMELINE_PATH, `${JSON.stringify(timeline, null, 2)}\n`, 'utf8');
  }
  console.log(`Timeline research completed: ${added} new milestone(s) appended.`);
  return added;
}

async function main() {
  await updateMlxCatalog();
  await researchNewTimelineMilestones();
}

main().catch((err) => {
  console.error('Update agent failed:', err);
  process.exit(1);
});
