import React, { useState } from "react";
import {
  Calculator,
  TrendingUp,
  AlertCircle,
  Zap,
  Target,
  Sparkles,
} from "lucide-react";
import AnimationMath from "./AnimationMath";
import ResultatsSimulation from "./ResultatsSimulation";
import { simulerImpactProjet } from "../services/api";

const NATIONAL_POPULATION = 18_000_000;
const REGION_POPULATION = {
  Dakar: 3_990_000,
  "Thiès": 2_060_000,
  Diourbel: 1_800_000,
  Fatick: 870_000,
  Kaolack: 1_160_000,
  Louga: 1_010_000,
  Matam: 739_000,
  "Saint-Louis": 1_110_000,
  Tambacounda: 950_000,
  Kaffrine: 751_000,
  "Kédougou": 184_000,
  Kolda: 950_000,
  "Sédhiou": 765_000,
  Ziguinchor: 694_000,
};

const clampPercent = (value) => {
  if (value === null || value === undefined) return 0;
  return Math.min(Math.max(value, 0), 99);
};

const clampScoreGlobal = (score) => {
  if (!Number.isFinite(score)) return null;
  return Math.min(Math.max(score, 0), 85);
};

const normalizeResultats = (resultats, region) => {
  const regionPop = REGION_POPULATION[region] || NATIONAL_POPULATION;
  const safePop =
    typeof resultats?.indicateurs_cles?.population_beneficiaire === "number"
      ? Math.min(resultats.indicateurs_cles.population_beneficiaire, regionPop)
      : null;
  const safeJobs =
    typeof resultats?.indicateurs_cles?.emplois_crees === "number"
      ? Math.min(resultats.indicateurs_cles.emplois_crees, 999)
      : null;

  const clampImpact = (impact = {}) => ({
    accessibilite: clampPercent(impact.accessibilite),
    emploi: clampPercent(impact.emploi),
    services: clampPercent(impact.services),
    economie: clampPercent(impact.economie),
  });

  const impact_actuel = clampImpact(resultats?.impact_actuel);
  const impact_previsionnel = clampImpact(resultats?.impact_previsionnel);
  const delta = {
    accessibilite: impact_previsionnel.accessibilite - impact_actuel.accessibilite,
    emploi: impact_previsionnel.emploi - impact_actuel.emploi,
    services: impact_previsionnel.services - impact_actuel.services,
    economie: impact_previsionnel.economie - impact_actuel.economie,
  };

  return {
    ...resultats,
    impact_actuel,
    impact_previsionnel,
    delta,
    indicateurs_cles: {
      ...resultats?.indicateurs_cles,
      population_beneficiaire: safePop,
      emplois_crees: safeJobs,
    },
    score_global: clampScoreGlobal(resultats?.score_global),
  };
};

