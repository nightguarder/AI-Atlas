import React, { useState } from 'react';

interface ConceptDiagramProps {
  nodeId: string;
}

const DiagramFrame: React.FC<{
  title: string;
  subtitle?: string;
  attribution: string;
  headerControls?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, attribution, headerControls, children }) => (
  <div className="pt-5 border-t border-slate-800/80 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <h3 className="text-xs font-semibold text-slate-400">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {headerControls}
    </div>

    <div className="bg-[#0B0F17] border border-slate-800 rounded-lg p-4 space-y-3">
      {children}
      <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/70 leading-relaxed">
        {attribution}
      </p>
    </div>
  </div>
);

/* 1. dl / backprop / resnet: Backpropagation & ResNet Skip Connection */
const DeepLearningDiagram: React.FC<{ initialMode?: 'mlp' | 'resnet' }> = ({
  initialMode = 'resnet'
}) => {
  const [mode, setMode] = useState<'mlp' | 'resnet'>(initialMode);

  return (
    <DiagramFrame
      title="Schéma učení: Zpětné šíření chyby (1986) a ResNet zkratka (2015)"
      attribution="Zdroj schématu: Rumelhart, Hinton & Williams (Nature, 1986) a He et al. — Deep Residual Learning (ResNet, 2015)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setMode('mlp')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              mode === 'mlp'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Klasický MLP
          </button>
          <button
            type="button"
            onClick={() => setMode('resnet')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              mode === 'resnet'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            ResNet blok F(x) + x
          </button>
        </div>
      }
    >
      {mode === 'mlp' ? (
        <svg
          viewBox="0 0 560 190"
          className="w-full h-auto"
          role="img"
          aria-label="Schéma dopředného průchodu a zpětného šíření chyby v hluboké neuronové síti"
        >
          <defs>
            <marker id="dl-arrow-fwd" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
            </marker>
            <marker id="dl-arrow-bwd" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#FB7185" />
            </marker>
          </defs>

          {/* Forward & Backprop labels */}
          <text x="280" y="18" textAnchor="middle" fill="#38BDF8" fontSize="11" fontFamily="JetBrains Mono">
            Dopředný průchod: ŷ = f(W₂ · σ(W₁x + b₁) + b₂) →
          </text>

          {/* Connections */}
          {[48, 95, 142].map((y1) =>
            [40, 77, 113, 150].map((y2) => (
              <line key={`l1-${y1}-${y2}`} x1="95" y1={y1} x2="215" y2={y2} stroke="#334155" strokeWidth="1.1" />
            ))
          )}
          {[40, 77, 113, 150].map((y1) =>
            [68, 122].map((y2) => (
              <line key={`l2-${y1}-${y2}`} x1="235" y1={y1} x2="355" y2={y2} stroke="#334155" strokeWidth="1.1" />
            ))
          )}
          {[68, 122].map((y1) => (
            <line key={`l3-${y1}`} x1="375" y1={y1} x2="470" y2="95" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dl-arrow-fwd)" />
          ))}

          {/* Neurons */}
          {[48, 95, 142].map((cy, idx) => (
            <g key={`in-${idx}`}>
              <circle cx="85" cy={cy} r="10" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="58" y={cy + 4} textAnchor="end" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
                x{idx + 1}
              </text>
            </g>
          ))}
          {[40, 77, 113, 150].map((cy, idx) => (
            <circle key={`h1-${idx}`} cx="225" cy={cy} r="10" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
          ))}
          {[68, 122].map((cy, idx) => (
            <circle key={`h2-${idx}`} cx="365" cy={cy} r="10" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
          ))}
          <circle cx="484" cy="95" r="12" fill="#0F172A" stroke="#34D399" strokeWidth="1.8" />
          <text x="484" y="99" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
            ŷ
          </text>
          <text x="515" y="99" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            L(ŷ, y)
          </text>

          {/* Backpropagation arrow */}
          <path
            d="M 465 170 L 105 170"
            fill="none"
            stroke="#FB7185"
            strokeWidth="1.8"
            strokeDasharray="5 3"
            markerEnd="url(#dl-arrow-bwd)"
          />
          <text x="285" y="185" textAnchor="middle" fill="#FB7185" fontSize="10.5" fontFamily="JetBrains Mono">
            ← Zpětný gradient ∂L/∂W (v hluboké síti bez zkratek slábne)
          </text>
        </svg>
      ) : (
        <svg
          viewBox="0 0 560 190"
          className="w-full h-auto"
          role="img"
          aria-label="Schéma reziduálního bloku ResNet se zkratkou identity F(x) + x"
        >
          <defs>
            <marker id="res-arrow-sky" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
            </marker>
            <marker id="res-arrow-em" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
            </marker>
          </defs>

          {/* Input x */}
          <text x="36" y="114" fill="#E2E8F0" fontSize="12" fontFamily="JetBrains Mono">
            x
          </text>
          <line x1="52" y1="110" x2="128" y2="110" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#res-arrow-sky)" />

          {/* Split node */}
          <circle cx="96" cy="110" r="4" fill="#34D399" />

          {/* Main Weight Path */}
          <rect x="136" y="88" width="110" height="44" rx="6" fill="#111827" stroke="#475569" strokeWidth="1.5" />
          <text x="191" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
            Vrstva W₁
          </text>
          <text x="191" y="123" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            + ReLU
          </text>

          <line x1="246" y1="110" x2="278" y2="110" stroke="#38BDF8" strokeWidth="1.8" markerEnd="url(#res-arrow-sky)" />

          <rect x="284" y="88" width="110" height="44" rx="6" fill="#111827" stroke="#475569" strokeWidth="1.5" />
          <text x="339" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
            Vrstva W₂
          </text>
          <text x="339" y="123" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            F(x)
          </text>

          <line x1="394" y1="110" x2="424" y2="110" stroke="#38BDF8" strokeWidth="1.8" markerEnd="url(#res-arrow-sky)" />

          {/* Identity Skip Connection */}
          <path
            d="M 96 106 L 96 36 L 444 36 L 444 86"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.2"
            markerEnd="url(#res-arrow-em)"
          />
          <text x="270" y="25" textAnchor="middle" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono">
            Identity Skip Connection (x) — přímá dálnice pro gradient
          </text>

          {/* Sum node */}
          <circle cx="444" cy="110" r="16" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
          <text x="444" y="115" textAnchor="middle" fill="#34D399" fontSize="16" fontFamily="JetBrains Mono">
            +
          </text>

          <line x1="460" y1="110" x2="496" y2="110" stroke="#34D399" strokeWidth="2" markerEnd="url(#res-arrow-em)" />
          <text x="504" y="106" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
            F(x) + x
          </text>
          <text x="504" y="121" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            → ReLU
          </text>

          <text x="280" y="166" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            Reziduální zkratka umožnila trénovat sítě o 152+ vrstvách bez mizení gradientu.
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* 2. cnn: 3x3 Convolution Kernel & ViT Patches */
const INPUT_GRID_5X5 = [
  [10, 10, 80, 90, 90],
  [10, 15, 85, 95, 90],
  [12, 10, 80, 90, 88],
  [10, 12, 82, 92, 90],
  [10, 10, 78, 88, 90]
];

const SOBEL_X_KERNEL = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1]
];

const CnnDiagram: React.FC = () => {
  const [view, setView] = useState<'conv' | 'vit'>('conv');
  const [pos, setPos] = useState<{ r: number; c: number }>({ r: 1, c: 1 });

  const computePatch = (r0: number, c0: number) => {
    let sum = 0;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        sum += INPUT_GRID_5X5[r0 + dr][c0 + dc] * SOBEL_X_KERNEL[dr][dc];
      }
    }
    return sum;
  };

  const currentSum = computePatch(pos.r, pos.c);

  return (
    <DiagramFrame
      title="Jak síť vidí obraz: Konvoluční filtr 3×3 (AlexNet) vs. Patchování (ViT)"
      attribution="Zdroj schématu: Krizhevsky et al. (AlexNet, 2012) a Dosovitskiy et al. — An Image is Worth 16x16 Words (ViT, 2020)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setView('conv')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              view === 'conv'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Konvoluce 3×3
          </button>
          <button
            type="button"
            onClick={() => setView('vit')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              view === 'vit'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Vision Transformer
          </button>
        </div>
      }
    >
      {view === 'conv' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>Klikněte na buňku výstupní mapy pro posun posuvného okna 3×3:</span>
            <span className="font-mono tabular-nums text-emerald-300">
              Výstup[{pos.r}, {pos.c}] = {currentSum} (silná svislá hrana)
            </span>
          </div>

          <svg
            viewBox="0 0 560 185"
            className="w-full h-auto"
            role="img"
            aria-label="Interaktivní ukázka posuvného konvolučního jádra 3 krát 3 nad maticí pixelů 5 krát 5"
          >
            <text x="95" y="16" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
              Vstupní pixely (5×5)
            </text>
            {INPUT_GRID_5X5.map((row, r) =>
              row.map((val, c) => {
                const inWindow = r >= pos.r && r < pos.r + 3 && c >= pos.c && c < pos.c + 3;
                return (
                  <g key={`in-${r}-${c}`}>
                    <rect
                      x={25 + c * 28}
                      y={26 + r * 28}
                      width="26"
                      height="26"
                      rx="3"
                      fill={val > 50 ? '#1E3A5F' : '#111827'}
                      stroke={inWindow ? '#38BDF8' : '#334155'}
                      strokeWidth={inWindow ? 1.8 : 1}
                    />
                    <text
                      x={38 + c * 28}
                      y={43 + r * 28}
                      textAnchor="middle"
                      fill={inWindow ? '#E0F2FE' : '#94A3B8'}
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })
            )}

            <text x="192" y="100" textAnchor="middle" fill="#64748B" fontSize="16" fontFamily="JetBrains Mono">
              ∗
            </text>

            {/* 3x3 Kernel */}
            <text x="266" y="34" textAnchor="middle" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
              Detektor hran (3×3)
            </text>
            {SOBEL_X_KERNEL.map((row, r) =>
              row.map((k, c) => (
                <g key={`k-${r}-${c}`}>
                  <rect
                    x={224 + c * 28}
                    y={48 + r * 28}
                    width="26"
                    height="26"
                    rx="3"
                    fill="#1E1B18"
                    stroke="#FBBF24"
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  <text
                    x={237 + c * 28}
                    y={65 + r * 28}
                    textAnchor="middle"
                    fill="#FDE68A"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono"
                  >
                    {k > 0 ? `+${k}` : k}
                  </text>
                </g>
              ))
            )}

            <text x="342" y="100" textAnchor="middle" fill="#64748B" fontSize="16" fontFamily="JetBrains Mono">
              =
            </text>

            {/* 3x3 Output Feature Map */}
            <text x="444" y="34" textAnchor="middle" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
              Feature Map (3×3)
            </text>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => {
                const outVal = computePatch(r, c);
                const selected = pos.r === r && pos.c === c;
                return (
                  <g
                    key={`out-${r}-${c}`}
                    onClick={() => setPos({ r, c })}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={384 + c * 40}
                      y={48 + r * 34}
                      width="36"
                      height="30"
                      rx="4"
                      fill={selected ? '#064E3B' : '#0F172A'}
                      stroke={selected ? '#34D399' : '#334155'}
                      strokeWidth={selected ? 2 : 1.1}
                    />
                    <text
                      x={402 + c * 40}
                      y={67 + r * 34}
                      textAnchor="middle"
                      fill={selected ? '#A7F3D0' : '#CBD5E1'}
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {outVal}
                    </text>
                  </g>
                );
              })
            )}
            <text x="444" y="170" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
              (Klikněte pro posun okna)
            </text>
          </svg>
        </div>
      ) : (
        <svg
          viewBox="0 0 560 175"
          className="w-full h-auto"
          role="img"
          aria-label="Rozdělení obrazu na 16 krát 16 patchů pro Vision Transformer"
        >
          <defs>
            <marker id="vit-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
            </marker>
          </defs>

          <text x="72" y="20" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            Vstupní obraz (3×3 patche)
          </text>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const id = r * 3 + c + 1;
              return (
                <g key={`patch-${id}`}>
                  <rect
                    x={30 + c * 28}
                    y={32 + r * 28}
                    width="25"
                    height="25"
                    rx="3"
                    fill={id === 5 ? '#064E3B' : '#1E293B'}
                    stroke={id === 5 ? '#34D399' : '#38BDF8'}
                    strokeWidth="1.3"
                  />
                  <text
                    x={42 + c * 28}
                    y={49 + r * 28}
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    P{id}
                  </text>
                </g>
              );
            })
          )}

          <line x1="125" y1="74" x2="175" y2="74" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#vit-arrow)" />

          {/* Flattened tokens */}
          <text x="275" y="20" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            Lineární projekce + poziční embedding
          </text>
          {['[CLS]', 'P1+E₁', 'P2+E₂', '...', 'P9+E₉'].map((tok, i) => (
            <g key={tok}>
              <rect
                x={185 + i * 38}
                y={58}
                width="34"
                height="32"
                rx="4"
                fill={i === 0 ? '#1E3A5F' : '#111827'}
                stroke={i === 0 ? '#38BDF8' : '#475569'}
                strokeWidth="1.2"
              />
              <text
                x={202 + i * 38}
                y={78}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="8.5"
                fontFamily="JetBrains Mono"
              >
                {tok}
              </text>
            </g>
          ))}

          <line x1="382" y1="74" x2="418" y2="74" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#vit-arrow)" />

          <rect x="424" y="42" width="114" height="64" rx="6" fill="#0F172A" stroke="#34D399" strokeWidth="1.6" />
          <text x="481" y="68" textAnchor="middle" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono">
            Transformer
          </text>
          <text x="481" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono">
            Encoder (Attention)
          </text>
          <text x="481" y="99" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
            → Klasifikace
          </text>

          <text x="280" y="152" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            Každý 16×16 výřez obrazu se chová jako jeden „vizuální token“ v sekvenci.
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* 3. unsupervised: K-Means Clustering vs PCA Axis */
const UnsupervisedDiagram: React.FC = () => {
  const [mode, setMode] = useState<'kmeans' | 'pca'>('kmeans');

  return (
    <DiagramFrame
      title="Objevování struktury bez štítků: K-Means shlukování vs. Projekce PCA"
      attribution="Zdroj schématu: S. P. Lloyd — Least Squares Quantization (1982) a K. Pearson — Principal Component Analysis (1901)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setMode('kmeans')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              mode === 'kmeans'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            K-Means (k = 3)
          </button>
          <button
            type="button"
            onClick={() => setMode('pca')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              mode === 'pca'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            PCA (Redukce dimenze)
          </button>
        </div>
      }
    >
      {mode === 'kmeans' ? (
        <svg
          viewBox="0 0 560 185"
          className="w-full h-auto"
          role="img"
          aria-label="Diagram shlukování K-Means se třemi centroidy a přiřazenými datovými body"
        >
          {/* Voronoi-like subtle region rings */}
          <circle cx="130" cy="80" r="56" fill="#38BDF8" fillOpacity="0.06" stroke="#38BDF8" strokeOpacity="0.35" strokeDasharray="4 3" />
          <circle cx="305" cy="118" r="54" fill="#34D399" fillOpacity="0.06" stroke="#34D399" strokeOpacity="0.35" strokeDasharray="4 3" />
          <circle cx="445" cy="64" r="52" fill="#FBBF24" fillOpacity="0.06" stroke="#FBBF24" strokeOpacity="0.35" strokeDasharray="4 3" />

          {/* Cluster 1 points */}
          {[[102, 62], [116, 98], [148, 56], [154, 96], [122, 68], [139, 108]].map(([x, y], i) => (
            <circle key={`c1-${i}`} cx={x} cy={y} r="4.5" fill="#38BDF8" />
          ))}
          {/* Cluster 2 points */}
          {[[274, 104], [292, 142], [326, 96], [336, 134], [298, 92], [312, 138]].map(([x, y], i) => (
            <circle key={`c2-${i}`} cx={x} cy={y} r="4.5" fill="#34D399" />
          ))}
          {/* Cluster 3 points */}
          {[[418, 48], [435, 86], [468, 44], [472, 82], [440, 42], [456, 78]].map(([x, y], i) => (
            <circle key={`c3-${i}`} cx={x} cy={y} r="4.5" fill="#FBBF24" />
          ))}

          {/* Centroids */}
          {[
            { x: 130, y: 80, label: 'μ₁', color: '#E0F2FE' },
            { x: 305, y: 118, label: 'μ₂', color: '#D1FAE5' },
            { x: 445, y: 64, label: 'μ₃', color: '#FEF3C7' }
          ].map((c) => (
            <g key={c.label}>
              <rect x={c.x - 9} y={c.y - 9} width="18" height="18" rx="3" fill="#0B0F17" stroke={c.color} strokeWidth="2" />
              <text x={c.x} y={c.y + 4} textAnchor="middle" fill={c.color} fontSize="10.5" fontFamily="JetBrains Mono">
                {c.label}
              </text>
            </g>
          ))}

          <text x="280" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            Každý bod patří nejbližšímu centroidu μₖ; těžiště se iterativně přepočítávají.
          </text>
        </svg>
      ) : (
        <svg
          viewBox="0 0 560 185"
          className="w-full h-auto"
          role="img"
          aria-label="Projekce dvourozměrných dat na hlavní komponentu PC1 v analýze PCA"
        >
          {/* Axes */}
          <line x1="70" y1="145" x2="490" y2="145" stroke="#334155" strokeWidth="1.2" />
          <line x1="70" y1="22" x2="70" y2="145" stroke="#334155" strokeWidth="1.2" />

          {/* PC1 & PC2 orthogonal axes */}
          <line x1="120" y1="132" x2="445" y2="38" stroke="#34D399" strokeWidth="2.2" />
          <line x1="258" y1="42" x2="294" y2="128" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 3" />

          <text x="450" y="38" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono">
            PC1 (max. rozptyl)
          </text>
          <text x="248" y="34" textAnchor="end" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
            PC2 ⊥ PC1
          </text>

          {/* Points & orthogonal projections */}
          {[
            [150, 98, 161, 120],
            [188, 124, 183, 114],
            [225, 74, 236, 98],
            [272, 108, 267, 89],
            [328, 50, 336, 69],
            [378, 80, 372, 59],
            [406, 30, 413, 47]
          ].map(([x, y, px, py], idx) => (
            <g key={`pca-${idx}`}>
              <line x1={x} y1={y} x2={px} y2={py} stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
              <circle cx={x} cy={y} r="4.5" fill="#38BDF8" />
              <circle cx={px} cy={py} r="3" fill="#34D399" />
            </g>
          ))}

          <text x="280" y="172" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            PCA promítá data na osu PC1 tak, aby se ztratilo minimum informace (rozptylu).
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* 4. reinforcement: Agent-Environment MDP Loop */
const RL_STEPS = [
  {
    id: 'state',
    label: '1. Stav (sₜ)',
    desc: 'Agent pozoruje aktuální situaci prostředí (např. pozici kamenů na desce Go nebo stav robota).'
  },
  {
    id: 'action',
    label: '2. Akce (aₜ ~ π)',
    desc: 'Strategie (Policy π) vybere nejlepší tah aₜ – v AlphaGo jí pomáhá stromové vyhledávání MCTS.'
  },
  {
    id: 'reward',
    label: '3. Odměna (rₜ₊₁)',
    desc: 'Prostředí přejde do nového stavu sₜ₊₁ a vrátí zpětnou vazbu (skóre nebo vítězství/prohru).'
  },
  {
    id: 'update',
    label: '4. Aktualizace (PPO)',
    desc: 'Síť upraví odhad hodnoty V(s) i pravděpodobnosti akcí π(a|s) pro vyšší budoucí výnos.'
  }
];

const ReinforcementDiagram: React.FC = () => {
  const [stepIdx, setStepIdx] = useState<number>(0);
  const current = RL_STEPS[stepIdx] ?? RL_STEPS[0];

  return (
    <DiagramFrame
      title="Smyčka zpětnovazebného učení (MDP / AlphaGo / PPO)"
      attribution="Zdroj schématu: Silver et al. (AlphaGo, Nature 2016) a Schulman et al. — Proximal Policy Optimization (2017)."
      headerControls={
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          {RL_STEPS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`px-2 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 ${
                stepIdx === idx
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      }
    >
      <svg
        viewBox="0 0 560 175"
        className="w-full h-auto"
        role="img"
        aria-label="Zpětnovazebná smyčka mezi agentem a prostředím se stavy, akcemi a odměnou"
      >
        <defs>
          <marker id="rl-arrow-sky" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
          </marker>
          <marker id="rl-arrow-em" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
          </marker>
          <marker id="rl-arrow-am" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#FBBF24" />
          </marker>
        </defs>

        {/* Agent Box */}
        <rect
          x="45"
          y="46"
          width="175"
          height="78"
          rx="8"
          fill="#111827"
          stroke={stepIdx === 1 || stepIdx === 3 ? '#38BDF8' : '#334155'}
          strokeWidth={stepIdx === 1 || stepIdx === 3 ? 2.2 : 1.5}
        />
        <text x="132" y="75" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="600">
          Agent (Neuronová síť)
        </text>
        <text x="132" y="94" textAnchor="middle" fill="#38BDF8" fontSize="10.5" fontFamily="JetBrains Mono">
          Policy π(a | s) &amp; Value V(s)
        </text>
        <text x="132" y="110" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          {stepIdx === 3 ? 'Aktualizace vah θ ← θ + α∇J' : 'Rozhoduje o dalším tahu'}
        </text>

        {/* Environment Box */}
        <rect
          x="340"
          y="46"
          width="175"
          height="78"
          rx="8"
          fill="#111827"
          stroke={stepIdx === 0 || stepIdx === 2 ? '#34D399' : '#334155'}
          strokeWidth={stepIdx === 0 || stepIdx === 2 ? 2.2 : 1.5}
        />
        <text x="427" y="75" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="600">
          Prostředí (Environment)
        </text>
        <text x="427" y="94" textAnchor="middle" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
          Pravidla hry / simulátor
        </text>
        <text x="427" y="110" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          P(sₜ₊₁, rₜ₊₁ | sₜ, aₜ)
        </text>

        {/* Top Arrow: Action a_t */}
        <path
          d="M 220 68 C 260 28, 300 28, 336 68"
          fill="none"
          stroke={stepIdx === 1 ? '#38BDF8' : '#475569'}
          strokeWidth={stepIdx === 1 ? 2.6 : 1.6}
          markerEnd="url(#rl-arrow-sky)"
        />
        <text x="280" y="25" textAnchor="middle" fill={stepIdx === 1 ? '#7DD3FC' : '#94A3B8'} fontSize="11" fontFamily="JetBrains Mono">
          Akce aₜ →
        </text>

        {/* Bottom Arrows: State s_{t+1} & Reward r_{t+1} */}
        <path
          d="M 340 105 C 300 144, 260 144, 224 105"
          fill="none"
          stroke={stepIdx === 0 ? '#34D399' : stepIdx === 2 ? '#FBBF24' : '#475569'}
          strokeWidth={stepIdx === 0 || stepIdx === 2 ? 2.6 : 1.6}
          markerEnd={stepIdx === 2 ? 'url(#rl-arrow-am)' : 'url(#rl-arrow-em)'}
        />
        <text
          x="280"
          y="150"
          textAnchor="middle"
          fill={stepIdx === 2 ? '#FDE68A' : stepIdx === 0 ? '#6EE7B7' : '#94A3B8'}
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          ← Stav sₜ₊₁ a Odměna rₜ₊₁
        </text>
      </svg>

      <p className="text-xs text-slate-300 leading-relaxed">{current.desc}</p>
    </DiagramFrame>
  );
};

/* 5. word2vec: Semantic Vector Space & RAG Pipeline */
const Word2VecRagDiagram: React.FC = () => {
  const [view, setView] = useState<'vectors' | 'rag'>('vectors');

  return (
    <DiagramFrame
      title="Sémantická geometrie slov (Word2Vec) a dohledávání faktů (RAG)"
      attribution="Zdroj schématu: Mikolov et al. (Word2Vec, 2013) a Lewis et al. — Retrieval-Augmented Generation (2020)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setView('vectors')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              view === 'vectors'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Vektorová analogie
          </button>
          <button
            type="button"
            onClick={() => setView('rag')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              view === 'rag'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            RAG pipeline
          </button>
        </div>
      }
    >
      {view === 'vectors' ? (
        <svg
          viewBox="0 0 560 190"
          className="w-full h-auto"
          role="img"
          aria-label="Dvourozměrný vektorový prostor ukazující vztah král minus muž plus žena rovná se královna"
        >
          <defs>
            <marker id="w2v-sky" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
            </marker>
            <marker id="w2v-em" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
            </marker>
          </defs>

          {/* Subtle coordinate grid */}
          <line x1="40" y1="150" x2="520" y2="150" stroke="#1E293B" strokeWidth="1" />
          <line x1="60" y1="18" x2="60" y2="160" stroke="#1E293B" strokeWidth="1" />

          {/* Left parallelogram: Muž -> Žena, Král -> Královna */}
          <line x1="110" y1="126" x2="218" y2="106" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#w2v-sky)" />
          <line x1="128" y1="54" x2="236" y2="34" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#w2v-sky)" />
          <line x1="110" y1="126" x2="128" y2="54" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="218" y1="106" x2="236" y2="34" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />

          {[
            { x: 110, y: 126, t: 'muž', dx: -8, dy: 16 },
            { x: 218, y: 106, t: 'žena', dx: 12, dy: 15 },
            { x: 128, y: 54, t: 'král', dx: -10, dy: -10 },
            { x: 236, y: 34, t: 'královna', dx: 12, dy: -8 }
          ].map((p) => (
            <g key={p.t}>
              <circle cx={p.x} cy={p.y} r="4.5" fill={p.t === 'královna' ? '#34D399' : '#E2E8F0'} />
              <text
                x={p.x + p.dx}
                y={p.y + p.dy}
                textAnchor="middle"
                fill={p.t === 'královna' ? '#6EE7B7' : '#CBD5E1'}
                fontSize="11"
                fontFamily="JetBrains Mono"
              >
                {p.t}
              </text>
            </g>
          ))}

          {/* Right parallelogram: Česko -> Praha, Francie -> Paříž */}
          <line x1="340" y1="126" x2="358" y2="56" stroke="#34D399" strokeWidth="2" markerEnd="url(#w2v-em)" />
          <line x1="436" y1="114" x2="454" y2="44" stroke="#34D399" strokeWidth="2" markerEnd="url(#w2v-em)" />
          <line x1="340" y1="126" x2="436" y2="114" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="358" y1="56" x2="454" y2="44" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />

          {[
            { x: 340, y: 126, t: 'Česko', dx: 0, dy: 16 },
            { x: 358, y: 56, t: 'Praha', dx: 0, dy: -10 },
            { x: 436, y: 114, t: 'Francie', dx: 0, dy: 16 },
            { x: 454, y: 44, t: 'Paříž', dx: 0, dy: -10 }
          ].map((p) => (
            <g key={p.t}>
              <circle cx={p.x} cy={p.y} r="4.5" fill="#E2E8F0" />
              <text x={p.x + p.dx} y={p.y + p.dy} textAnchor="middle" fill="#CBD5E1" fontSize="11" fontFamily="JetBrains Mono">
                {p.t}
              </text>
            </g>
          ))}

          <text x="280" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            v(král) − v(muž) + v(žena) ≈ v(královna) · Stejný směr vektoru kóduje významový vztah
          </text>
        </svg>
      ) : (
        <svg
          viewBox="0 0 560 175"
          className="w-full h-auto"
          role="img"
          aria-label="Architektura RAG od uživatelského dotazu přes vektorovou databázi po odpověď LLM"
        >
          <defs>
            <marker id="rag-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
            </marker>
          </defs>

          {[
            { x: 16, w: 96, title: '1. Dotaz', sub: '„Jaká je záruka?“', stroke: '#38BDF8' },
            { x: 132, w: 100, title: '2. Embedding', sub: 'vektor [0.18, -0.4…]', stroke: '#64748B' },
            { x: 252, w: 112, title: '3. Vektorová DB', sub: 'kosinová podobnost', stroke: '#FBBF24' },
            { x: 384, w: 160, title: '4. Prompt + LLM', sub: 'Dotaz + Top-K pasáží', stroke: '#34D399' }
          ].map((box, idx, arr) => (
            <g key={box.title}>
              <rect x={box.x} y="48" width={box.w} height="68" rx="6" fill="#111827" stroke={box.stroke} strokeWidth="1.6" />
              <text x={box.x + box.w / 2} y="74" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
                {box.title}
              </text>
              <text x={box.x + box.w / 2} y="94" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
                {box.sub}
              </text>
              {idx < arr.length - 1 && (
                <line
                  x1={box.x + box.w + 2}
                  y1="82"
                  x2={arr[idx + 1].x - 4}
                  y2="82"
                  stroke="#34D399"
                  strokeWidth="1.8"
                  markerEnd="url(#rag-arrow)"
                />
              )}
            </g>
          ))}

          <text x="280" y="150" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
            RAG dodá modelu přesná zdrojová fakta těsně před generováním a omezí halucinace.
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* 6. diffusion_vision: Interactive Forward Noise & Reverse Denoising */
const DiffusionDiagram: React.FC = () => {
  const [step, setStep] = useState<number>(3); // 0 = clean x_0 ... 4 = pure noise x_T
  const labels = [
    { t: 't = 0 (x₀)', title: 'Čistý vygenerovaný obraz', noiseOpacity: 0.04, shapeOpacity: 0.95 },
    { t: 't = 250', title: 'Jemné detaily doladěny', noiseOpacity: 0.22, shapeOpacity: 0.78 },
    { t: 't = 500', title: 'Rýsují se hlavní tvary', noiseOpacity: 0.48, shapeOpacity: 0.52 },
    { t: 't = 750', title: 'Hrubá kompozice v šumu', noiseOpacity: 0.75, shapeOpacity: 0.26 },
    { t: 't = T (x_T)', title: 'Čistý Gaussův šum 𝒩(0, I)', noiseOpacity: 0.96, shapeOpacity: 0.05 }
  ];
  const active = labels[step] ?? labels[2];

  return (
    <DiagramFrame
      title="Jak vzniká obraz z šumu: Dopředné zašumění a zpětné odšumování (DDPM)"
      attribution="Zdroj schématu: Ho, Jain & Abbeel (DDPM, 2020) a Rombach et al. — Latent Diffusion Models (2021)."
    >
      <svg
        viewBox="0 0 560 155"
        className="w-full h-auto"
        role="img"
        aria-label="Pět kroků difúzního procesu od čistého obrazu po Gaussův šum a zpět"
      >
        <defs>
          <marker id="diff-fwd" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#FB7185" />
          </marker>
          <marker id="diff-rev" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
          </marker>
        </defs>

        <text x="280" y="16" textAnchor="middle" fill="#FB7185" fontSize="10.5" fontFamily="JetBrains Mono">
          Dopředný proces q(xₜ | xₜ₋₁): postupné přidávání šumu →
        </text>

        {labels.map((item, idx) => {
          const bx = 26 + idx * 106;
          const isCurrent = idx === step;
          return (
            <g
              key={item.t}
              onClick={() => setStep(idx)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={bx}
                y="28"
                width="82"
                height="74"
                rx="6"
                fill="#0F172A"
                stroke={isCurrent ? '#38BDF8' : '#334155'}
                strokeWidth={isCurrent ? 2.2 : 1.2}
              />
              {/* Simple stylized mountain/sun latent motif fading into noise */}
              <g opacity={item.shapeOpacity}>
                <circle cx={bx + 58} cy={47} r="8" fill="#FBBF24" />
                <polygon points={`${bx + 10},92 ${bx + 36},56 ${bx + 62},92`} fill="#38BDF8" />
                <polygon points={`${bx + 34},92 ${bx + 56},64 ${bx + 74},92`} fill="#0EA5E9" />
              </g>
              {/* Deterministic noise stipples */}
              <g opacity={item.noiseOpacity} fill="#94A3B8">
                {[
                  [14, 38], [26, 44], [42, 36], [66, 42], [20, 58], [48, 54], [62, 62],
                  [16, 74], [34, 78], [52, 72], [70, 80], [28, 88], [46, 86], [64, 88]
                ].map(([dx, dy], nIdx) => (
                  <rect key={nIdx} x={bx + dx} y={dy} width="3" height="3" rx="0.5" />
                ))}
              </g>
              <text
                x={bx + 41}
                y="117"
                textAnchor="middle"
                fill={isCurrent ? '#7DD3FC' : '#CBD5E1'}
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {item.t}
              </text>
            </g>
          );
        })}

        <path d="M 482 134 L 78 134" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#diff-rev)" />
        <text x="280" y="149" textAnchor="middle" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
          ← Zpětné odšumování pθ(xₜ₋₁ | xₜ): U-Net / DiT v každém kroku předpoví šum εθ(xₜ, t)
        </text>
      </svg>

      <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <label htmlFor="diffusion-step-slider" className="text-slate-300">
            Časový krok difúze: <span className="text-sky-300 font-semibold">{active.t}</span>
          </label>
          <span className="text-emerald-300">{active.title}</span>
        </div>
        <input
          id="diffusion-step-slider"
          type="range"
          min={0}
          max={4}
          value={step}
          onChange={(e) => setStep(Number(e.target.value))}
          className="w-full accent-sky-400 cursor-pointer"
        />
      </div>
    </DiagramFrame>
  );
};

/* 7. rnn: Unrolled RNN/LSTM vs. Selective State Space (Mamba) */
const SequenceDiagram: React.FC = () => (
  <DiagramFrame
    title="Paměť v čase: Rozbalená RNN / LSTM (1997) vs. Stavový model Mamba (2023)"
    attribution="Zdroj schématu: Hochreiter & Schmidhuber (LSTM, 1997) a Gu & Dao — Mamba: Selective State Spaces (2023)."
  >
    <svg
      viewBox="0 0 560 175"
      className="w-full h-auto"
      role="img"
      aria-label="Časové rozbalení rekurentní sítě LSTM se skrytým stavem h_t a buněčnou pamětí c_t"
    >
      <defs>
        <marker id="rnn-sky" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
        </marker>
        <marker id="rnn-em" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
        </marker>
      </defs>

      {/* Cell state highway */}
      <line x1="30" y1="36" x2="520" y2="36" stroke="#34D399" strokeWidth="2.2" markerEnd="url(#rnn-em)" />
      <text x="280" y="23" textAnchor="middle" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
        Dálnice dlouhodobé paměti cₜ (LSTM Cell State / Mamba h(t)) →
      </text>

      {['t − 1', 't', 't + 1'].map((tLabel, idx) => {
        const cx = 120 + idx * 160;
        return (
          <g key={tLabel}>
            {/* Cell box */}
            <rect x={cx - 46} y="58" width="92" height="58" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.6" />
            <text x={cx} y="82" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
              Buňka ({tLabel})
            </text>
            <text x={cx} y="99" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
              Brány f, i, o
            </text>

            {/* Link to cell state */}
            <line x1={cx} y1="58" x2={cx} y2="38" stroke="#34D399" strokeWidth="1.4" />

            {/* Input x_t */}
            <line x1={cx} y1="146" x2={cx} y2="120" stroke="#38BDF8" strokeWidth="1.6" markerEnd="url(#rnn-sky)" />
            <text x={cx} y="160" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="JetBrains Mono">
              vstup x({tLabel})
            </text>

            {/* Hidden state arrow to next step */}
            {idx < 2 && (
              <line
                x1={cx + 46}
                y1="87"
                x2={cx + 110}
                y2="87"
                stroke="#38BDF8"
                strokeWidth="1.8"
                markerEnd="url(#rnn-sky)"
              />
            )}
          </g>
        );
      })}
      <text x="200" y="80" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="JetBrains Mono">
        hₜ₋₁
      </text>
      <text x="360" y="80" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="JetBrains Mono">
        hₜ
      </text>
    </svg>
  </DiagramFrame>
);

/* 8. multimodal_agents: ReAct Loop & MCP Tool Bridge */
const REACT_STEPS = [
  { label: '1. Zadání', detail: 'Uživatel zadá vícekrokový cíl (např. ověřit fakturu a odeslat shrnutí).' },
  { label: '2. Thought', detail: 'Model si v interním uvažování rozplánuje, jaké informace mu chybí.' },
  { label: '3. Action (MCP)', detail: 'Vyvolá standardizovaný nástroj (databáze, API, terminál) přes Model Context Protocol.' },
  { label: '4. Observation', detail: 'Přijme reálná data z nástroje, vyhodnotí chyby a rozhodne, zda potřebuje další krok.' }
];

const AgentsDiagram: React.FC = () => {
  const [active, setActive] = useState<number>(2);
  const current = REACT_STEPS[active] ?? REACT_STEPS[0];

  return (
    <DiagramFrame
      title="Agentní cyklus ReAct (2022) a propojení s nástroji přes MCP (2024)"
      attribution="Zdroj schématu: Yao et al. — ReAct: Synergizing Reasoning and Acting (2022) a Anthropic Model Context Protocol (2024)."
      headerControls={
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          {REACT_STEPS.map((st, idx) => (
            <button
              key={st.label}
              type="button"
              onClick={() => setActive(idx)}
              className={`px-2 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 ${
                active === idx
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      }
    >
      <svg
        viewBox="0 0 560 165"
        className="w-full h-auto"
        role="img"
        aria-label="Cyklus Thought Action Observation propojený s nástroji přes protokol MCP"
      >
        <defs>
          <marker id="ag-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
          </marker>
        </defs>

        {[
          { x: 18, w: 108, title: 'Zadání', sub: 'Text · Obraz · Zvuk', stroke: active === 0 ? '#38BDF8' : '#334155' },
          { x: 152, w: 118, title: 'Thought (LLM)', sub: 'Plán & úvaha', stroke: active === 1 ? '#38BDF8' : '#334155' },
          { x: 296, w: 118, title: 'Action (MCP)', sub: 'API · DB · Soubory', stroke: active === 2 ? '#34D399' : '#334155' },
          { x: 440, w: 104, title: 'Observation', sub: 'Reálný výstup', stroke: active === 3 ? '#FBBF24' : '#334155' }
        ].map((node, idx, arr) => (
          <g key={node.title}>
            <rect x={node.x} y="32" width={node.w} height="64" rx="6" fill="#111827" stroke={node.stroke} strokeWidth="2" />
            <text x={node.x + node.w / 2} y="59" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
              {node.title}
            </text>
            <text x={node.x + node.w / 2} y="78" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
              {node.sub}
            </text>
            {idx < arr.length - 1 && (
              <line
                x1={node.x + node.w + 2}
                y1="64"
                x2={arr[idx + 1].x - 4}
                y2="64"
                stroke="#34D399"
                strokeWidth="1.8"
                markerEnd="url(#ag-arrow)"
              />
            )}
          </g>
        ))}

        {/* Feedback loop from Observation back to Thought */}
        <path
          d="M 492 96 L 492 132 L 211 132 L 211 100"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="1.8"
          strokeDasharray="4 3"
          markerEnd="url(#ag-arrow)"
        />
        <text x="352" y="149" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="JetBrains Mono">
          Iterativní smyčka dokud není úkol ověřeně splněn → Finální odpověď
        </text>
      </svg>

      <p className="text-xs text-slate-300 leading-relaxed">{current.detail}</p>
    </DiagramFrame>
  );
};

export const ConceptDiagram: React.FC<ConceptDiagramProps> = ({ nodeId }) => {
  switch (nodeId) {
    case 'dl':
      return <DeepLearningDiagram />;
    case 'cnn':
      return <CnnDiagram />;
    case 'unsupervised':
      return <UnsupervisedDiagram />;
    case 'reinforcement':
      return <ReinforcementDiagram />;
    case 'word2vec':
      return <Word2VecRagDiagram />;
    case 'diffusion_vision':
      return <DiffusionDiagram />;
    case 'rnn':
      return <SequenceDiagram />;
    case 'multimodal_agents':
      return <AgentsDiagram />;
    default:
      return null;
  }
};

/* ---------- 2. VÝVOJ (TIMELINE MILESTONE VISUALS) ---------- */

/* turing (1950): The Imitation Game */
const TuringTestDiagram: React.FC = () => {
  const [respondent, setRespondent] = useState<'machine' | 'human'>('machine');

  return (
    <DiagramFrame
      title="Schéma Imitační hry (Turingův test, 1950)"
      attribution="Zdroj schématu: Alan M. Turing — Computing Machinery and Intelligence (Mind, 1950)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setRespondent('machine')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              respondent === 'machine'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Stroj (A)
          </button>
          <button
            type="button"
            onClick={() => setRespondent('human')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              respondent === 'human'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Člověk (B)
          </button>
        </div>
      }
    >
      <svg
        viewBox="0 0 560 175"
        className="w-full h-auto"
        role="img"
        aria-label="Turingova imitační hra se třemi izolovanými místnostmi pro tazatele, člověka a stroj"
      >
        <defs>
          <marker id="tur-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#38BDF8" />
          </marker>
        </defs>

        {/* Interrogator C */}
        <rect x="24" y="48" width="142" height="76" rx="6" fill="#111827" stroke="#FBBF24" strokeWidth="1.8" />
        <text x="95" y="75" textAnchor="middle" fill="#FDE68A" fontSize="12" fontFamily="JetBrains Mono">
          Tazatel (C)
        </text>
        <text x="95" y="94" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          Klade písemné otázky
        </text>
        <text x="95" y="110" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
          Kdo je člověk?
        </text>

        {/* Isolation barrier */}
        <line x1="258" y1="16" x2="258" y2="152" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />
        <text x="258" y="166" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          Oddělená textová zeď (dálnopis)
        </text>

        {/* Machine A */}
        <rect
          x="352"
          y="20"
          width="180"
          height="54"
          rx="6"
          fill="#111827"
          stroke={respondent === 'machine' ? '#38BDF8' : '#334155'}
          strokeWidth={respondent === 'machine' ? 2 : 1.2}
        />
        <text x="442" y="43" textAnchor="middle" fill="#E2E8F0" fontSize="11.5" fontFamily="JetBrains Mono">
          Hráč A: Počítač
        </text>
        <text x="442" y="60" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">
          Cíl: přesvědčit tazatele
        </text>

        {/* Human B */}
        <rect
          x="352"
          y="96"
          width="180"
          height="54"
          rx="6"
          fill="#111827"
          stroke={respondent === 'human' ? '#34D399' : '#334155'}
          strokeWidth={respondent === 'human' ? 2 : 1.2}
        />
        <text x="442" y="119" textAnchor="middle" fill="#E2E8F0" fontSize="11.5" fontFamily="JetBrains Mono">
          Hráč B: Člověk
        </text>
        <text x="442" y="136" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontFamily="JetBrains Mono">
          Cíl: pomoci tazateli poznat pravdu
        </text>

        {/* Message lines */}
        <line
          x1="166"
          y1="72"
          x2="346"
          y2="47"
          stroke={respondent === 'machine' ? '#38BDF8' : '#334155'}
          strokeWidth={respondent === 'machine' ? 2 : 1.2}
          markerEnd="url(#tur-arrow)"
        />
        <line
          x1="166"
          y1="100"
          x2="346"
          y2="123"
          stroke={respondent === 'human' ? '#34D399' : '#334155'}
          strokeWidth={respondent === 'human' ? 2 : 1.2}
          markerEnd="url(#tur-arrow)"
        />
      </svg>
      <p className="text-xs text-slate-300 leading-relaxed">
        {respondent === 'machine'
          ? 'Turing nahradil vágní otázku „Umí stroje myslet?“ měřitelným testem: dokáže stroj textově obstát tak, že ho tazatel nerozezná od člověka?'
          : 'Protože komunikace probíhá výhradně textem, nerozhoduje tělo ani vzhled, ale schopnost uvažovat a reagovat v přirozeném jazyce.'}
      </p>
    </DiagramFrame>
  );
};

/* alexnet (2012): Dual-GPU CNN Hierarchy */
const AlexNetDiagram: React.FC = () => (
  <DiagramFrame
    title="Architektura AlexNet (2012): Hluboká konvoluce rozdělená na dvě GPU"
    attribution="Zdroj schématu: A. Krizhevsky, I. Sutskever & G. E. Hinton — ImageNet Classification with Deep CNNs (NeurIPS, 2012)."
  >
    <svg
      viewBox="0 0 560 175"
      className="w-full h-auto"
      role="img"
      aria-label="Dvouproudová architektura AlexNet na dvou grafických kartách GTX 580"
    >
      <defs>
        <marker id="alx-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#38BDF8" />
        </marker>
      </defs>

      {/* Input Image */}
      <rect x="16" y="42" width="66" height="86" rx="5" fill="#111827" stroke="#FBBF24" strokeWidth="1.6" />
      <text x="49" y="80" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontFamily="JetBrains Mono">
        Vstup
      </text>
      <text x="49" y="96" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">
        224×224×3
      </text>

      {/* Split to 2 GPUs */}
      <line x1="82" y1="72" x2="118" y2="52" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#alx-arrow)" />
      <line x1="82" y1="98" x2="118" y2="118" stroke="#34D399" strokeWidth="1.5" markerEnd="url(#alx-arrow)" />

      {/* GPU 1 & GPU 2 pipelines */}
      {[
        { y: 24, label: 'GPU 1 (GTX 580 · 3 GB)', stroke: '#38BDF8', text: '#7DD3FC' },
        { y: 94, label: 'GPU 2 (GTX 580 · 3 GB)', stroke: '#34D399', text: '#6EE7B7' }
      ].map((gpu) => (
        <g key={gpu.label}>
          <rect x="122" y={gpu.y} width="262" height="52" rx="6" fill="#0F172A" stroke={gpu.stroke} strokeWidth="1.4" />
          <text x="253" y={gpu.y + 16} textAnchor="middle" fill={gpu.text} fontSize="9.5" fontFamily="JetBrains Mono">
            {gpu.label}
          </text>
          <text x="253" y={gpu.y + 34} textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">
            Conv 11×11 → ReLU → Pool → Conv 3×3 ×4
          </text>
        </g>
      ))}

      {/* Cross-GPU sync */}
      <line x1="286" y1="76" x2="286" y2="94" stroke="#FBBF24" strokeWidth="1.4" strokeDasharray="2 2" />

      {/* Merge to FC layers */}
      <line x1="384" y1="50" x2="418" y2="76" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#alx-arrow)" />
      <line x1="384" y1="120" x2="418" y2="94" stroke="#34D399" strokeWidth="1.5" markerEnd="url(#alx-arrow)" />

      <rect x="422" y="42" width="120" height="86" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.6" />
      <text x="482" y="70" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">
        FC + Dropout
      </text>
      <text x="482" y="88" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
        Softmax
      </text>
      <text x="482" y="106" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
        1 000 tříd ImageNet
      </text>

      <text x="280" y="165" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
        ReLU + Dropout + GPU výpočty snížily chybovost Top-5 na ImageNetu z 26 % na 15,3 %.
      </text>
    </svg>
  </DiagramFrame>
);

/* gan_vae (2014): GAN vs VAE */
const GanVaeDiagram: React.FC = () => {
  const [arch, setArch] = useState<'gan' | 'vae'>('gan');

  return (
    <DiagramFrame
      title="Zrod hlubokého generování: GAN (2014) vs. Variational Autoencoder (2013)"
      attribution="Zdroj schématu: I. Goodfellow et al. (GAN, 2014) a D. P. Kingma & M. Welling (VAE, 2013)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setArch('gan')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              arch === 'gan'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            GAN (Souboj G vs. D)
          </button>
          <button
            type="button"
            onClick={() => setArch('vae')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              arch === 'vae'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            VAE (Latentní prostor)
          </button>
        </div>
      }
    >
      {arch === 'gan' ? (
        <svg viewBox="0 0 560 175" className="w-full h-auto" role="img" aria-label="Schéma generativní adversariální sítě GAN">
          <defs>
            <marker id="gan-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#38BDF8" />
            </marker>
          </defs>

          <rect x="20" y="30" width="84" height="48" rx="6" fill="#111827" stroke="#64748B" strokeWidth="1.4" />
          <text x="62" y="51" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="JetBrains Mono">
            Šum z
          </text>
          <text x="62" y="66" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
            𝒩(0, I)
          </text>

          <line x1="104" y1="54" x2="140" y2="54" stroke="#38BDF8" strokeWidth="1.6" markerEnd="url(#gan-arrow)" />

          <rect x="144" y="30" width="122" height="48" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.6" />
          <text x="205" y="51" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontFamily="JetBrains Mono">
            Generátor G(z)
          </text>
          <text x="205" y="67" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
            Tvoří falzifikát x*
          </text>

          <rect x="144" y="102" width="122" height="42" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.4" />
          <text x="205" y="127" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontFamily="JetBrains Mono">
            Reálná data x
          </text>

          <line x1="266" y1="54" x2="326" y2="78" stroke="#38BDF8" strokeWidth="1.6" markerEnd="url(#gan-arrow)" />
          <line x1="266" y1="123" x2="326" y2="98" stroke="#34D399" strokeWidth="1.6" markerEnd="url(#gan-arrow)" />

          <rect x="330" y="56" width="136" height="60" rx="6" fill="#111827" stroke="#FBBF24" strokeWidth="1.6" />
          <text x="398" y="81" textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="JetBrains Mono">
            Diskriminátor D
          </text>
          <text x="398" y="99" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
            Reálné vs. Falešné?
          </text>

          <text x="514" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="JetBrains Mono">
            [0..1]
          </text>
          <text x="280" y="166" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            G se zlepšuje v padělání, D v odhalování — dokud výstup není k nerozeznání.
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 560 175" className="w-full h-auto" role="img" aria-label="Schéma variačního autoenkodéru VAE">
          <defs>
            <marker id="vae-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#34D399" />
            </marker>
          </defs>

          {[
            { x: 18, w: 72, t: 'Vstup x', s: 'obraz', c: '#38BDF8' },
            { x: 112, w: 96, t: 'Enkodér', s: 'q_φ(z | x)', c: '#64748B' },
            { x: 230, w: 116, t: 'μ, σ → vzorek z', s: 'z = μ + σ ⊙ ε', c: '#FBBF24' },
            { x: 368, w: 96, t: 'Dekodér', s: 'p_θ(x | z)', c: '#34D399' },
            { x: 486, w: 58, t: 'x̂', s: 'výstup', c: '#34D399' }
          ].map((b, i, arr) => (
            <g key={b.t}>
              <rect x={b.x} y="46" width={b.w} height="66" rx="6" fill="#111827" stroke={b.c} strokeWidth="1.5" />
              <text x={b.x + b.w / 2} y="75" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">
                {b.t}
              </text>
              <text x={b.x + b.w / 2} y="94" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
                {b.s}
              </text>
              {i < arr.length - 1 && (
                <line
                  x1={b.x + b.w + 2}
                  y1="79"
                  x2={arr[i + 1].x - 4}
                  y2="79"
                  stroke="#34D399"
                  strokeWidth="1.6"
                  markerEnd="url(#vae-arrow)"
                />
              )}
            </g>
          ))}

          <text x="280" y="150" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            Reparametrizační trik dovolí gradientu projít přes náhodné vzorkování z.
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* yolo_hist (2015): SxS Grid Detection */
const YOLO_CELLS: Record<string, { label: string; conf: string; box: string }> = {
  '1-1': { label: 'Auto', conf: '0.94', box: 'x=0.45, y=0.52, w=0.44, h=0.36' },
  '2-2': { label: 'Cyklista', conf: '0.89', box: 'x=0.62, y=0.58, w=0.26, h=0.41' },
  '0-3': { label: 'Semafor', conf: '0.78', box: 'x=0.77, y=0.22, w=0.11, h=0.24' }
};

const YoloDiagram: React.FC = () => {
  const [cell, setCell] = useState<string>('1-1');
  const active = YOLO_CELLS[cell];

  return (
    <DiagramFrame
      title="Princip YOLO: Jediný průchod sítí nad mřížkou S×S"
      attribution="Zdroj schématu: J. Redmon et al. — You Only Look Once: Unified, Real-Time Object Detection (2015)."
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span>Klikněte na buňku mřížky 4×4:</span>
        <span className="font-mono tabular-nums text-emerald-300">
          {active ? `${active.label} (${active.conf}) · ${active.box}` : `Buňka [${cell}] · Pozadí (C = 0.02)`}
        </span>
      </div>

      <svg viewBox="0 0 560 175" className="w-full h-auto" role="img" aria-label="Mřížka YOLO 4 krát 4 predikující bounding boxy v jediném kroku">
        <defs>
          <marker id="yolo-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill="#34D399" />
          </marker>
        </defs>

        {/* Stylized scene boxes */}
        <rect x="34" y="20" width="144" height="128" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.2" />
        {/* Car silhouette */}
        <rect x="46" y="54" width="66" height="44" rx="4" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="1.5" />
        {/* Cyclist silhouette */}
        <rect x="98" y="86" width="46" height="54" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
        {/* Traffic light */}
        <rect x="148" y="24" width="18" height="34" rx="3" fill="#451A03" stroke="#FBBF24" strokeWidth="1.4" />

        {/* 4x4 Interactive Grid */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const key = `${r}-${c}`;
            const isSelected = cell === key;
            const hasObj = Boolean(YOLO_CELLS[key]);
            return (
              <rect
                key={key}
                x={34 + c * 36}
                y={20 + r * 32}
                width="36"
                height="32"
                fill={isSelected ? '#38BDF8' : 'transparent'}
                fillOpacity={isSelected ? 0.22 : 0}
                stroke={isSelected ? '#38BDF8' : hasObj ? '#FBBF24' : '#475569'}
                strokeOpacity={isSelected ? 1 : 0.45}
                strokeWidth={isSelected ? 2 : 0.9}
                onClick={() => setCell(key)}
                style={{ cursor: 'pointer' }}
              />
            );
          })
        )}

        <line x1="194" y1="84" x2="246" y2="84" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#yolo-arrow)" />

        {/* Single-shot CNN tensor output */}
        <rect x="256" y="34" width="280" height="100" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.5" />
        <text x="396" y="60" textAnchor="middle" fill="#34D399" fontSize="11.5" fontFamily="JetBrains Mono">
          Tenzor výstupu: S × S × (B·5 + C)
        </text>
        <text x="396" y="82" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">
          {active ? `Aktivní buňka [${cell}] → ${active.label} (p=${active.conf})` : `Buňka [${cell}] → bez objektu`}
        </text>
        <text x="396" y="102" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          {active ? active.box : 'Nízká jistota objektu → potlačeno pomocí NMS'}
        </text>
        <text x="396" y="122" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">
          45+ FPS v reálném čase (1 jediný průchod CNN)
        </text>
      </svg>
    </DiagramFrame>
  );
};

/* alphago_hist (2015 / March 2016): Attached Google DeepMind Challenge Match Photo */
const AlphaGoPhotoCard: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <DiagramFrame
      title="Historický snímek: Google DeepMind Challenge Match (8.–15. března 2016)"
      attribution="Fotografie: Demis Hassabis na zahájení zápasu AlphaGo vs. Lee Sedol (Soul, březen 2016) · Studie: Silver et al. (Nature, 2016)."
    >
      {!imgError ? (
        <div className="rounded-md overflow-hidden border border-slate-700/70 bg-[#05080E]">
          <img
            src="./assets/aistudio/image_855c8eae.png"
            alt="Demis Hassabis na pódiu Google DeepMind Challenge Match (8.–15. března 2016, AlphaGo)"
            className="w-full h-auto max-h-80 object-cover object-top"
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div className="rounded-md border border-slate-700/70 bg-[#0F172A] p-6 text-center space-y-1">
          <div className="text-sm font-medium text-slate-200">Google DeepMind Challenge Match (2016)</div>
          <div className="text-xs text-slate-400">AlphaGo vs. Lee Sedol · Vítězství 4 : 1 v Soulu</div>
        </div>
      )}
    </DiagramFrame>
  );
};

/* wavenet (2016): Dilated Causal Convolutions */
const WaveNetDiagram: React.FC = () => {
  const [layers, setLayers] = useState<number>(3); // 1, 2, or 3 active dilation stacks

  const nodesX = Array.from({ length: 8 }, (_, i) => 55 + i * 64);

  return (
    <DiagramFrame
      title="Schéma WaveNet: Kauzální dilatované konvoluce pro syrové audio (16 kHz)"
      attribution="Zdroj schématu: A. van den Oord et al. — WaveNet: A Generative Model for Raw Audio (Google DeepMind, 2016)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          {[1, 2, 3].map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => setLayers(cnt)}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 ${
                layers === cnt
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Hloubka {cnt} (d={Math.pow(2, cnt - 1)})
            </button>
          ))}
        </div>
      }
    >
      <svg
        viewBox="0 0 560 180"
        className="w-full h-auto"
        role="img"
        aria-label="Strom kauzálních dilatovaných konvolucí s kroky d=1, d=2 a d=4 pro predikci vzorku x_t"
      >
        {/* Output node at top right (index 7) */}
        <circle cx={nodesX[7]} cy="24" r="10" fill="#064E3B" stroke="#34D399" strokeWidth="2" />
        <text x={nodesX[7]} y="28" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontFamily="JetBrains Mono">
          x̂₈
        </text>
        <text x={nodesX[7] - 18} y="27" textAnchor="end" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
          Výstup p(xₜ | x₁…xₜ₋₁) →
        </text>

        {/* Layer 3 (dilation 4) */}
        {layers >= 3 && (
          <g>
            <line x1={nodesX[3]} y1="62" x2={nodesX[7]} y2="34" stroke="#34D399" strokeWidth="1.8" />
            <line x1={nodesX[7]} y1="62" x2={nodesX[7]} y2="34" stroke="#34D399" strokeWidth="1.8" />
          </g>
        )}
        <text x="16" y="65" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          d=4
        </text>
        {nodesX.map((x, idx) => (
          <circle
            key={`l3-${idx}`}
            cx={x}
            cy="62"
            r="6.5"
            fill={layers >= 3 && (idx === 3 || idx === 7) ? '#1E3A5F' : '#111827'}
            stroke={layers >= 3 && (idx === 3 || idx === 7) ? '#38BDF8' : '#334155'}
            strokeWidth="1.3"
          />
        ))}

        {/* Layer 2 (dilation 2) */}
        {layers >= 2 && (
          <g>
            {[1, 3, 5, 7].map((i) => (
              <g key={`e2-${i}`}>
                {i >= 2 && (
                  <line
                    x1={nodesX[i - 2]}
                    y1="100"
                    x2={nodesX[i]}
                    y2="68"
                    stroke={layers >= 3 ? '#38BDF8' : '#475569'}
                    strokeWidth="1.5"
                  />
                )}
                <line
                  x1={nodesX[i]}
                  y1="100"
                  x2={nodesX[i]}
                  y2="68"
                  stroke={layers >= 3 ? '#38BDF8' : '#475569'}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </g>
        )}
        <text x="16" y="103" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          d=2
        </text>
        {nodesX.map((x, idx) => (
          <circle
            key={`l2-${idx}`}
            cx={x}
            cy="100"
            r="6.5"
            fill={layers >= 2 && idx % 2 === 1 ? '#1E3A5F' : '#111827'}
            stroke={layers >= 2 && idx % 2 === 1 ? '#38BDF8' : '#334155'}
            strokeWidth="1.3"
          />
        ))}

        {/* Layer 1 (dilation 1) -> Inputs */}
        {nodesX.map((_, idx) =>
          idx > 0 ? (
            <g key={`e1-${idx}`}>
              <line x1={nodesX[idx - 1]} y1="138" x2={nodesX[idx]} y2="106" stroke="#475569" strokeWidth="1.2" />
              <line x1={nodesX[idx]} y1="138" x2={nodesX[idx]} y2="106" stroke="#475569" strokeWidth="1.2" />
            </g>
          ) : null
        )}
        <text x="16" y="141" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
          d=1
        </text>
        {nodesX.map((x, idx) => (
          <g key={`in-${idx}`}>
            <circle cx={x} cy="138" r="6.5" fill="#0F172A" stroke="#64748B" strokeWidth="1.4" />
            <text x={x} y="159" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
              x{idx + 1}
            </text>
          </g>
        ))}

        <text x="280" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
          Kauzalita zaručuje, že predikce x̂₈ nikdy nevidí budoucí vzorky a dilatace exponenciálně zvětšuje kontext.
        </text>
      </svg>
    </DiagramFrame>
  );
};

/* chatgpt_diffusion (2022): RLHF 3-Stage Alignment */
const ChatGptRlhfDiagram: React.FC = () => {
  const [stage, setStage] = useState<'rlhf' | 'ldm'>('rlhf');

  return (
    <DiagramFrame
      title="Zlom roku 2022: Zarovnání pomocí RLHF (ChatGPT) & Latentní difúze"
      attribution="Zdroj schématu: Ouyang et al. — InstructGPT / RLHF (2022) a Rombach et al. — Latent Diffusion Models (2021)."
      headerControls={
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setStage('rlhf')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              stage === 'rlhf'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            3 kroky RLHF
          </button>
          <button
            type="button"
            onClick={() => setStage('ldm')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              stage === 'ldm'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Latent Diffusion
          </button>
        </div>
      }
    >
      {stage === 'rlhf' ? (
        <svg viewBox="0 0 560 165" className="w-full h-auto" role="img" aria-label="Tři fáze tréninku InstructGPT a ChatGPT pomocí RLHF">
          <defs>
            <marker id="rlhf-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#34D399" />
            </marker>
          </defs>
          {[
            { x: 18, t: '1. SFT (Ukázky)', s: 'Lidé píší vzorové odpovědi', f: 'Base LLM → SFT', c: '#38BDF8' },
            { x: 198, t: '2. Reward Model', s: 'Lidé hodnotí A > B > C', f: 'Síť se učí preference', c: '#FBBF24' },
            { x: 378, t: '3. PPO Optimalizace', s: 'Maximalizace odměny + KL', f: 'Bezpečný & užitečný chat', c: '#34D399' }
          ].map((box, i, arr) => (
            <g key={box.t}>
              <rect x={box.x} y="32" width="164" height="84" rx="6" fill="#111827" stroke={box.c} strokeWidth="1.6" />
              <text x={box.x + 82} y="58" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">
                {box.t}
              </text>
              <text x={box.x + 82} y="79" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">
                {box.s}
              </text>
              <text x={box.x + 82} y="100" textAnchor="middle" fill={box.c} fontSize="9.5" fontFamily="JetBrains Mono">
                {box.f}
              </text>
              {i < arr.length - 1 && (
                <line x1={box.x + 166} y1="74" x2={arr[i + 1].x - 4} y2="74" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#rlhf-arrow)" />
              )}
            </g>
          ))}
          <text x="280" y="148" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            RLHF proměnilo pouhé doplňování textu v užitečného konverzačního asistenta.
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 560 165" className="w-full h-auto" role="img" aria-label="Latent Diffusion Model s kompresí do latentního prostoru a textovým řízením">
          <defs>
            <marker id="ldm-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <polygon points="0 0, 6 3, 0 6" fill="#38BDF8" />
            </marker>
          </defs>
          <rect x="24" y="42" width="108" height="62" rx="6" fill="#111827" stroke="#64748B" strokeWidth="1.4" />
          <text x="78" y="68" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">
            Textový prompt
          </text>
          <text x="78" y="86" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">
            CLIP Encoder
          </text>

          <line x1="132" y1="73" x2="180" y2="73" stroke="#38BDF8" strokeWidth="1.6" markerEnd="url(#ldm-arrow)" />

          <rect x="184" y="34" width="184" height="78" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="276" y="60" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontFamily="JetBrains Mono">
            Odšumování v LatentSpace
          </text>
          <text x="276" y="79" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
            U-Net + Cross-Attention
          </text>
          <text x="276" y="96" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
            (64×64×4 místo 512×512×3)
          </text>

          <line x1="368" y1="73" x2="410" y2="73" stroke="#38BDF8" strokeWidth="1.6" markerEnd="url(#ldm-arrow)" />

          <rect x="414" y="42" width="122" height="62" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.6" />
          <text x="475" y="68" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontFamily="JetBrains Mono">
            VAE Dekodér
          </text>
          <text x="475" y="86" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontFamily="JetBrains Mono">
            Obrázek 512×512
          </text>

          <text x="280" y="148" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">
            Práce v komprimovaném latentním prostoru snížila nároky natolik, že generování běželo na běžné GPU.
          </text>
        </svg>
      )}
    </DiagramFrame>
  );
};

/* llama_llamacpp (2023): Quantization & Local RAM Footprint */
const QUANT_PROFILES = [
  { id: 'fp16', label: 'FP16 (16-bit)', ram: 15.2, note: 'Plná přesnost vah · vyžaduje 24+ GB RAM (Mac Studio / Server GPU).' },
  { id: 'q8', label: 'Q8_0 (8-bit)', ram: 8.5, note: 'Prakticky bezztrátová komprese · pohodlně běží na 16 GB MacBooku.' },
  { id: 'q4', label: 'Q4_K_M / MLX 4-bit', ram: 4.8, note: '4× úspora paměti se zachováním ~98 % kvality · běží i na 8–16 GB RAM.' }
];

const LocalQuantDiagram: React.FC = () => {
  const [idx, setIdx] = useState<number>(2);
  const active = QUANT_PROFILES[idx] ?? QUANT_PROFILES[2];

  return (
    <DiagramFrame
      title="Proč se LLM vejde do notebooku: Kvantizace vah 8B modelu (GGUF / MLX)"
      attribution="Zdroj schématu: Touvron et al. (LLaMA, 2023), GGML/llama.cpp a Apple MLX."
      headerControls={
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-md">
          {QUANT_PROFILES.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-2 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 ${
                idx === i
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-2.5">
        {QUANT_PROFILES.map((p, i) => {
          const widthPct = Math.round((p.ram / 16) * 100);
          const selected = i === idx;
          return (
            <div key={p.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className={selected ? 'text-sky-200 font-semibold' : 'text-slate-400'}>{p.label}</span>
                <span className={selected ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>{p.ram.toFixed(1)} GB VRAM</span>
              </div>
              <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    selected ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
        <p className="text-xs text-slate-300 pt-1 leading-relaxed">{active.note}</p>
      </div>
    </DiagramFrame>
  );
};

/* gpt4o (2024): Chained Pipeline vs Native Omni-Modal */
const OmniModalDiagram: React.FC = () => (
  <DiagramFrame
    title="Srovnání: Zřetězené modely (~3 s) vs. Nativní omni-modalita (~320 ms)"
    attribution="Zdroj schématu: OpenAI GPT-4o System Card (2024) a Gemini Team — Gemini 1.5 (2024)."
  >
    <svg viewBox="0 0 560 175" className="w-full h-auto" role="img" aria-label="Srovnání latence řetězeného hlasového pipeline a nativního multimodálního modelu">
      <defs>
        <marker id="omni-sky" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#38BDF8" />
        </marker>
        <marker id="omni-em" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill="#34D399" />
        </marker>
      </defs>

      {/* Old chained pipeline */}
      <text x="18" y="24" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
        Starší řetězení (latence 2.8 – 5.4 s, ztráta tónu hlasu):
      </text>
      {[
        { x: 18, t: 'Audio → Text (STT)' },
        { x: 162, t: 'Text → Text (LLM)' },
        { x: 306, t: 'Text → Audio (TTS)' }
      ].map((b, i) => (
        <g key={b.t}>
          <rect x={b.x} y="34" width="128" height="36" rx="5" fill="#111827" stroke="#475569" strokeWidth="1.2" />
          <text x={b.x + 64} y="56" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
            {b.t}
          </text>
          {i < 2 && <line x1={b.x + 128} y1="52" x2={b.x + 158} y2="52" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#omni-sky)" />}
        </g>
      ))}
      <text x="452" y="56" fill="#FB7185" fontSize="10.5" fontFamily="JetBrains Mono">
        ~3 200 ms
      </text>

      {/* Native Omni-modal */}
      <text x="18" y="102" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
        Nativní Omni-Modal Transformer (vše v jediné neuronové síti):
      </text>
      <rect x="18" y="114" width="136" height="44" rx="5" fill="#111827" stroke="#38BDF8" strokeWidth="1.4" />
      <text x="86" y="133" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">
        Audio + Video + Text
      </text>
      <text x="86" y="148" textAnchor="middle" fill="#7DD3FC" fontSize="9" fontFamily="JetBrains Mono">
        jednotné tokeny
      </text>

      <line x1="154" y1="136" x2="198" y2="136" stroke="#34D399" strokeWidth="1.8" markerEnd="url(#omni-em)" />

      <rect x="202" y="114" width="228" height="44" rx="5" fill="#064E3B" fillOpacity="0.45" stroke="#34D399" strokeWidth="1.8" />
      <text x="316" y="133" textAnchor="middle" fill="#D1FAE5" fontSize="10.5" fontFamily="JetBrains Mono">
        Jediná multimodální síť
      </text>
      <text x="316" y="148" textAnchor="middle" fill="#6EE7B7" fontSize="9" fontFamily="JetBrains Mono">
        slyší emoce, zpívá, vnímá kameru
      </text>

      <text x="452" y="140" fill="#34D399" fontSize="10.5" fontFamily="JetBrains Mono">
        ~320 ms
      </text>
    </svg>
  </DiagramFrame>
);

/* o1_reasoning (2024) & deepseek_r1_open (2025): Test-Time Compute Scaling */
const ReasoningComputeDiagram: React.FC = () => {
  const [budget, setBudget] = useState<number>(2); // 0 = fast, 1 = medium, 2 = deep
  const levels = [
    {
      label: 'Nízký rozpočet (200 toků)',
      accuracy: 42,
      trace: 'Rychlá intuice (System 1): přeskočí kontrolu okrajových případů a může minout záporné znaménko.'
    },
    {
      label: 'Střední uvažování (2 500 toků)',
      accuracy: 71,
      trace: '<think> Rozdělím úlohu na 3 podproblémy, ověřím dosazení… Počkat, tady je dělení nulou, zkusím jinou substituci. </think>'
    },
    {
      label: 'Hluboké uvažování (12 000 toků)',
      accuracy: 91,
      trace: '<think> Ověřuji 4 hypotézy, zpětně kontroluji důkaz krok za krokem (RL self-verification) → shoda všech větví. </think>'
    }
  ];
  const active = levels[budget] ?? levels[1];

  return (
    <DiagramFrame
      title="Test-Time Compute: Čím déle model přemýšlí (<think>), tím přesnější je výsledek"
      attribution="Zdroj schématu: OpenAI o1 System Card (2024) a DeepSeek-AI — DeepSeek-R1 (2025)."
    >
      <svg viewBox="0 0 560 120" className="w-full h-auto" role="img" aria-label="Průchod dotazu přes skryté myšlenkové tokeny k ověřené odpovědi">
        <defs>
          <marker id="ttc-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill="#34D399" />
          </marker>
        </defs>

        <rect x="18" y="28" width="110" height="58" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="73" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontFamily="JetBrains Mono">
          Těžký dotaz
        </text>
        <text x="73" y="71" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
          Matematika · Kód
        </text>

        <line x1="128" y1="57" x2="164" y2="57" stroke="#34D399" strokeWidth="1.6" markerEnd="url(#ttc-arrow)" />

        <rect x="168" y="20" width="222" height="74" rx="6" fill="#0F172A" stroke="#FBBF24" strokeWidth="1.8" />
        <text x="279" y="45" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontFamily="JetBrains Mono">
          &lt;think&gt; Samokontrola RL &lt;/think&gt;
        </text>
        <text x="279" y="64" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="JetBrains Mono">
          {active.label}
        </text>
        <text x="279" y="81" textAnchor="middle" fill="#34D399" fontSize="9.5" fontFamily="JetBrains Mono">
          Úspěšnost na benchmarku: ~{active.accuracy} %
        </text>

        <line x1="390" y1="57" x2="424" y2="57" stroke="#34D399" strokeWidth="1.6" markerEnd="url(#ttc-arrow)" />

        <rect x="428" y="28" width="114" height="58" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.6" />
        <text x="485" y="54" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontFamily="JetBrains Mono">
          Odpověď
        </text>
        <text x="485" y="71" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
          Ověřený závěr
        </text>
      </svg>

      <div className="space-y-2 pt-1 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <label htmlFor="ttc-budget-slider" className="text-slate-300">
            Rozpočet myšlení při inferenci: <span className="text-amber-300">{active.label}</span>
          </label>
          <span className="text-emerald-300">Přesnost ~{active.accuracy} %</span>
        </div>
        <input
          id="ttc-budget-slider"
          type="range"
          min={0}
          max={2}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
        <p className="text-xs font-mono text-slate-300 leading-relaxed">{active.trace}</p>
      </div>
    </DiagramFrame>
  );
};

export const MilestoneDiagram: React.FC<{ commitId: string }> = ({ commitId }) => {
  switch (commitId) {
    case 'turing':
      return <TuringTestDiagram />;
    case 'backprop':
      return <DeepLearningDiagram initialMode="mlp" />;
    case 'lstm':
      return <SequenceDiagram />;
    case 'alexnet':
      return <AlexNetDiagram />;
    case 'word2vec_hist':
      return <Word2VecRagDiagram />;
    case 'gan_vae':
      return <GanVaeDiagram />;
    case 'resnet':
      return <DeepLearningDiagram initialMode="resnet" />;
    case 'yolo_hist':
      return <YoloDiagram />;
    case 'alphago_hist':
      return <AlphaGoPhotoCard />;
    case 'wavenet':
      return <WaveNetDiagram />;
    case 'chatgpt_diffusion':
      return <ChatGptRlhfDiagram />;
    case 'llama_llamacpp':
      return <LocalQuantDiagram />;
    case 'gpt4o':
      return <OmniModalDiagram />;
    case 'o1_reasoning':
    case 'deepseek_r1_open':
      return <ReasoningComputeDiagram />;
    case 'veo_video':
      return <DiffusionDiagram />;
    case 'agentic_2026':
      return <AgentsDiagram />;
    default:
      return null;
  }
};
