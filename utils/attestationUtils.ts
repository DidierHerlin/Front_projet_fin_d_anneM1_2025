// utils/attestationUtils.ts
import Swal from 'sweetalert2';
import type { AttestationData } from '@/lib/attestationController';

// Types
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface TypeAttestationConfig {
  id: string;
  label: string;
  prix: number;
  requireAnneeScolaire: boolean;
  showAnneeScolaire: boolean;
  description?: string;
  anneeLabel?: string;
}

// Constantes
export const TYPES_ATTESTATION: TypeAttestationConfig[] = [
  { 
    id: "reussite", 
    label: "Attestation de Réussite", 
    prix: 3000,
    requireAnneeScolaire: false,   // ← Plus d'année demandée
    showAnneeScolaire: false,      // ← Champ caché
    description: "Atteste de la réussite à une année universitaire (sans mention de date)"
  },
  { 
    id: "inscription", 
    label: "Inscription", 
    prix: 3000,
    requireAnneeScolaire: true,
    showAnneeScolaire: true,
    description: "Atteste de l'inscription pour une année universitaire",
    anneeLabel: "Année d'inscription"
  },
  { 
    id: "langue", 
    label: "Langue Française d'Apprentissage", 
    prix: 3000,
    requireAnneeScolaire: false,
    showAnneeScolaire: false,
    description: "Atteste du niveau de français"
  },
  { 
    id: "duree", 
    label: "Durée de Formation", 
    prix: 3000,
    requireAnneeScolaire: true,
    showAnneeScolaire: true,
    description: "Atteste de la durée totale de formation",
    anneeLabel: "Période de formation"
  },
  { 
    id: "fin_l3", 
    label: "Fin d'Études L3", 
    prix: 3000,
    requireAnneeScolaire: true,
    showAnneeScolaire: true,
    description: "Atteste de la fin d'études en Licence 3",
    anneeLabel: "Année de fin d'études"
  },
 { 
    id: "fin_m2", 
    label: "Fin d'Études M2", 
    prix: 3000,
    requireAnneeScolaire: true,
    showAnneeScolaire: true,
    description: "Atteste de la fin d'études en Master 2",
    anneeLabel: "Année de fin d'études"
  },
];

export const QUANTITE_MIN = 1;
export const QUANTITE_MAX = 10;
export const PRIX_UNITAIRE = 3000;

export const STATUT_COLORS = {
  en_attente: 'bg-yellow-100 text-yellow-800',
  en_cours: 'bg-blue-100 text-blue-800',
  pret: 'bg-green-100 text-green-800',
  retire: 'bg-gray-100 text-gray-800',
  rejete: 'bg-red-100 text-red-800',
};

export const STATUT_LABELS = {
  en_attente: 'En attente',
  en_cours: 'En cours',
  pret: 'Prêt à retirer',
  retire: 'Retiré',
  rejete: 'Rejeté',
};