const SimulationImpact = () => {
  const [formData, setFormData] = useState({
    nom: "",
    type: "",
    region: "",
    budget: "",
    duree: "",
    superficie: "",
  });

  const [isSimulating, setIsSimulating] = useState(false);
  const [resultats, setResultats] = useState(null);
  const [error, setError] = useState(null);

  const typesInfrastructure = [
    { value: "route", label: "Route", icon: "🛣️" },
    { value: "pont", label: "Pont", icon: "🌉" },
    { value: "autoroute", label: "Autoroute", icon: "🛤️" },
    { value: "port", label: "Port", icon: "⚓" },
    { value: "aeroport", label: "Aéroport", icon: "✈️" },
    { value: "gare", label: "Gare", icon: "🚉" },
    { value: "barrage", label: "Barrage", icon: "🏗️" },
  ];

  const regions = [
    "Dakar",
    "Thiès",
    "Diourbel",
    "Fatick",
    "Kaolack",
    "Louga",
    "Matam",
    "Saint-Louis",
    "Tambacounda",
    "Kaffrine",
    "Kédougou",
    "Kolda",
    "Sédhiou",
    "Ziguinchor",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSimulating(true);
    setResultats(null);

    try {
      // Validation des champs
      if (
        !formData.nom ||
        !formData.type ||
        !formData.region ||
        !formData.budget ||
        !formData.duree ||
        !formData.superficie
      ) {
        throw new Error("Tous les champs sont requis");
      }

      // Conversion des données numériques
      const dataToSend = {
        nom: formData.nom,
        type: formData.type,
        region: formData.region,
        budget: parseFloat(formData.budget),
        duree: parseInt(formData.duree),
        superficie: parseFloat(formData.superficie),
      };

      // Appel API
      const response = await simulerImpactProjet(dataToSend);

      // Simulation du délai pour montrer l'animation (minimum 3 secondes)
      await new Promise((resolve) => setTimeout(resolve, 3000));

      setResultats(normalizeResultats(response, dataToSend.region));
    } catch (err) {
      setError(err.message || "Une erreur est survenue lors de la simulation");
    } finally {
      setIsSimulating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: "",
      type: "",
      region: "",
      budget: "",
      duree: "",
      superficie: "",
    });
    setResultats(null);
    setError(null);
  };

  return (
    <div className="space-y-8">
      {/* Header Section with Gradient */}
      <div className="relative bg-gradient-to-r from-cyan-900 via-blue-800 to-indigo-900 text-white shadow-2xl overflow-hidden rounded-2xl">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="relative px-4 sm:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            
            {/* Icône */}
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 bg-cyan-500 rounded-2xl blur-xl opacity-50"></div>
              <div className="relative bg-gradient-to-br from-cyan-500 to-blue-600 p-3 sm:p-4 rounded-2xl shadow-2xl flex items-center justify-center">
                <Calculator className="w-6 h-6 sm:w-8 sm:h-8 text-white" strokeWidth={2.5} />
              </div>
            </div>

            {/* Texte */}
            <div className="space-y-1 w-full">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight drop-shadow-lg break-words">
                Simulation d'Impact de Projet
              </h1>
              <p className="text-xs sm:text-sm text-cyan-200 font-medium flex items-center gap-2 break-words">
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                Analysez l'impact potentiel d'un nouveau projet d'infrastructure
              </p>
            </div>

          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
      </div>

      {isSimulating ? (
        <AnimationMath />
      ) : resultats ? (
        <ResultatsSimulation resultats={resultats} onReset={resetForm} />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Formulaire */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

            <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-cyan-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg">
                    <TrendingUp
                      className="w-5 h-5 text-white"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Informations du Projet
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Complétez tous les champs requis
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Nom du projet */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Nom du Projet
                    </label>
                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                      placeholder="Ex: Pont de Fatick"
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    />
                  </div>

                  {/* Type d'infrastructure */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Type d'Infrastructure
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    >
                      <option value="">Sélectionnez un type</option>
                      {typesInfrastructure.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Région */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Région
                    </label>
                    <select
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    >
                      <option value="">Sélectionnez une région</option>
                      {regions.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Budget (millions FCFA)
                    </label>
                    <input
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      placeholder="Ex: 5000"
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    />
                  </div>

                  {/* Durée */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Durée (mois)
                    </label>
                    <input
                      type="number"
                      name="duree"
                      value={formData.duree}
                      onChange={handleChange}
                      placeholder="Ex: 24"
                      min="1"
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    />
                  </div>

                  {/* Superficie */}
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-2">
                      Superficie/Taille (km ou m²)
                    </label>
                    <input
                      type="number"
                      name="superficie"
                      value={formData.superficie}
                      onChange={handleChange}
                      placeholder="Ex: 2.5"
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all font-semibold"
                      required
                    />
                  </div>

                  {/* Message d'erreur */}
                  {error && (
                    <div className="bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
                      <AlertCircle
                        className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
                        strokeWidth={2.5}
                      />
                      <p className="text-sm font-semibold text-red-700">
                        {error}
                      </p>
                    </div>
                  )}

                  {/* Boutons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl hover:from-cyan-600 hover:to-blue-700 shadow-lg hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2"
                      disabled={isSimulating}
                    >
                      <Zap className="w-5 h-5" strokeWidth={2.5} />
                      Lancer la Simulation
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-3.5 bg-white border-2 border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all"
                    >
                      Réinitialiser
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Informations et Guide */}
          <div className="space-y-6">
            {/* Guide d'utilisation */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

              <div className="relative bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden hover:shadow-2xl transition-all duration-300">
                <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-lg">
                      <Target
                        className="w-5 h-5 text-white"
                        strokeWidth={2.5}
                      />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Guide d'Utilisation
                    </h3>
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-white to-slate-50/30">
                  <ul className="space-y-3">
                    {[
                      "Remplissez tous les champs du formulaire avec les informations du projet",
                      'Cliquez sur "Lancer la Simulation" pour démarrer l\'analyse',
                      "Observez l'animation pendant le calcul des impacts",
                      "Consultez les résultats détaillés et les recommandations",
                    ].map((text, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 group/item"
                      >
                        <span className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-lg flex items-center justify-center text-sm font-black shadow-lg group-hover/item:scale-110 transition-transform">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-semibold text-slate-700 pt-1">
                          {text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Indicateurs calculés */}
            <div className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>

              <div className="relative bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl shadow-xl border-2 border-purple-200 overflow-hidden hover:shadow-2xl transition-all duration-300">
                <div className="px-6 py-5 border-b-2 border-purple-200 bg-gradient-to-r from-purple-100 to-pink-100">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Sparkles
                      className="w-5 h-5 text-purple-600"
                      strokeWidth={2.5}
                    />
                    Indicateurs Calculés
                  </h3>
                </div>

                <div className="p-6 space-y-4">
                  {[
                    {
                      color: "blue",
                      label: "Accessibilité",
                      desc: "Impact sur la mobilité et les transports",
                    },
                    {
                      color: "emerald",
                      label: "Emploi",
                      desc: "Création d'emplois directs et indirects",
                    },
                    {
                      color: "amber",
                      label: "Services",
                      desc: "Amélioration de l'accès aux services",
                    },
                    {
                      color: "purple",
                      label: "Économie",
                      desc: "Impact économique régional",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-lg transition-all"
                    >
                      <div
                        className={`w-3 h-3 bg-${item.color}-500 rounded-full mt-1.5 shadow-lg`}
                      ></div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-sm">
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Note importante */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-5 shadow-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertCircle
                    className="w-5 h-5 text-white"
                    strokeWidth={2.5}
                  />
                </div>
                <div>
                  <p className="font-bold text-slate-800 mb-1">
                    Note importante
                  </p>
                  <p className="text-sm text-slate-700 font-medium">
                    Les résultats sont basés sur des modèles prédictifs et
                    doivent être considérés comme des estimations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationImpact;
