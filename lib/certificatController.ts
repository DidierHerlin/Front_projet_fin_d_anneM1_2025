import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

// Configuration axios
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export type Certificat = any;

// Intercepteur pour ajouter le token
axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Gestion des erreurs
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré, rediriger vers login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// API Certificat
export const certificatAPI = {
  // Créer une demande
  create: async (data: Record<string, any>) => {
    try {
      console.log('📤 Création certificat:', data);
      
      const response = await axiosInstance.post('/certificat/creer/', data);
      
      console.log('✅ Certificat créé:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur création certificat:', error);
      
      // Extraire le message d'erreur
      const errorData = (error as any ).response?.data;
      let errorMessage = 'Erreur lors de la création du certificat';
      
      if (errorData) {
        if (errorData.erreur) {
          errorMessage = errorData.erreur;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'object') {
          // Extraire la première erreur de validation
          const firstError = Object.values(errorData)[0];
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0];
          }
        }
      }
      
      throw new Error(errorMessage);
    }
  },

  // Récupérer mes certificats
  getMyCertificats: async () => {
    try {
      console.log('📥 Chargement de mes certificats...');
      
      const response = await axiosInstance.get('/certificat/mes-demandes/');
      
      console.log('✅ Mes certificats chargés:', response.data);
      
      // Normaliser la réponse
      if (response.data.certificats && Array.isArray(response.data.certificats)) {
        return {
          success: true,
          certificats: response.data.certificats,
          total: response.data.total || response.data.certificats.length,
          statistiques: response.data.statistiques
        };
      }
      
      return {
        success: true,
        certificats: [],
        total: 0
      };
    } catch (error) {
      console.error('❌ Erreur chargement certificats:', error);
      
      if ((error as any ).response?.status === 403) {
        throw new Error('Accès non autorisé');
      }
      
      throw new Error('Erreur lors du chargement des certificats');
    }
  },

  // Liste tous les certificats (scolarité)
  getAllCertificats: async () => {
    try {
      console.log('📥 Chargement de tous les certificats...');
      
      const response = await axiosInstance.get('/certificat/liste/');
      
      console.log('✅ Tous certificats chargés:', response.data);
      
      if (Array.isArray(response.data)) {
        return response.data;
      }
      
      if (response.data.certificats && Array.isArray(response.data.certificats)) {
        return response.data.certificats;
      }
      
      return [];
    } catch (error) {
      console.error('❌ Erreur chargement liste certificats:', error);
      throw error;
    }
  },

  // Changer le statut
  updateStatut: async (id: string | number, statut: string, motif?: string) => {
    try {
      console.log(`📤 Mise à jour statut certificat #${id}:`, statut);
      
      const payload:any = { statut };
      if (motif) {
        payload.motif = motif;
      }
      
      const response = await axiosInstance.post(`/certificat/${id}/statut/`, payload);
      
      console.log('✅ Statut mis à jour:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur mise à jour statut:', error);
      throw error;
    }
  },

  // Valider les données
  validateCertificatData: (data:any) => {
    const errors = [];
    
    if (!data.nom_pere?.trim()) {
      errors.push('Le nom du père est obligatoire');
    }
    
    if (!data.nom_mere?.trim()) {
      errors.push('Le nom de la mère est obligatoire');
    }
    
    if (!data.quantite || data.quantite < 1 || data.quantite > 10) {
      errors.push('La quantité doit être entre 1 et 10');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  },

  // Récupérer les détails d'un certificat spécifique
  getCertificatDetails: async (id:string) => {
    try {
      console.log(`📥 Chargement des détails du certificat #${id}...`);
      
      // D'abord, récupérer tous les certificats
      const response = await axiosInstance.get('/certificat/mes-demandes/');
      
      if (response.data.certificats && Array.isArray(response.data.certificats)) {
        // Trouver le certificat spécifique
        const certificat = response.data.certificats.find((c: any) => c.id === id);
        if (certificat) {
          console.log('✅ Détails du certificat trouvés:', certificat);
          return {
            success: true,
            certificat: certificat
          };
        }
      }
      
      throw new Error('Certificat non trouvé');
    } catch (error) {
      console.error('❌ Erreur chargement détails certificat:', error);
      throw error;
    }
  }
};

// Fonctions utilitaires
export const formatCertificatDate = (dateString: string) => {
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

export const formatSimpleDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  } catch {
    return dateString;
  }
};

export const getStatutCertificatLabel = (statut:any) => {
  const labels = {
    en_attente: 'En attente',
    en_cours: 'En cours de traitement',
    pret: 'Prêt à retirer',
    retire: 'Retiré',
    rejete: 'Rejeté'
  };
  return (labels as any)[statut] || statut;
};

export const getStatutCertificatBadge = (statut:any) => {
  const config = {
    en_attente: {
      classe: 'bg-yellow-100 text-yellow-800 border border-yellow-200 px-3 py-1 rounded-full text-sm font-medium',
      label: 'En attente'
    },
    en_cours: {
      classe: 'bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-sm font-medium',
      label: 'En cours'
    },
    pret: {
      classe: 'bg-green-100 text-green-800 border border-green-200 px-3 py-1 rounded-full text-sm font-medium',
      label: 'Prêt à retirer'
    },
    retire: {
      classe: 'bg-gray-100 text-gray-800 border border-gray-200 px-3 py-1 rounded-full text-sm font-medium',
      label: 'Retiré'
    },
    rejete: {
      classe: 'bg-red-100 text-red-800 border border-red-200 px-3 py-1 rounded-full text-sm font-medium',
      label: 'Rejeté'
    }
  };
  
  return (config as any)[statut] || {
    classe: 'bg-gray-100 text-gray-800 border border-gray-200 px-3 py-1 rounded-full text-sm font-medium',
    label: statut
  };
};

export default certificatAPI;