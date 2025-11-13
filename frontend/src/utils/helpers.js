/**
 * Fonctions utilitaires pour SENInfra
 */

/**
 * Formate un nombre avec des séparateurs de milliers
 */
export const formatNumber = (num) => {
  return new Intl.NumberFormat('fr-FR').format(num);
};

/**
 * Formate une devise (FCFA)
 */
export const formatCurrency = (amount) => {
  return `${formatNumber(amount)} FCFA`;
};

/**
 * Formate une date au format français
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
};

/**
 * Détermine la classe CSS en fonction du niveau de risque
 */
export const getRiskClass = (risque) => {
  if (risque < 30) return 'success';
  if (risque < 70) return 'warning';
  return 'error';
};

/**
 * Détermine la couleur en fonction du niveau de risque
 */
export const getRiskColor = (risque) => {
  if (risque < 30) return '#10b981';
  if (risque < 70) return '#f59e0b';
  return '#ef4444';
};

/**
 * Obtient la classe badge pour l'état
 */
export const getEtatBadgeClass = (etat) => {
  const classes = {
    'Bon': 'badge-success',
    'Moyen': 'badge-warning',
    'Critique': 'badge-error'
  };
  return classes[etat] || 'badge-info';
};

/**
 * Obtient la classe badge pour la priorité
 */
export const getPrioriteBadgeClass = (priorite) => {
  const classes = {
    'Basse': 'badge-success',
    'Moyenne': 'badge-warning',
    'Haute': 'badge-error',
    'Urgente': 'badge-error'
  };
  return classes[priorite] || 'badge-info';
};

/**
 * Obtient la classe badge pour le statut de projet
 */
export const getStatutBadgeClass = (statut) => {
  const classes = {
    'En avance': 'badge-success',
    'En cours': 'badge-info',
    'En retard': 'badge-error',
    'Terminé': 'badge-success',
    'En pause': 'badge-warning'
  };
  return classes[statut] || 'badge-info';
};

/**
 * Calcule le pourcentage d'utilisation du budget
 */
export const calculateBudgetUsage = (depense, budget) => {
  return Math.round((depense / budget) * 100);
};

/**
 * Tronque un texte avec ellipse
 */
export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Génère une couleur aléatoire pour les graphiques
 */
export const getRandomColor = () => {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  return colors[Math.floor(Math.random() * colors.length)];
};

/**
 * Calcule le temps restant jusqu'à une date
 */
export const getTimeRemaining = (endDate) => {
  const now = new Date();
  const end = new Date(endDate);
  const diffTime = end - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) return `En retard de ${Math.abs(diffDays)} jours`;
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Demain";
  return `Dans ${diffDays} jours`;
};

/**
 * Détermine si une infrastructure nécessite une intervention urgente
 */
export const needsUrgentIntervention = (risque, lastInspection) => {
  const daysSinceInspection = Math.floor(
    (new Date() - new Date(lastInspection)) / (1000 * 60 * 60 * 24)
  );
  return risque > 70 || daysSinceInspection > 180;
};

/**
 * Calcule la progression d'un projet
 */
export const getProjectProgress = (avancement) => {
  if (avancement < 25) return { label: 'Début', color: 'info' };
  if (avancement < 50) return { label: 'En cours', color: 'warning' };
  if (avancement < 75) return { label: 'Avancé', color: 'primary' };
  if (avancement < 100) return { label: 'Presque terminé', color: 'success' };
  return { label: 'Terminé', color: 'success' };
};

/**
 * Valide un formulaire d'infrastructure
 */
export const validateInfrastructure = (data) => {
  const errors = {};
  
  if (!data.name || data.name.trim() === '') {
    errors.name = 'Le nom est requis';
  }
  
  if (!data.type) {
    errors.type = 'Le type est requis';
  }
  
  if (data.risque < 0 || data.risque > 100) {
    errors.risque = 'Le risque doit être entre 0 et 100';
  }
  
  if (data.longueur < 0) {
    errors.longueur = 'La longueur doit être positive';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Exporte des données en CSV
 */
export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(header => row[header]).join(','))
  ].join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Debounce une fonction
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};