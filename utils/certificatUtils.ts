// utils/certificatUtils.ts
import Swal from 'sweetalert2';

// Validation du formulaire
export const validateCertificatForm = (
  nomPere: string,
  nomMere: string,
  quantite: number
) => {
  if (!nomPere || nomPere.trim() === '') {
    return { 
      isValid: false, 
      error: 'Le nom du père est obligatoire.' 
    };
  }

  if (!nomMere || nomMere.trim() === '') {
    return { 
      isValid: false, 
      error: 'Le nom de la mère est obligatoire.' 
    };
  }

  if (!quantite || quantite < 1 || quantite > 10) {
    return { 
      isValid: false, 
      error: 'Le nombre d\'exemplaires doit être entre 1 et 10.' 
    };
  }

  return { isValid: true };
};

// Préparation des données pour l'API
export const prepareCertificatData = (
  nomPere: string,
  nomMere: string,
  quantite: number
) => {
  return {
    nom_pere: nomPere.trim(),
    nom_mere: nomMere.trim(),
    quantite: quantite
  };
};

// Gestion de la quantité
export const updateQuantite = (current: number, delta: number) => {
  const newValue = current + delta;
  return Math.max(1, Math.min(10, newValue));
};

// Formatage du nom complet
export const getFullName = (profile: any) => {
  if (!profile) return '';
  
  // Vérifier si le profil a directement nom et prenoms
  if (profile.nom && profile.prenoms) {
    return `${profile.nom} ${profile.prenoms}`.trim();
  }
  
  // Vérifier si le profil a first_name et last_name
  if (profile.first_name && profile.last_name) {
    return `${profile.first_name} ${profile.last_name}`.trim();
  }
  
  // Vérifier si le profil a user.nom et user.prenoms
  if (profile.user?.nom && profile.user?.prenoms) {
    return `${profile.user.nom} ${profile.user.prenoms}`.trim();
  }
  
  return '';
};

// Vérification de l'authentification
export const checkAuthentication = (user: any) => {
  return !!user && user.role === 'etudiant';
};

// Vérification de la session
export const checkSession = () => {
  if (typeof window === 'undefined') return true;
  
  const token = localStorage.getItem('access_token');
  if (!token) return false;

  try {
    // Vérifier l'expiration du token (simplifié)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // Convertir en millisecondes
    return Date.now() < exp;
  } catch {
    return false;
  }
};

// Gestion des erreurs API
export const handleApiError = (error: any) => {
  console.error('API Error:', error);

  // Erreur réseau
  if (!error.response) {
    return 'Erreur de connexion. Veuillez vérifier votre connexion internet.';
  }

  // Erreurs spécifiques par code de statut
  const status = error.response?.status;
  const data = error.response?.data;

  switch (status) {
    case 400:
      if (data.nom_pere) return `Nom du père: ${data.nom_pere}`;
      if (data.nom_mere) return `Nom de la mère: ${data.nom_mere}`;
      if (data.quantite) return `Quantité: ${data.quantite}`;
      if (data.erreur) return data.erreur;
      return 'Données invalides. Veuillez vérifier les informations saisies.';

    case 401:
      return 'Session expirée. Veuillez vous reconnecter.';

    case 403:
      return 'Accès interdit. Vous n\'avez pas les permissions nécessaires.';

    case 404:
      return 'Ressource non trouvée.';

    case 409:
      return 'Un certificat similaire existe déjà.';

    case 422:
      if (data.detail) return data.detail;
      return 'Erreur de validation des données.';

    case 429:
      return 'Trop de tentatives. Veuillez réessayer plus tard.';

    case 500:
    case 502:
    case 503:
    case 504:
      return 'Erreur serveur. Veuillez réessayer plus tard.';

    default:
      return data?.erreur || data?.detail || `Erreur ${status}: ${data?.message || 'Une erreur est survenue'}`;
  }
};

// Formatage de date
export const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
};

// Formatage de date simple
export const formatSimpleDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  } catch {
    return dateString;
  }
};

// Récupération du statut
export const getStatutLabel = (statut: string) => {
  const statuts: Record<string, string> = {
    'en_attente': 'En attente',
    'en_cours': 'En cours de traitement',
    'pret': 'Prêt à retirer',
    'retire': 'Retiré',
    'rejete': 'Rejeté'
  };
  return statuts[statut] || statut;
};

// Classes CSS pour les statuts
export const getStatutClasses = (statut: string) => {
  const classes: Record<string, string> = {
    'en_attente': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    'en_cours': 'bg-blue-100 text-blue-800 border border-blue-200',
    'pret': 'bg-green-100 text-green-800 border border-green-200',
    'retire': 'bg-gray-100 text-gray-800 border border-gray-200',
    'rejete': 'bg-red-100 text-red-800 border border-red-200'
  };
  return classes[statut] || 'bg-gray-100 text-gray-800';
};

// ============================================================================
// FONCTIONS SWEETALERT2
// ============================================================================

/**
 * Affiche une erreur de validation avec SweetAlert2
 */
export const afficherErreurValidation = (erreur: string): void => {
  Swal.fire({
    icon: 'warning',
    title: 'Validation',
    text: erreur,
    confirmButtonText: 'Compris',
    confirmButtonColor: '#f59e0b',
    showCloseButton: true
  });
};

/**
 * Affiche le succès de création de certificat avec SweetAlert2
 */
export const afficherSucces = (data: {
  numero?: string;
  quantite: number;
  message?: string;
}, router: any): void => {
  Swal.fire({
    icon: 'success',
    title: 'Demande créée avec succès !',
    html: `
      <div style="text-align: left; padding: 10px;">
        ${data.numero ? `<p style="margin: 8px 0;"><strong>Numéro:</strong> ${data.numero}</p>` : ''}
        <p style="margin: 8px 0;"><strong>Type:</strong> Certificat de scolarité</p>
        <p style="margin: 8px 0;"><strong>Quantité:</strong> ${data.quantite} exemplaire(s)</p>
        <p style="margin: 8px 0;"><strong>Statut:</strong> <span style="color: #f59e0b; font-weight: 600;">En attente de traitement</span></p>
      </div>
    `,
    confirmButtonText: 'Voir mes demandes',
    confirmButtonColor: '#10b981',
    timer: 5000,
    timerProgressBar: true,
    showCloseButton: true,
    allowOutsideClick: false
  }).then(() => {
    router.push('/mes-demandes');
  });
};

/**
 * Affiche une erreur API avec SweetAlert2
 */
export const afficherErreurAPI = (erreur: string): void => {
  Swal.fire({
    icon: 'error',
    title: 'Erreur',
    text: erreur,
    confirmButtonText: 'Fermer',
    confirmButtonColor: '#ef4444',
    showCloseButton: true
  });
};

/**
 * Affiche une erreur d'authentification avec redirection
 */
export const afficherErreurAuthentification = (router: any): void => {
  Swal.fire({
    icon: 'warning',
    title: 'Session expirée',
    text: 'Veuillez vous reconnecter pour continuer',
    confirmButtonText: 'Se reconnecter',
    confirmButtonColor: '#3b82f6',
    allowOutsideClick: false,
    allowEscapeKey: false
  }).then(() => {
    router.push('/login');
  });
};