// Validation
export const validateAttestationForm = (
  type_attestation: string,
  annee_scolaire: string,
  quantite: number
): ValidationResult => {
  const errors: Record<string, string> = {};
  const typeConfig = TYPES_ATTESTATION.find(t => t.id === type_attestation);

  // Validation type
  if (!type_attestation) {
    errors.type_attestation = "Veuillez sélectionner un type d'attestation";
  }

  // Validation année scolaire selon le type
  if (typeConfig) {
    if (typeConfig.requireAnneeScolaire && !annee_scolaire) {
      errors.annee_scolaire = `L'année scolaire est obligatoire pour ${typeConfig.label}`;
    }
    
    if (typeConfig.showAnneeScolaire && annee_scolaire) {
      const regex = /^\d{4}[-/]\d{4}$/;
      if (!regex.test(annee_scolaire)) {
        errors.annee_scolaire = "Format invalide. Utilisez : 2024-2025 ou 2024/2025";
      } else {
        const [annee1, annee2] = annee_scolaire.split(/[-/]/).map(Number);
        
        // Validation des années
        if (isNaN(annee1) || isNaN(annee2)) {
          errors.annee_scolaire = "Les années doivent être des nombres";
        } else if (annee2 !== annee1 + 1) {
          errors.annee_scolaire = `Années incohérentes : ${annee2} devrait être ${annee1 + 1}`;
        } else if (annee1 < 2000 || annee1 > 2100) {
          errors.annee_scolaire = `Année hors limites : ${annee1}`;
        }
      }
    }
  }

  // Validation quantité
  if (quantite < QUANTITE_MIN || quantite > QUANTITE_MAX) {
    errors.quantite = `La quantité doit être entre ${QUANTITE_MIN} et ${QUANTITE_MAX}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    fieldErrors: errors,
    error: Object.values(errors)[0]
  };
};

// Formatage
export const formatDate = (dateString: string): string => {
  try {
    return new Date(dateString).toLocaleDateString('fr-FR', {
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

export const formatAnneeScolaire = (annee: string): string => {
  if (!annee) return '';
  return annee.replace('/', '-'); // Normalisation
};

export const getFullName = (profile: any): string => {
  if (profile?.nom_complet) return profile.nom_complet;
  const nom = profile?.nom || '';
  const prenoms = profile?.prenoms || '';
  return `${nom} ${prenoms}`.trim();
};

// Calculs
export const calculerTotal = (quantite: number): number => {
  return quantite * PRIX_UNITAIRE;
};

export const updateQuantite = (current: number, delta: number): number => {
  const newQuantite = current + delta;
  return Math.max(QUANTITE_MIN, Math.min(QUANTITE_MAX, newQuantite));
};

// Gestion de l'année scolaire
export const getCurrentAcademicYear = (): { debut: string, fin: string } => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth(); // 0 = janvier
  
  // Si on est entre septembre et décembre, l'année scolaire est en cours
  if (month >= 8) { // septembre = 8
    return {
      debut: currentYear.toString(),
      fin: (currentYear + 1).toString()
    };
  } else {
    // Sinon, on est dans l'année scolaire précédente
    return {
      debut: (currentYear - 1).toString(),
      fin: currentYear.toString()
    };
  }
};

export const generateAcademicYearOptions = (): Array<{ value: string; label: string }> => {
  const currentYear = new Date().getFullYear();
  const options = [];
  
  // Générer les 10 dernières années scolaires
  for (let i = 10; i >= 0; i--) {
    const debut = currentYear - i;
    const fin = debut + 1;
    const value = `${debut}-${fin}`;
    const label = `Année scolaire ${debut}-${fin}`;
    options.push({ value, label });
  }
  
  return options;
};

export const isValidAcademicYear = (debut: string, fin: string): boolean => {
  const debutNum = parseInt(debut);
  const finNum = parseInt(fin);
  
  return (
    !isNaN(debutNum) &&
    !isNaN(finNum) &&
    finNum === debutNum + 1 &&
    debutNum >= 2000 &&
    debutNum <= 2100
  );
};

// Préparation des données
export const prepareAttestationData = (
  type_attestation: string,
  annee_scolaire: string,
  quantite: number
): AttestationData => {
  const data: AttestationData = {
    type_attestation,
    quantite
  };

  // Nettoyer et formater l'année scolaire
  if (annee_scolaire && annee_scolaire.trim()) {
    const typeConfig = TYPES_ATTESTATION.find(t => t.id === type_attestation);
    
    if (typeConfig?.showAnneeScolaire) {
      const annee = annee_scolaire.trim()
        .replace(/\s+/g, '') // Supprimer les espaces
        .replace(/\/+/g, '-'); // Normaliser les séparateurs
      
      // Valider le format
      const regex = /^\d{4}-\d{4}$/;
      if (regex.test(annee)) {
        data.annee_scolaire = annee;
      }
    }
  }

  // Pour le type "langue", ne pas envoyer d'année scolaire
  if (type_attestation === 'langue') {
    delete data.annee_scolaire;
  }

  return data;
};

// Gestion des erreurs
export const handleApiError = (error: any): string => {
  if (error.erreur) return error.erreur;
  if (error.message) return error.message;
  if (typeof error === 'string') return error;
  
  // Validation Django
  if (typeof error === 'object') {
    const messages = Object.entries(error)
      .map(([field, msg]) => `${field}: ${Array.isArray(msg) ? msg.join(', ') : msg}`)
      .join('\n');
    if (messages) return messages;
  }
  
  return "Une erreur est survenue";
};

// Vérification d'authentification
export const checkAuthentication = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('access_token');
  const user = localStorage.getItem('user_role');
  return !!token && !!user;
};

// Récupération du profil étudiant
export const getStudentProfile = (profile: any) => {
  return {
    nomComplet: getFullName(profile),
    immatricule: profile?.immatricule || profile?.numero_inscription || '',
    filiere: profile?.filiere || '',
    niveau: profile?.niveau || ''
  };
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
 * Affiche le succès de création d'attestation avec SweetAlert2
 */
export const afficherSucces = (data: {
  numero: string;
  type: string;
  anneeScolaire?: string;
  quantite: number;
  total: string;
}, router: any): void => {
  const typeLabel = TYPES_ATTESTATION.find(t => t.id === data.type)?.label || data.type;
  
  Swal.fire({
    icon: 'success',
    title: 'Demande créée avec succès !',
    html: `
      <div style="text-align: left; padding: 10px;">
        <p style="margin: 8px 0;"><strong>Numéro:</strong> ${data.numero}</p>
        <p style="margin: 8px 0;"><strong>Type:</strong> ${typeLabel}</p>
        ${data.anneeScolaire ? `<p style="margin: 8px 0;"><strong>Année:</strong> ${data.anneeScolaire}</p>` : ''}
        <p style="margin: 8px 0;"><strong>Quantité:</strong> ${data.quantite} exemplaire(s)</p>
        <p style="margin: 8px 0;"><strong>Total:</strong> ${data.total} Ar</p>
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