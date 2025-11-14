import React, { useEffect, useState } from "react";
import { Activity, Brain, Zap } from "lucide-react";

const AnimationMath = () => {
  const [formulas, setFormulas] = useState([]);
  const [progress, setProgress] = useState(0);

  // Formules mathématiques liées à l'analyse d'impact
  const mathFormulas = [
    "ΔAccessibilité = β₁(Budget) + β₂(Superficie) + ε",
    "Impact(Emploi) = α × √(Budget × Durée)",
    "Score(Services) = ∫₀ᵗ f(infrastructure) dt",
    "ROI = (Bénéfices - Coûts) / Coûts × 100",
    "ΔÉconomie = ∑ᵢ₌₁ⁿ (Impactᵢ × Pondérationᵢ)",
    "P(Succès) = 1 / (1 + e⁻ᶻ) où z = β₀ + β₁x₁ + β₂x₂",
    "Coefficient = √(∑(xᵢ - x̄)² / (n-1))",
    "Taux(Croissance) = (Vfinal - Vinitial) / Vinitial",
    "Indice = ∏ᵢ₌₁ⁿ (1 + rᵢ)",
    "Variance = E[X²] - (E[X])²",
    "δ(Impact) / δ(Budget) > 0",
    "lim(t→∞) Impact(t) = Impactₘₐₓ",
    "∇f(x,y,z) = (∂f/∂x, ∂f/∂y, ∂f/∂z)",
    "Corrélation(X,Y) = Cov(X,Y) / (σₓ × σᵧ)",
    "E[Impact] = ∑ pᵢ × Impactᵢ",
    "χ² = ∑((Oᵢ - Eᵢ)² / Eᵢ)",
    "Score(z) = (x - μ) / σ",
    "F(Développement) = ∫∫∫ ρ(x,y,z) dV",
    "λ(Optimal) = argmax{f(λ)}",
    "P(A|B) = P(B|A) × P(A) / P(B)",
  ];

  const etapesCalcul = [
    "Initialisation des paramètres",
    "Analyse des données historiques",
    "Calcul des coefficients de régression",
    "Modélisation de l'impact territorial",
    "Évaluation des indicateurs socio-économiques",
    "Estimation des bénéfices directs",
    "Calcul des effets indirects",
    "Optimisation des prédictions",
    "Validation statistique",
    "Génération des recommandations",
  ];

  const [currentEtape, setCurrentEtape] = useState(0);

  useEffect(() => {
    // Animation des formules
    const formulaInterval = setInterval(() => {
      const newFormula = {
        id: Date.now() + Math.random(),
        text: mathFormulas[Math.floor(Math.random() * mathFormulas.length)],
        x: Math.random() * 100,
        duration: 3 + Math.random() * 2,
        delay: Math.random() * 0.5,
      };

      setFormulas((prev) => {
        const updated = [...prev, newFormula];
        return updated.slice(-15);
      });
    }, 400);

    // Animation de la progression
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + Math.random() * 3;
      });
    }, 100);

    // Animation des étapes
    const etapeInterval = setInterval(() => {
      setCurrentEtape((prev) => {
        if (prev >= etapesCalcul.length - 1) return prev;
        return prev + 1;
      });
    }, 800);

    return () => {
      clearInterval(formulaInterval);
      clearInterval(progressInterval);
      clearInterval(etapeInterval);
    };
  }, []);

  return (
    <div className="relative bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-2xl shadow-2xl overflow-hidden min-h-[700px]">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      {/* Grille de fond */}
      <div className="absolute inset-0 opacity-5">
        <div className="grid grid-cols-12 grid-rows-12 h-full">
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="border border-white/20"></div>
          ))}
        </div>
      </div>

      {/* Formules mathématiques animées */}
      <div className="absolute inset-0 overflow-hidden">
        {formulas.map((formula) => (
          <div
            key={formula.id}
            className="absolute text-cyan-400/40 font-mono text-sm md:text-base whitespace-nowrap animate-slide-up"
            style={{
              left: `${formula.x}%`,
              animationDuration: `${formula.duration}s`,
              animationDelay: `${formula.delay}s`,
              bottom: "-50px",
            }}
          >
            {formula.text}
          </div>
        ))}
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[700px] p-8">
        {/* Icône centrale animée */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-full blur-3xl opacity-50 animate-pulse"></div>
          <div className="relative bg-gradient-to-br from-cyan-500 via-purple-600 to-pink-600 rounded-full p-8 shadow-2xl animate-bounce-slow">
            <div className="relative">
              <Brain className="w-20 h-20 text-white" strokeWidth={2.5} />
              <div className="absolute inset-0 animate-ping opacity-20">
                <Brain className="w-20 h-20 text-white" strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>

        {/* Titre */}
        <div className="text-center mb-8 space-y-3">
          <h2 className="text-4xl font-black text-white drop-shadow-2xl flex items-center justify-center gap-3">
            <Zap
              className="w-10 h-10 text-cyan-400 animate-pulse"
              strokeWidth={2.5}
            />
            Simulation en Cours
            <Zap
              className="w-10 h-10 text-pink-400 animate-pulse"
              strokeWidth={2.5}
            />
          </h2>
          <p className="text-xl text-cyan-200 font-bold drop-shadow-lg">
            Analyse mathématique des impacts territoriaux
          </p>
        </div>

        {/* Barre de progression circulaire */}
        <div className="relative w-56 h-56 mb-8">
          <svg className="transform -rotate-90 w-56 h-56">
            <circle
              cx="112"
              cy="112"
              r="100"
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-white/10"
            />
            <circle
              cx="112"
              cy="112"
              r="100"
              stroke="url(#gradient)"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 100}`}
              strokeDashoffset={`${2 * Math.PI * 100 * (1 - progress / 100)}`}
              className="transition-all duration-300"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl font-black text-white drop-shadow-2xl">
                {Math.round(progress)}%
              </div>
              <div className="text-sm text-cyan-200 font-bold mt-2">
                Progression
              </div>
            </div>
          </div>
        </div>

        {/* Étape en cours */}
        <div className="relative w-full max-w-2xl">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-40"></div>

          <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl shadow-lg">
                  <span className="text-sm font-black text-white">
                    Étape {currentEtape + 1}/{etapesCalcul.length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {etapesCalcul.map((etape, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
                      index === currentEtape
                        ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 scale-105 border-2 border-cyan-400/50"
                        : index < currentEtape
                          ? "opacity-50 bg-white/5"
                          : "opacity-30 bg-white/5"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full shadow-lg ${
                        index < currentEtape
                          ? "bg-emerald-500"
                          : index === currentEtape
                            ? "bg-cyan-400 animate-pulse"
                            : "bg-slate-600"
                      }`}
                    ></div>
                    <span
                      className={`text-sm font-semibold ${
                        index === currentEtape
                          ? "text-cyan-200"
                          : "text-slate-400"
                      }`}
                    >
                      {etape}
                    </span>
                    {index < currentEtape && (
                      <span className="ml-auto text-emerald-500 text-lg font-bold">
                        ✓
                      </span>
                    )}
                    {index === currentEtape && (
                      <div className="ml-auto w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Indicateurs techniques */}
        <div className="grid grid-cols-3 gap-4 mt-8 w-full max-w-2xl">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-40 group-hover:opacity-60 transition"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border border-white/10 text-center">
              <div className="text-xs font-bold text-cyan-200 mb-2">
                Variables
              </div>
              <div className="text-3xl font-black text-white">
                {Math.floor(Math.random() * 50) + 20}
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur opacity-40 group-hover:opacity-60 transition"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border border-white/10 text-center">
              <div className="text-xs font-bold text-purple-200 mb-2">
                Calculs
              </div>
              <div className="text-3xl font-black text-white">
                {Math.floor(progress * 157)}
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 to-red-500 rounded-xl blur opacity-40 group-hover:opacity-60 transition"></div>
            <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border border-white/10 text-center">
              <div className="text-xs font-bold text-pink-200 mb-2">
                Précision
              </div>
              <div className="text-3xl font-black text-white">
                {(95 + Math.random() * 4).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Effet de particules en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
            }}
          ></div>
        ))}
      </div>

      <style>
        {`
        @keyframes slide-up {
          from {
            transform: translateY(700px);
            opacity: 0;
          }
          10% {
            opacity: 0.6;
          }
          90% {
            opacity: 0.6;
          }
          to {
            transform: translateY(-100px);
            opacity: 0;
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-15px) scale(1.05);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.5;
          }
          50% {
            transform: translateY(-120px) translateX(60px);
            opacity: 1;
          }
          90% {
            opacity: 0.5;
          }
        }

        .animate-slide-up {
          animation: slide-up linear infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-float {
          animation: float linear infinite;
        }
        `}
      </style>
    </div>
  );
};

export default AnimationMath;
