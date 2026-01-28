import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Dashboard from "./components/Dashboard";
import Cartographie from "./components/Cartographie";
import Predictif from "./components/Predictif";
import Projets from "./components/Projets";
import Territoire from "./components/Territoire";
import SimulationImpact from "./components/SimulationImpact";
import { generateInfrastructureData } from "./data/mockData";
import { fetchInfrastructures } from "./services/api";
import ChatbotWidget from "./components/ChatbotWidget";

/**
 * Composant principal de l'application SENInfra
 * Gère la navigation et l'état global
 */
const App = () => {
  // État pour l'onglet actif
  const [activeTab, setActiveTab] = useState("dashboard");

  // État pour les données
  const [data, setData] = useState(null);

  // État de chargement
  const [loading, setLoading] = useState(true);

  // État d'erreur
  const [error, setError] = useState(null);

  /**
   * Effet pour charger les données au montage du composant
   * En production, ceci sera remplacé par des appels API réels
   */
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Simuler un délai de chargement (retirer en production)
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Charger les données mockées puis les enrichir avec les données réelles
        const mockData = generateInfrastructureData();

        let infraCount = null;
        try {
          const infrastructures = await fetchInfrastructures({ limit: 1000 });
          infraCount = Array.isArray(infrastructures)
            ? infrastructures.length
            : null;
        } catch (apiErr) {
          console.warn("API infrastructures indisponible, usage des mocks:", apiErr);
        }

        setData({
          ...mockData,
          stats: {
            ...mockData.stats,
            totalInfra: infraCount ?? mockData.stats.totalInfra,
          },
        });
        setError(null);
      } catch (err) {
        console.error("Erreur lors du chargement des données:", err);
        setError("Impossible de charger les données");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  /**
   * Gestionnaire de changement d'onglet
   * @param {string} tab - Identifiant du nouvel onglet
   */
  const handleTabChange = (tab) => {
    setActiveTab(tab);

    // Scroll vers le haut lors du changement d'onglet
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /**
   * Gestionnaire de rafraîchissement des données
   */
  const handleRefresh = async () => {
    try {
      setLoading(true);

      // TODO: Appel API réel pour rafraîchir
      const mockData = generateInfrastructureData();
      setData(mockData);

      // Notification de succès (optionnel)
      console.log("Données rafraîchies avec succès");
    } catch (err) {
      console.error("Erreur lors du rafraîchissement:", err);
      setError("Impossible de rafraîchir les données");
    } finally {
      setLoading(false);
    }
  };

  // Affichage du loader pendant le chargement initial
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center space-y-6">
          {/* Animated logo */}
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full blur-2xl opacity-50 animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full p-6 shadow-2xl animate-bounce">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
          </div>

          {/* Loading text */}
          <div className="space-y-3">
            <h3 className="text-2xl font-black text-white">
              Chargement de SENInfra
            </h3>
            <p className="text-slate-400 font-medium">
              Préparation de vos données...
            </p>
          </div>

          {/* Loading bar */}
          <div className="w-64 h-2 bg-slate-700 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-[loading_1.5s_ease-in-out_infinite]"></div>
          </div>
        </div>
      </div>
    );
  }

  // Affichage d'une erreur si le chargement a échoué
  if (error && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="relative max-w-md w-full mx-4">
          {/* Glow effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl blur-xl opacity-50"></div>

          <div className="relative bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
            <div className="p-8 text-center space-y-6">
              {/* Error icon */}
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center shadow-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>

              {/* Error message */}
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white">
                  Erreur de chargement
                </h3>
                <p className="text-slate-400 font-medium">{error}</p>
              </div>

              {/* Action button */}
              <button
                onClick={() => window.location.reload()}
                className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-emerald-500/50"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100">
      {/* En-tête de l'application */}
      <Header />

      {/* Barre de navigation */}
      <Navigation activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Contenu principal */}
      <main className="container mx-auto px-6 py-8 min-h-screen">
        {/* Indicateur de chargement lors du rafraîchissement */}
        {loading && data && (
          <div className="fixed top-24 right-6 z-50 animate-slide-in-right">
            <div className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center animate-spin">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Rafraîchissement
                </p>
                <p className="text-xs text-slate-500">
                  Mise à jour des données...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Affichage conditionnel des modules selon l'onglet actif */}
        <div className="animate-fade-in">
          {activeTab === "dashboard" && (
            <Dashboard data={data} onRefresh={handleRefresh} />
          )}
          {activeTab === "carte" && <Cartographie />}
          {activeTab === "predictif" && (
            <Predictif data={data} onRefresh={handleRefresh} />
          )}
          {activeTab === "projets" && (
            <Projets data={data} onRefresh={handleRefresh} />
          )}
          {activeTab === "territoire" && (
            <Territoire data={data} onRefresh={handleRefresh} />
          )}
          {activeTab === "simulation" && <SimulationImpact />}
        </div>
      </main>

      {/* Pied de page */}
      <Footer />

      <ChatbotWidget />
    </div>
  );
};

export default App;
