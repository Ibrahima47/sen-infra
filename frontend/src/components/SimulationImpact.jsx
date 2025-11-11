import React, { useState } from 'react';
import { Calculator, TrendingUp, AlertCircle } from 'lucide-react';
import AnimationMath from './AnimationMath';
import ResultatsSimulation from './ResultatsSimulation';
import { simulerImpactProjet } from '../services/api';

const SimulationImpact = () => {
  const [formData, setFormData] = useState({
    nom: '',
    type: '',
    region: '',
    budget: '',
    duree: '',
    superficie: ''
  });

  const [isSimulating, setIsSimulating] = useState(false);
  const [resultats, setResultats] = useState(null);
  const [error, setError] = useState(null);

  const typesInfrastructure = [
    { value: 'route', label: 'Route' },
    { value: 'pont', label: 'Pont' },
    { value: 'autoroute', label: 'Autoroute' },
    { value: 'port', label: 'Port' },
    { value: 'aeroport', label: 'Aéroport' },
    { value: 'gare', label: 'Gare' },
    { value: 'barrage', label: 'Barrage' }
  ];

  const regions = [
    'Dakar', 'Thiès', 'Diourbel', 'Fatick', 'Kaolack',
    'Louga', 'Matam', 'Saint-Louis', 'Tambacounda',
    'Kaffrine', 'Kédougou', 'Kolda', 'Sédhiou', 'Ziguinchor'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSimulating(true);
    setResultats(null);

    try {
      // Validation des champs
      if (!formData.nom || !formData.type || !formData.region || !formData.budget || !formData.duree || !formData.superficie) {
        throw new Error('Tous les champs sont requis');
      }

      // Conversion des données numériques
      const dataToSend = {
        nom: formData.nom,
        type: formData.type,
        region: formData.region,
        budget: parseFloat(formData.budget),
        duree: parseInt(formData.duree),
        superficie: parseFloat(formData.superficie)
      };

      // Appel API
      const response = await simulerImpactProjet(dataToSend);

      // Simulation du délai pour montrer l'animation (minimum 3 secondes)
      await new Promise(resolve => setTimeout(resolve, 3000));

      setResultats(response);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la simulation');
    } finally {
      setIsSimulating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      type: '',
      region: '',
      budget: '',
      duree: '',
      superficie: ''
    });
    setResultats(null);
    setError(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center gap-3">
          <Calculator className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Simulation d'Impact de Projet</h2>
            <p className="text-white/90 mt-1">
              Analysez l'impact potentiel d'un nouveau projet d'infrastructure sur les indicateurs territoriaux
            </p>
          </div>
        </div>
      </div>

      {isSimulating ? (
        <AnimationMath />
      ) : resultats ? (
        <ResultatsSimulation resultats={resultats} onReset={resetForm} />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Formulaire */}
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="card-title text-primary flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Informations du Projet
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Nom du projet */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Nom du Projet</span>
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    placeholder="Ex: Pont de Fatick"
                    className="input input-bordered w-full"
                    required
                  />
                </div>

                {/* Type d'infrastructure */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Type d'Infrastructure</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="select select-bordered w-full"
                    required
                  >
                    <option value="">Sélectionnez un type</option>
                    {typesInfrastructure.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Région */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Région</span>
                  </label>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    className="select select-bordered w-full"
                    required
                  >
                    <option value="">Sélectionnez une région</option>
                    {regions.map(region => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Budget */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Budget (millions FCFA)</span>
                  </label>
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    placeholder="Ex: 5000"
                    min="0"
                    step="0.01"
                    className="input input-bordered w-full"
                    required
                  />
                </div>

                {/* Durée */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Durée (mois)</span>
                  </label>
                  <input
                    type="number"
                    name="duree"
                    value={formData.duree}
                    onChange={handleChange}
                    placeholder="Ex: 24"
                    min="1"
                    className="input input-bordered w-full"
                    required
                  />
                </div>

                {/* Superficie */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Superficie/Taille (km ou m²)</span>
                  </label>
                  <input
                    type="number"
                    name="superficie"
                    value={formData.superficie}
                    onChange={handleChange}
                    placeholder="Ex: 2.5"
                    min="0"
                    step="0.01"
                    className="input input-bordered w-full"
                    required
                  />
                </div>

                {/* Message d'erreur */}
                {error && (
                  <div className="alert alert-error">
                    <AlertCircle className="w-5 h-5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Boutons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="btn btn-primary flex-1"
                    disabled={isSimulating}
                  >
                    <Calculator className="w-4 h-4" />
                    Lancer la Simulation
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn btn-outline"
                  >
                    Réinitialiser
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Informations et Guide */}
          <div className="space-y-4">
            {/* Guide d'utilisation */}
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-secondary">Guide d'Utilisation</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="badge badge-primary badge-sm mt-0.5">1</span>
                    <span>Remplissez tous les champs du formulaire avec les informations du projet</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="badge badge-primary badge-sm mt-0.5">2</span>
                    <span>Cliquez sur "Lancer la Simulation" pour démarrer l'analyse</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="badge badge-primary badge-sm mt-0.5">3</span>
                    <span>Observez l'animation pendant le calcul des impacts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="badge badge-primary badge-sm mt-0.5">4</span>
                    <span>Consultez les résultats détaillés et les recommandations</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Indicateurs calculés */}
            <div className="card bg-gradient-to-br from-primary/10 to-secondary/10 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-primary">Indicateurs Calculés</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="font-semibold">Accessibilité</span>
                    <span className="text-xs opacity-70">- Impact sur la mobilité et les transports</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-semibold">Emploi</span>
                    <span className="text-xs opacity-70">- Création d'emplois directs et indirects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                    <span className="font-semibold">Services</span>
                    <span className="text-xs opacity-70">- Amélioration de l'accès aux services</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                    <span className="font-semibold">Économie</span>
                    <span className="text-xs opacity-70">- Impact économique régional</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Note importante */}
            <div className="alert alert-info">
              <AlertCircle className="w-5 h-5" />
              <div className="text-sm">
                <p className="font-semibold">Note importante</p>
                <p>Les résultats sont basés sur des modèles prédictifs et doivent être considérés comme des estimations.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationImpact;
