import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';

const AnimationMath = () => {
  const [formulas, setFormulas] = useState([]);
  const [progress, setProgress] = useState(0);

  // Formules mathématiques liées à l'analyse d'impact
  const mathFormulas = [
    'ΔAccessibilité = β₁(Budget) + β₂(Superficie) + ε',
    'Impact(Emploi) = α × √(Budget × Durée)',
    'Score(Services) = ∫₀ᵗ f(infrastructure) dt',
    'ROI = (Bénéfices - Coûts) / Coûts × 100',
    'ΔÉconomie = ∑ᵢ₌₁ⁿ (Impactᵢ × Pondérationᵢ)',
    'P(Succès) = 1 / (1 + e⁻ᶻ) où z = β₀ + β₁x₁ + β₂x₂',
    'Coefficient = √(∑(xᵢ - x̄)² / (n-1))',
    'Taux(Croissance) = (Vfinal - Vinitial) / Vinitial',
    'Indice = ∏ᵢ₌₁ⁿ (1 + rᵢ)',
    'Variance = E[X²] - (E[X])²',
    'δ(Impact) / δ(Budget) > 0',
    'lim(t→∞) Impact(t) = Impactₘₐₓ',
    '∇f(x,y,z) = (∂f/∂x, ∂f/∂y, ∂f/∂z)',
    'Corrélation(X,Y) = Cov(X,Y) / (σₓ × σᵧ)',
    'E[Impact] = ∑ pᵢ × Impactᵢ',
    'χ² = ∑((Oᵢ - Eᵢ)² / Eᵢ)',
    'Score(z) = (x - μ) / σ',
    'F(Développement) = ∫∫∫ ρ(x,y,z) dV',
    'λ(Optimal) = argmax{f(λ)}',
    'P(A|B) = P(B|A) × P(A) / P(B)'
  ];

  const etapesCalcul = [
    'Initialisation des paramètres',
    'Analyse des données historiques',
    'Calcul des coefficients de régression',
    'Modélisation de l\'impact territorial',
    'Évaluation des indicateurs socio-économiques',
    'Estimation des bénéfices directs',
    'Calcul des effets indirects',
    'Optimisation des prédictions',
    'Validation statistique',
    'Génération des recommandations'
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
        delay: Math.random() * 0.5
      };

      setFormulas(prev => {
        const updated = [...prev, newFormula];
        // Garder seulement les 15 dernières formules
        return updated.slice(-15);
      });
    }, 400);

    // Animation de la progression
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 100;
        return prev + Math.random() * 3;
      });
    }, 100);

    // Animation des étapes
    const etapeInterval = setInterval(() => {
      setCurrentEtape(prev => {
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
    <div className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-lg shadow-2xl overflow-hidden min-h-[600px] animate-fade-in">
      {/* Grille de fond */}
      <div className="absolute inset-0 opacity-10">
        <div className="grid grid-cols-12 grid-rows-12 h-full">
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="border border-primary/20"></div>
          ))}
        </div>
      </div>

      {/* Formules mathématiques animées */}
      <div className="absolute inset-0 overflow-hidden">
        {formulas.map((formula) => (
          <div
            key={formula.id}
            className="absolute text-primary/40 font-mono text-sm md:text-base whitespace-nowrap animate-slide-up"
            style={{
              left: `${formula.x}%`,
              animationDuration: `${formula.duration}s`,
              animationDelay: `${formula.delay}s`,
              bottom: '-50px'
            }}
          >
            {formula.text}
          </div>
        ))}
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[600px] p-8">
        {/* Icône centrale animée */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative bg-gradient-to-br from-primary to-secondary rounded-full p-8 shadow-2xl animate-bounce-slow">
            <Activity className="w-16 h-16 text-white animate-pulse" />
          </div>
        </div>

        {/* Titre */}
        <h2 className="text-3xl font-bold text-primary mb-2 text-center">
          Simulation en Cours
        </h2>
        <p className="text-lg text-base-content/70 mb-8 text-center">
          Analyse mathématique des impacts territoriaux
        </p>

        {/* Barre de progression circulaire */}
        <div className="relative w-48 h-48 mb-8">
          <svg className="transform -rotate-90 w-48 h-48">
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-base-300"
            />
            <circle
              cx="96"
              cy="96"
              r="88"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 88}`}
              strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress / 100)}`}
              className="text-primary transition-all duration-300"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">
                {Math.round(progress)}%
              </div>
              <div className="text-sm text-base-content/60">Progression</div>
            </div>
          </div>
        </div>

        {/* Étape en cours */}
        <div className="card bg-base-100/80 backdrop-blur-sm shadow-xl w-full max-w-2xl">
          <div className="card-body">
            <div className="flex items-center gap-3 mb-4">
              <div className="badge badge-primary badge-lg">
                Étape {currentEtape + 1}/{etapesCalcul.length}
              </div>
            </div>

            <div className="space-y-2">
              {etapesCalcul.map((etape, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-2 rounded transition-all duration-300 ${
                    index === currentEtape
                      ? 'bg-primary/10 scale-105'
                      : index < currentEtape
                      ? 'opacity-50'
                      : 'opacity-30'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full ${
                    index < currentEtape
                      ? 'bg-success'
                      : index === currentEtape
                      ? 'bg-primary animate-pulse'
                      : 'bg-base-300'
                  }`}></div>
                  <span className={`text-sm ${
                    index === currentEtape ? 'font-semibold text-primary' : ''
                  }`}>
                    {etape}
                  </span>
                  {index < currentEtape && (
                    <span className="ml-auto text-success text-xs">✓</span>
                  )}
                  {index === currentEtape && (
                    <span className="ml-auto loading loading-spinner loading-xs text-primary"></span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Indicateurs techniques */}
        <div className="grid grid-cols-3 gap-4 mt-6 w-full max-w-2xl">
          <div className="stat bg-base-100/80 backdrop-blur-sm rounded-lg shadow text-center">
            <div className="stat-title text-xs">Variables</div>
            <div className="stat-value text-2xl text-primary">{Math.floor(Math.random() * 50) + 20}</div>
          </div>
          <div className="stat bg-base-100/80 backdrop-blur-sm rounded-lg shadow text-center">
            <div className="stat-title text-xs">Calculs</div>
            <div className="stat-value text-2xl text-secondary">
              {Math.floor(progress * 157)}
            </div>
          </div>
          <div className="stat bg-base-100/80 backdrop-blur-sm rounded-lg shadow text-center">
            <div className="stat-title text-xs">Précision</div>
            <div className="stat-value text-2xl text-accent">
              {(95 + Math.random() * 4).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Effet de particules en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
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
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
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
            transform: translateY(-100px) translateX(50px);
            opacity: 0.8;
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