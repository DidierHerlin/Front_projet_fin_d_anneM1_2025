// lib/mesDemandesController.ts
import { attestationAPI, type Attestation } from './attestationController';
import { certificatAPI, type Certificat } from './certificatController';

// Fonction pour calculer le prix total - PRIX CORRIGÉS
export const calculerPrixTotal = (type: string, quantite?: number): number => {
  if (!quantite || quantite <= 0) return 0;

  const PRIX_PAR_EXEMPLAIRE = {
    releve: 2000,
    attestation: 3000,
    certificat: 2000,
    'fin d\'étude': 3000,
    'apprentissage': 3000
  } as const;

  const prixUnitaire = PRIX_PAR_EXEMPLAIRE[type as keyof typeof PRIX_PAR_EXEMPLAIRE] ?? 3000;
  return prixUnitaire * quantite;
};

// Types
export interface DemandeStorage {
  id: string;
  type_demande: string;
  sous_type?: string | null;
  statut: string;
  created_at: string;
  details: {
    releves?: Array<{ niveau: string }>;
    total?: number;
    quantite?: number;
    [key: string]: any;
  };
}

export interface DemandeReleveAPI {
  id: number;
  id_releve: string;
  date_demande: string;
  etudiant_nom: string;
  immatricule: string;
  statut: string;
  detail_niveaux?: string;
  total_exemplaires?: number;
  annee_universitaire?: number[] | string;
}

export interface DemandeUnifiee {
  id: string;
  type: 'releve' | 'attestation' | 'certificat' | 'fin d\'étude' | 'apprentissage';
  originalType: string;
  numero: string;
  date_demande: string;
  statut: string;
  details: {
    titre: string;
    type_attestation?: string;
    sous_type?: string;
    etudiant_nom?: string;
    immatricule?: string;
    annee_scolaire?: string;
    quantite?: number;
    total_paye?: number;
    prix_unitaire?: number;
    nom_pere?: string;
    nom_mere?: string;
    date_naissance?: string;
    lieu_naissance?: string;
    date_naissance_formatted?: string;
  };
}

export interface StatutBadgeConfig {
  classe: string;
  label: string;
}

// Constantes
export const STATUT_BADGES: Record<string, StatutBadgeConfig> = {
  en_attente: { classe: 'bg-yellow-100 text-yellow-800', label: 'En attente' },
  en_cours: { classe: 'bg-blue-100 text-blue-800', label: 'En cours' },
  pret: { classe: 'bg-green-100 text-green-800', label: 'Prêt à retirer' },
  retire: { classe: 'bg-gray-100 text-gray-800', label: 'Retiré' },
  rejete: { classe: 'bg-red-100 text-red-800', label: 'Rejeté' }
};

export const TYPE_LABELS: Record<string, string> = {
  releve: 'Relevé de notes',
  attestation: 'Attestation',
  certificat: 'Certificat de scolarité',
  'fin d\'étude': 'Attestation de fin d\'étude',
  'apprentissage': 'Attestation d\'apprentissage'
};

// Fonctions utilitaires
export const getStatutBadge = (statut: string): StatutBadgeConfig => {
  return STATUT_BADGES[statut] || STATUT_BADGES.en_attente;
};

export const getTypeDemande = (type: string, sousType: string | null = null): string => {
  const typeLabel = TYPE_LABELS[type] || type;

  if (sousType && type === 'attestation') {
    const sousTypes: Record<string, string> = {
      reussite: 'de réussite',
      findetude: 'de fin d\'étude',
      duree: 'de durée de formation',
      inscription: 'd\'inscription',
      langue: 'de langue française'
    };
    return `${typeLabel} ${sousTypes[sousType] || sousType}`;
  }

  return typeLabel;
};

export const normalizeType = (type: string, sousType?: string): string => {
  if (['releve', 'attestation', 'certificat', 'fin d\'étude', 'apprentissage'].includes(type)) {
    return type;
  }

  if (type === 'attestation' && sousType) {
    if (sousType.includes('fin d\'étude') || sousType === 'findetude') return 'fin d\'étude';
    if (sousType.includes('apprentissage')) return 'apprentissage';
  }

  const typeMapping: Record<string, string> = {
    'fin d\'étude': 'fin d\'étude',
    'apprentissage': 'apprentissage',
    'attestation_fin_etude': 'fin d\'étude',
    'attestation_apprentissage': 'apprentissage',
    'findetude': 'fin d\'étude',
    'attestationfindetude': 'fin d\'étude'
  };

  return typeMapping[type] || type;
};

