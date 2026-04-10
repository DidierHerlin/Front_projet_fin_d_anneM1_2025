import Swal from 'sweetalert2';

// Types
export interface FormDataItem {
  selected: boolean;
  anneeStart: string;
  anneeEnd: string;
  nombre: string;
}

export interface FormData {
  [key: string]: FormDataItem;
}

export interface DemandeItem {
  niveau: string;
  quantite: number;
}

export interface APIPayload {
  demandes: DemandeItem[];
  annee_universitaire: number[];
}

export interface ValidationResult {
  valide: boolean;
  erreur: string | null;
}

export interface APIResponse {
  numero: string;
  total_exemplaires: number;
  statut: string;
  details?: { [key: string]: string[] };
  erreur?: string;
}

// Constantes
export const PRIX_PAR_RELEVE = 2000;
export const NIVEAUX = ["L1", "L2", "L3", "M1", "M2"] as const;

// Initialisation du formulaire
export const initialiserFormulaire = (): FormData => {
  return NIVEAUX.reduce((acc: FormData, level: string) => {
    acc[level] = { selected: false, anneeStart: "", anneeEnd: "", nombre: "" };
    return acc;
  }, {});
};

// Calcul du total des relevés
export const calculerTotalReleves = (formData: FormData): number => {
  return Object.values(formData).reduce((sum: number, item: FormDataItem) => {
    return sum + (item.selected && item.nombre ? parseInt(item.nombre) || 0 : 0);
  }, 0);
};

// Calcul du prix total
export const calculerPrixTotal = (totalReleves: number): number => {
  return totalReleves * PRIX_PAR_RELEVE;
};

// Validation du formulaire
export const validerFormulaire = (formData: FormData): ValidationResult => {
  const relevesSelectionnes = Object.entries(formData).filter(([_, data]) => data.selected);

  if (relevesSelectionnes.length === 0) {
    return {
      valide: false,
      erreur: "Veuillez sélectionner au moins un niveau de relevé"
    };
  }

  for (const [niveau, data] of relevesSelectionnes) {
    const anneeStart = parseInt(data.anneeStart || "");
    const anneeEnd = parseInt(data.anneeEnd || "");

    if (!anneeStart || !anneeEnd) {
      return {
        valide: false,
        erreur: `Veuillez saisir les années académiques pour ${niveau}`
      };
    }

    if (anneeStart < 2000 || anneeStart > 2100 || anneeEnd < 2000 || anneeEnd > 2100) {
      return {
        valide: false,
        erreur: `Années invalides pour ${niveau}`
      };
    }

    if (!data.nombre || data.nombre.trim() === "") {
      return {
        valide: false,
        erreur: `Veuillez saisir le nombre de relevés pour ${niveau}`
      };
    }

    const nombre = parseInt(data.nombre);
    if (isNaN(nombre) || nombre < 1 || nombre > 10) {
      return {
        valide: false,
        erreur: `Nombre de relevés invalide pour ${niveau}`
      };
    }
  }

  return { valide: true, erreur: null };
};

// Préparation du payload
export const preparerPayload = (formData: FormData): APIPayload => {
  const relevesSelectionnes: DemandeItem[] = Object.entries(formData)
    .filter(([_, data]) => data.selected)
    .map(([niveau, data]) => ({
      niveau: niveau,
      quantite: parseInt(data.nombre)
    }));

  const anneesUniques: number[] = [...new Set(
    Object.values(formData)
      .filter(data => data.selected && data.anneeStart && data.anneeEnd)
      .flatMap(data => [parseInt(data.anneeStart), parseInt(data.anneeEnd)])
  )];

  return {
    demandes: relevesSelectionnes,
    annee_universitaire: anneesUniques
  };
};

// Envoi API
export const envoyerDemandeAPI = async (payload: APIPayload, token: string): Promise<APIResponse> => {
  const response = await fetch('http://127.0.0.1:8000/api/relevenote/creer/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  const data: APIResponse = await response.json();

  if (!response.ok) {
    if (data.details) {
      const erreurs = Object.entries(data.details)
        .map(([champ, messages]) => `${champ}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
        .join('\n');
      throw new Error(erreurs);
    }
    throw new Error(data.erreur || "Erreur lors de l'envoi de la demande");
  }

  return data;
};

// Succès
export const traiterReponseAPI = (data: APIResponse, router: any): void => {
  console.log("✅ Demande créée avec succès:", data);

  Swal.fire({
    icon: 'success',
    title: 'Demande créée avec succès !',
    html: `
      <div style="text-align: left; padding: 10px;">
        <p><strong>Numéro:</strong> ${data.numero}</p>
        <p><strong>Total:</strong> ${data.total_exemplaires} exemplaire(s)</p>
        <p><strong>Statut:</strong> <span style="color:#10b981;font-weight:600;">${data.statut}</span></p>
      </div>
    `,
    confirmButtonText: 'Voir mes demandes',
    confirmButtonColor: '#10b981',
    showCloseButton: true,
  }).then(() => {
    router.push('/mes-demandes');
  });
};

// Erreur API
export const gererErreurAPI = (err: Error): void => {
  console.error("❌ Erreur:", err);

  Swal.fire({
    icon: 'error',
    title: 'Erreur',
    text: err.message || "Erreur lors de l'envoi de la demande",
    confirmButtonText: 'Fermer',
    confirmButtonColor: '#ef4444',
    showCloseButton: true
  });
};

// Erreur validation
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

// Token
export const getToken = (): string | null => localStorage.getItem('access_token');

// Année courante
export const getCurrentYear = (): number => new Date().getFullYear();
