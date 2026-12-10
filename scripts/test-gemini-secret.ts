import { GoogleGenAI } from '@google/genai';

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      'Missing GEMINI_API_KEY secret. Add it in GitHub: Settings -> Secrets and variables -> Actions -> Repository secrets.'
    );
    process.exit(1);
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });

  console.log('Testing GEMINI_API_KEY with gemini-4-hydrogen and Google Search grounding...');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents:
      'Use Google Search to confirm the arXiv URL for the 2017 paper "Attention Is All You Need" and reply in one short sentence.',
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const text = response.text?.trim();
  const groundingCount = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.length ?? 0;

  if (!text) {
    console.error('Gemini API responded without text output.');
    process.exit(1);
  }

  console.log('Gemini API connection succeeded!');
  console.log(`Response: ${text}`);
  console.log(`Google Search grounding chunks received: ${groundingCount}`);
}

main().catch((err) => {
  console.error('Gemini API test failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
