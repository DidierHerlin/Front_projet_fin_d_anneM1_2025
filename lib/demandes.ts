import { storageService, type Demande } from './storage';
import { getCurrentUser } from './auth';

// URL de l'API - Utiliser 127.0.0.1 pour correspondre aux endpoints existants
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

// ============================================
// FONCTION UTILITAIRE POUR RÉCUPÉRER L'UTILISATEUR
// ============================================

/**
 * Récupère l'utilisateur depuis le localStorage en fallback
 */
function getUserFromLocalStorage() {
  if (typeof window === 'undefined') return null;
  
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    const user = JSON.parse(userStr);
    return user;
  } catch (error) {
    console.error('Erreur lors de la lecture du user depuis localStorage:', error);
    return null;
  }
}

/**
 * Récupère l'utilisateur de manière sécurisée
 */
async function getSafeCurrentUser() {
  try {
    const user = await getCurrentUser();
    if (user) return user;
  } catch (error) {
    console.warn('getCurrentUser() a échoué, tentative depuis localStorage:', error);
  }
  
  return getUserFromLocalStorage();
}

// ============================================
// 1. FONCTIONS POUR LE STOCKAGE LOCAL (corrigé)
// ============================================

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export async function createDemande(
  type_demande: 'releve' | 'attestation' | 'certificat',
  sous_type: string | null,
  details: Record<string, any>
) {
  const user = await getSafeCurrentUser();
  if (!user) throw new Error('Non authentifié');

  const demandes = storageService.getDemandes();
  const newDemande: Demande = {
    id: generateId(),
    user_id: user.id,
    type_demande,
    sous_type,
    details,
    statut: 'en_attente',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  demandes.push(newDemande);
  storageService.saveDemandes(demandes);

  return newDemande;
}

export async function getMyDemandesLocal() {
  const user = await getSafeCurrentUser();
  if (!user) {
    console.warn('getMyDemandesLocal: Aucun utilisateur trouvé, retour tableau vide');
    return [];
  }

  const demandes = storageService.getDemandes();
  return demandes
    .filter(d => d.user_id === user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getAllDemandesLocal() {
  const demandes = storageService.getDemandes();
  const profiles = storageService.getProfiles();

  return demandes
    .map(d => ({
      ...d,
      profiles: profiles.find(p => p.id === d.user_id) || { nom_complet: '', numero_inscription: '' }
    }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function updateDemandeStatutLocal(demandeId: string, statut: 'en_attente' | 'en_cours' | 'terminee') {
  const demandes = storageService.getDemandes();
  const index = demandes.findIndex(d => d.id === demandeId);

  if (index === -1) throw new Error('Demande non trouvée');

  demandes[index].statut = statut;
  demandes[index].updated_at = new Date().toISOString();

  storageService.saveDemandes(demandes);

  return demandes[index];
}

// ============================================
// 2. FONCTIONS POUR L'API BACKEND (corrigé avec les bons endpoints)
// ============================================

/**
 * Récupère le token d'authentification
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  return localStorage.getItem('access_token') || 
         localStorage.getItem('token') || 
         null;
}

/**
 * SUPPRIMÉ - getAllDemandesAPI
 * Cette fonction n'est plus nécessaire car nous utilisons les endpoints spécifiques
 * pour chaque type de demande (relevés, attestations, certificats)
 */

/**
 * Récupère les demandes de l'étudiant connecté depuis l'API
 * CORRECTION : Cette fonction ne doit PAS essayer d'accéder à un endpoint centralisé
 * Elle doit retourner un tableau vide et laisser mesDemandesController.ts
 * utiliser les endpoints spécifiques (relevenote, attestation, certificat)
 */
export async function getMyDemandesAPI(): Promise<any[]> {
  console.log('⚠️ getMyDemandesAPI appelée - Retourne tableau vide');
  console.log('Les demandes sont chargées via les endpoints spécifiques dans mesDemandesController.ts');
  return [];
}

/**
 * Change le statut d'une demande via l'API
 */
export async function updateDemandeStatutAPI(
  demandeId: number, 
  typeDemande: string, 
  nouveauStatut: string, 
  motif?: string
): Promise<any> {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('Token d\'authentification manquant');
  }

  try {
    const response = await fetch(`${API_URL}/api/scolarite/changer-statut/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        type_demande: typeDemande,
        id: demandeId,
        nouveau_statut: nouveauStatut,
        motif: motif || ''
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.erreur || 'Échec de la mise à jour');
    }

    return result;
  } catch (error) {
    console.error('Erreur lors de la mise à jour via API:', error);
    throw error;
  }
}

/**
 * Récupère les statistiques depuis l'API
 */
export async function getStatistiquesAPI(): Promise<any> {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('Token d\'authentification manquant');
  }

  try {
    const response = await fetch(`${API_URL}/api/scolarite/statistiques/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur serveur: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success) {
      return data.statistiques || data;
    } else {
      throw new Error(data.erreur || 'Format de réponse invalide');
    }
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    
    // Fallback sur des statistiques locales
    const demandes = storageService.getDemandes();
    return {
      total_demandes: demandes.length,
      en_attente: demandes.filter(d => d.statut === 'en_attente').length,
      en_cours: demandes.filter(d => d.statut === 'en_cours').length,
      terminee: demandes.filter(d => d.statut === 'terminee').length,
      par_type: {
        releves: demandes.filter(d => d.type_demande === 'releve').length,
        attestations: demandes.filter(d => d.type_demande === 'attestation').length,
        certificats: demandes.filter(d => d.type_demande === 'certificat').length
      }
    };
  }
}

// ============================================
// 3. FONCTIONS D'ASSISTANCE (principales)
// ============================================

/**
 * SUPPRIMÉ - getAllDemandes
 * Utilisez les endpoints spécifiques dans mesDemandesController.ts
 */

/**
 * Fonction pour les demandes de l'étudiant
 * IMPORTANT : Cette fonction retourne maintenant le stockage local directement
 * Les demandes API sont chargées dans mesDemandesController.ts via les endpoints spécifiques
 */
export async function getMyDemandes(useAPI: boolean = true) {
  console.log('📦 getMyDemandes - Retourne stockage local uniquement');
  return getMyDemandesLocal();
}

/**
 * Fonction unifiée pour mettre à jour le statut
 */
export async function updateDemandeStatut(
  demandeId: string | number,
  nouveauStatut: string,
  typeDemande?: string,
  motif?: string,
  useAPI: boolean = true
): Promise<any> {
  if (useAPI && typeDemande) {
    const id = typeof demandeId === 'string' ? parseInt(demandeId) : demandeId;
    return await updateDemandeStatutAPI(id, typeDemande, nouveauStatut, motif);
  } else {
    return await updateDemandeStatutLocal(demandeId as string, nouveauStatut as any);
  }
}

/**
 * Fonction unifiée pour les statistiques
 */
export async function getStatistiques(useAPI: boolean = true) {
  if (useAPI) {
    try {
      return await getStatistiquesAPI();
    } catch (error) {
      console.warn('API inaccessible, utilisation des statistiques locales');
      return getStatistiquesAPI(); // Le fallback est déjà dans la fonction
    }
  } else {
    const demandes = storageService.getDemandes();
    return {
      total_demandes: demandes.length,
      en_attente: demandes.filter(d => d.statut === 'en_attente').length,
      en_cours: demandes.filter(d => d.statut === 'en_cours').length,
      terminee: demandes.filter(d => d.statut === 'terminee').length,
      par_type: {
        releves: demandes.filter(d => d.type_demande === 'releve').length,
        attestations: demandes.filter(d => d.type_demande === 'attestation').length,
        certificats: demandes.filter(d => d.type_demande === 'certificat').length
      }
    };
  }
}

// ============================================
// 4. FONCTIONS UTILITAIRES
// ============================================

/**
 * Recherche une demande par numéro
 */
export async function searchDemandeByNumero(numero: string) {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('Token d\'authentification manquant');
  }

  try {
    const response = await fetch(`${API_URL}/api/scolarite/rechercher-demande/?numero=${encodeURIComponent(numero)}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
    throw error;
  }
}

/**
 * Formatte une date pour l'affichage
 */
export function formatDemandeDate(dateString: string): string {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return dateString;
    }
    
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Erreur de formatage de date:', error);
    return dateString;
  }
}

/**
 * Vérifie si l'utilisateur a le rôle scolarité
 */
export function hasScolariteRole(): boolean {
  const userData = localStorage.getItem('user');
  if (!userData) return false;
  
  try {
    const user = JSON.parse(userData);
    return user.role === 'scolarite';
  } catch (error) {
    console.error('Erreur lors de la vérification du rôle:', error);
    return false;
  }
}

/**
 * Nettoyage et validation des données de demande
 */
export function validateDemandeData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!data.type_demande) {
    errors.push('Le type de demande est requis');
  }
  
  if (data.type_demande === 'releve') {
    if (!data.details?.niveaux || !data.details.niveaux.trim()) {
      errors.push('Les niveaux sont requis pour un relevé');
    }
  }
  
  if (data.type_demande === 'certificat') {
    if (!data.details?.nom_pere || !data.details.nom_pere.trim()) {
      errors.push('Le nom du père est requis');
    }
    if (!data.details?.nom_mere || !data.details.nom_mere.trim()) {
      errors.push('Le nom de la mère est requis');
    }
  }
  
  if (data.type_demande === 'attestation') {
    if (!data.details?.type_attestation) {
      errors.push('Le type d\'attestation est requis');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}