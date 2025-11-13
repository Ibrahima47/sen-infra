import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import Cartographie from './components/Cartographie';
import Predictif from './components/Predictif';
import Projets from './components/Projets';
import Territoire from './components/Territoire';
import SimulationImpact from './components/SimulationImpact';
import { generateInfrastructureData } from './data/mockData';
import { fetchDashboardData } from './services/api';

/**
 * Composant principal de l'application SENInfra
 * Gère la navigation et l'état global
 */
const App = () => {
  // État pour l'onglet actif
  const [activeTab, setActiveTab] = useState('dashboard');
  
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
        await new Promise(resolve => setTimeout(resolve, 500));
        
        try {
          const apiData = await fetchDashboardData();
          setData(apiData);
        } catch (apiError) {
          console.warn('API dashboard indisponible, utilisation des mocks', apiError);
          const mockData = generateInfrastructureData();
          setData(mockData);
        }
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
        setError('Impossible de charger les données');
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Gestionnaire de rafraîchissement des données
   */
  const handleRefresh = async () => {
    try {
      setLoading(true);
      
      try {
        const apiData = await fetchDashboardData();
        setData(apiData);
      } catch (apiError) {
        console.warn('API dashboard indisponible, fallback mocks', apiError);
        const mockData = generateInfrastructureData();
        setData(mockData);
      }
      
      // Notification de succès (optionnel)
      console.log('Données rafraîchies avec succès');
    } catch (err) {
      console.error('Erreur lors du rafraîchissement:', err);
      setError('Impossible de rafraîchir les données');
    } finally {
      setLoading(false);
    }
  };

  // Affichage du loader pendant le chargement initial
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-blue-600"></span>
          <p className="mt-4 text-slate-600 font-medium">Chargement de SENInfra...</p>
        </div>
      </div>
    );
  }

  // Affichage d'une erreur si le chargement a échoué
  if (error && !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="card bg-white shadow-xl max-w-md">
          <div className="card-body text-center">
            <div className="text-red-600 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800">Erreur de chargement</h3>
            <p className="text-slate-600 mt-2">{error}</p>
            <div className="card-actions justify-center mt-6">
              <button 
                onClick={() => window.location.reload()} 
                className="btn btn-primary"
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100" data-theme="light">
      {/* En-tête de l'application */}
      <Header />
      
      {/* Barre de navigation */}
      <Navigation activeTab={activeTab} setActiveTab={handleTabChange} />
      
      {/* Contenu principal */}
      <main className="container mx-auto px-6 py-8 min-h-screen">
        {/* Indicateur de chargement lors du rafraîchissement */}
        {loading && data && (
          <div className="alert alert-info shadow-lg mb-6">
            <span className="loading loading-spinner"></span>
            <span>Rafraîchissement des données...</span>
          </div>
        )}

        {/* Affichage conditionnel des modules selon l'onglet actif */}
        <div className="animate-fade-in">
          {activeTab === 'dashboard' && <Dashboard data={data} onRefresh={handleRefresh} />}
          {activeTab === 'carte' && <Cartographie />}
          {activeTab === 'predictif' && <Predictif data={data} onRefresh={handleRefresh} />}
          {activeTab === 'projets' && <Projets data={data} onRefresh={handleRefresh} />}
          {activeTab === 'territoire' && <Territoire data={data} onRefresh={handleRefresh} />}
          {activeTab === 'simulation' && <SimulationImpact />}
        </div>
      </main>

      {/* Pied de page */}
      <Footer />
    </div>
  );
};

export default App;