export const getDisplayTitle = (type: string, sousType?: string): string => {
  if (type === 'fin d\'étude') return TYPE_LABELS['fin d\'étude'] || 'Attestation de fin d\'étude';
  if (type === 'apprentissage') return TYPE_LABELS['apprentissage'] || 'Attestation d\'apprentissage';
  if (type === 'attestation' && sousType) return getTypeDemande(type, sousType);
  return getTypeDemande(type);
};

export const formatDate = (dateString: string): string => {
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

export const formatAnneeScolaire = (annee: string | number[] | undefined): string => {
  if (!annee) return '';
  if (Array.isArray(annee)) return annee.join(', ');
  return String(annee);
};

export const formatMontant = (montant: number): string => {
  return `${montant.toLocaleString()} Ar`;
};

// Chargement de toutes les demandes
export const loadAllDemandes = async (
  getStorageDemandes: () => Promise<DemandeStorage[]>
): Promise<{
  demandesStorage: DemandeStorage[];
  demandesReleves: DemandeReleveAPI[];
  demandesAttestations: Attestation[];
  demandesCertificats: Certificat[];
}> => {
  try {
    console.log('=== DÉBUT CHARGEMENT TOUTES LES DEMANDES ===');

    const dataStorage = await getStorageDemandes();
    console.log(`✅ Demandes storage: ${dataStorage.length}`);

    let dataReleves: DemandeReleveAPI[] = [];
    let dataAttestations: Attestation[] = [];
    let dataCertificats: Certificat[] = [];

    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

    if (!token) {
      console.warn('⚠️ Aucun token trouvé, saut des APIs');
      return { demandesStorage: dataStorage, demandesReleves: [], demandesAttestations: [], demandesCertificats: [] };
    }

    console.log('🔑 Token présent, chargement APIs...');

    // Relevés
    try {
      const response = await fetch('http://127.0.0.1:8000/api/relevenote/mes-demandes/', {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        dataReleves = data.demandes || [];
        console.log(`✅ Relevés: ${dataReleves.length}`);
      }
    } catch (e) {
      console.warn('⚠️ Erreur relevés:', e);
    }

    // Attestations
    try {
      const response = await attestationAPI.getMyAttestations();
      const rawData = response.attestations || response.data || [];
      dataAttestations = Array.isArray(rawData) ? rawData.flat() : [];
      console.log(`✅ Attestations: ${dataAttestations.length}`);
    } catch (e) {
      console.warn('⚠️ Erreur attestations:', e);
    }

    // Certificats
    try {
      const response = await certificatAPI.getMyCertificats();
      if (response && response.success !== false) {
        dataCertificats = response.certificats || response || [];
        console.log(`✅ Certificats: ${dataCertificats.length}`);
      }
    } catch (e) {
      console.warn('⚠️ Erreur certificats:', e);
    }

    return {
      demandesStorage: dataStorage,
      demandesReleves: dataReleves,
      demandesAttestations: dataAttestations,
      demandesCertificats: dataCertificats
    };
  } catch (error) {
    console.error('❌ Erreur fatale loadAllDemandes:', error);
    return { demandesStorage: [], demandesReleves: [], demandesAttestations: [], demandesCertificats: [] };
  }
};

// Unification des demandes
export const unifierDemandes = (
  releves: DemandeReleveAPI[],
  attestations: Attestation[],
  certificats: Certificat[],
  storage: DemandeStorage[]
): DemandeUnifiee[] => {
  const unifiees: DemandeUnifiee[] = [];

  // 1. Relevés - 2000 Ar
  releves.forEach((d, i) => {
    const q = d.total_exemplaires || 1;
    unifiees.push({
      id: `releve-${d.id || i}`,
      type: 'releve',
      originalType: 'releve',
      numero: d.id_releve || `RELEVE-${d.id || i}`,
      date_demande: d.date_demande || new Date().toISOString(),
      statut: d.statut || 'en_attente',
      details: {
        titre: 'Relevé de notes',
        etudiant_nom: d.etudiant_nom || 'Non spécifié',
        immatricule: d.immatricule || 'Non spécifié',
        annee_scolaire: formatAnneeScolaire(d.annee_universitaire),
        quantite: q,
        prix_unitaire: 2000,
        total_paye: calculerPrixTotal('releve', q)
      }
    });
  });

  // 2. Attestations - 3000 Ar (tous types)
  attestations.forEach((d, i) => {
    const typeOrigine = d.type_attestation || d.type_display || 'attestation';
    const normalized = normalizeType(typeOrigine);
    const typeUnifie: DemandeUnifiee['type'] = normalized === 'fin d\'étude' ? 'fin d\'étude' :
                                              normalized === 'apprentissage' ? 'apprentissage' : 'attestation';

    const q = d.quantite || 1;
    const titre = getDisplayTitle(typeUnifie, typeOrigine);

    unifiees.push({
      id: `attestation-${d.id || i}`,
      type: typeUnifie,
      originalType: typeOrigine,
      numero: d.id_attestation || `ATT-${d.id || i}`,
      date_demande: (d as any).date_creation || (d as any).date_demande || new Date().toISOString(),
      statut: d.statut || 'en_attente',
      details: {
        titre,
        type_attestation: typeOrigine,
        annee_scolaire: d.annee_scolaire,
        quantite: q,
        prix_unitaire: 3000,
        total_paye: calculerPrixTotal(typeUnifie, q)
      }
    });
  });

  // 3. Certificats - 2000 Ar
  certificats.forEach((d, i) => {
    const q = d.quantite || 1;
    unifiees.push({
      id: `certificat-${d.id || i}`,
      type: 'certificat',
      originalType: 'certificat',
      numero: d.id_certificat || `CERT-${d.id || i}`,
      date_demande: d.date_demande || new Date().toISOString(),
      statut: d.statut || 'en_attente',
      details: {
        titre: 'Certificat de scolarité',
        etudiant_nom: d.etudiant_nom || 'Non spécifié',
        immatricule: d.immatricule || 'Non spécifié',
        nom_pere: d.nom_pere,
        nom_mere: d.nom_mere,
        quantite: q,
        date_naissance: d.date_naissance,
        lieu_naissance: d.lieu_naissance,
        date_naissance_formatted: d.date_naissance_formatted,
        prix_unitaire: 2000,
        total_paye: calculerPrixTotal('certificat', q)
      }
    });
  });

  // 4. Storage (anciennes demandes)
  storage.forEach((d, i) => {
    let typeUnifie: DemandeUnifiee['type'] = d.type_demande as any;
    if (d.type_demande === 'attestation' && d.sous_type) {
      const norm = normalizeType('attestation', d.sous_type);
      if (norm === 'fin d\'étude') typeUnifie = 'fin d\'étude';
      else if (norm === 'apprentissage') typeUnifie = 'apprentissage';
    }

    const q = d.details?.quantite || 1;

    unifiees.push({
      id: `storage-${d.id || i}`,
      type: typeUnifie,
      originalType: d.type_demande,
      numero: d.id || `STORAGE-${i}`,
      date_demande: d.created_at || new Date().toISOString(),
      statut: d.statut || 'en_attente',
      details: {
        titre: getDisplayTitle(typeUnifie, d.sous_type || undefined),
        sous_type: d.sous_type || undefined,
        quantite: q,
        prix_unitaire: typeUnifie === 'releve' || typeUnifie === 'certificat' ? 2000 : 3000,
        total_paye: calculerPrixTotal(typeUnifie, q)
      }
    });
  });

  // Tri par date décroissante
  return unifiees.sort((a, b) => new Date(b.date_demande).getTime() - new Date(a.date_demande).getTime());
};

// Autres fonctions
export const filtrerDemandes = (
  demandes: DemandeUnifiee[],
  type?: string,
  statut?: string
): DemandeUnifiee[] => {
  let result = [...demandes];
  if (type && type !== '') result = result.filter(d => d.type === type);
  if (statut && statut !== '') result = result.filter(d => d.statut === statut);
  return result;
};

export const validateUser = (user: any, authLoading: boolean, router: any): boolean => {
  if (!authLoading && !user) {
    router.push('/login');
    return false;
  }
  return true;
};

export const getStatistiques = (demandes: DemandeUnifiee[]) => {
  return {
    total: demandes.length,
    parType: {
      releve: demandes.filter(d => d.type === 'releve').length,
      attestation: demandes.filter(d => d.type === 'attestation').length,
      'fin d\'étude': demandes.filter(d => d.type === 'fin d\'étude').length,
      'apprentissage': demandes.filter(d => d.type === 'apprentissage').length,
      certificat: demandes.filter(d => d.type === 'certificat').length
    },
    parStatut: {
      en_attente: demandes.filter(d => d.statut === 'en_attente').length,
      en_cours: demandes.filter(d => d.statut === 'en_cours').length,
      pret: demandes.filter(d => d.statut === 'pret').length,
      retire: demandes.filter(d => d.statut === 'retire').length,
      rejete: demandes.filter(d => d.statut === 'rejete').length
    }
  };
};