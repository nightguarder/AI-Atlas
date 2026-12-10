# Atlas AI — 1. Pojmy · 2. Vývoj · 3. Modely

> A simple, interactive, git-like map of recent breakthroughs and the history of Artificial Intelligence (AI), made simple.

Interaktivní studijní průvodce strukturou umělé inteligence, její historií od roku 1970 po současnost (2026) v podobě vertikálního Git-tree grafu a samostatnou sekcí otevřených modelů na Hugging Face (`mlx` / `mlx-community`).

## Struktura studijní cesty

1. **`1. Pojmy` (Struktura AI & široký čtecí panel)**: Hierarchický strom oboru od kořene „Umělá inteligence“ přes Symbolickou AI, Strojové učení (včetně interaktivního grafu přetrénování / Overfitting), Hluboké učení, Transformer & MoE až po Otevřené váhy a Agenty.
2. **`2. Vývoj` (Git-Tree Časová osa 1970–2026)**: Vertikální commit-log graf s paralelními větvemi (`main / Core AI`, `nlp/decoder`, `nlp/encoder`, `nlp/enc-dec`, `feat/speech`, `feat/vision`), přepínačem kořenů `1950–1969` a vloženou referenční mapou DeepLearning.AI.
3. **`3. Modely` (Hugging Face & Apple MLX)**: Živé API + záložní katalog `mlx-community`, dekodér zkratek (`A3B`/`A4B`, `it`, `QAT`, `DWQ`, `GGUF`, `NVFP4`, `MXFP4`), srovnání formátů a porovnání parametrů vedle sebe.

## Lokální spuštění

```bash
npm install
npm run dev
```

## Testování na samostatné větvi & nasazení na GitHub Pages

Pokud chcete nové rozhraní nejprve otestovat na samostatné větvi před sloučením do `main`:

```bash
git checkout -b feat/interactive-layout
git add .
git commit -m "feat: two-column numbered learning layout"
git push -u origin feat/interactive-layout
```

Projekt obsahuje tři připravené GitHub Actions workflow soubory ve složce `.github/workflows/`:

1. **`preview-branch.yml`**: Při pushnutí do testovací větve `feat/interactive-layout` nebo v Pull Requestu ověří TypeScript (`npm run lint`), sestaví statický balíček (`npm run build`) a uloží náhledový artefakt bez přepsání ostré stránky na `main`.
2. **`deploy-pages.yml`**: Při sloučení do větve `main` automaticky sestaví a nasadí finální aplikaci na **GitHub Pages** (v nastavení repozitáře zvolte **Settings → Pages → Source: GitHub Actions**).
3. **`update-catalog.yml`**: Každé pondělí (nebo ručně přes **Actions → Run workflow**) synchronizuje populární `mlx-community` modely z Hugging Face Hub API do `src/data/mlxCatalog.json` a otevře Pull Request proti větvi `main` (s volitelným secretem `GEMINI_API_KEY` doplní i nové AI milníky).
