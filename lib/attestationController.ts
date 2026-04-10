// lib/attestationController.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError ,InternalAxiosRequestConfig} from 'axios';


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Types pour les attestations
export interface AttestationData {
  type_attestation: string;
  annee_scolaire?: string;
  quantite: number;
}

export interface Attestation {
  id: string;
  id_attestation: string;
  type_attestation: string;
  type_display: string;
  annee_scolaire?: string;
  quantite: number;
  prix: number;
  total_paye: number;
  statut: string;
  statut_display: string;
  date_demande: string;
  date_traitement?: string;
  etudiant_nom: string;
  immatricule: string;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  erreur?: string;
  data?: T;
  status?: number;
  total?: number;
  attestations?: T[];
}

export interface ErrorResponse {
  erreur: string;
  status?: number;
  message?: string;
}

// Instance axios avec interceptor pour le token
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor pour ajouter le token automatiquement
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn('Token manquant dans localStorage');
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Interceptor pour gérer les erreurs de token
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      console.error('Erreur 401 - Token invalide ou expiré');
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_email');
        localStorage.removeItem('user_profile');
        localStorage.removeItem('user_role');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Fonctions CRUD pour les attestations
export const attestationAPI = {
  // CREATE - Créer une demande d'attestation
  async create(data: AttestationData): Promise<ApiResponse> {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      
      if (!token) {
        throw { 
          erreur: 'Token manquant', 
          status: 401,
          message: 'Veuillez vous reconnecter'
        } as ErrorResponse;
      }

      const response = await api.post<ApiResponse>('/attestation/creer/', data);
      return response.data;
    } catch (error: any) {
      console.error('Erreur création attestation:', error);
      throw {
        erreur: error.response?.data?.erreur || error.erreur || 'Erreur lors de la création',
        status: error.response?.status || error.status,
        message: error.response?.data?.message || error.message,
        details: error.response?.data?.details || error.details
      } as ErrorResponse;
    }
  },

  // READ - Récupérer mes attestations (étudiant)
  async getMyAttestations(): Promise<ApiResponse<Attestation[]>> {
    try {
      const response = await api.get<ApiResponse<Attestation[]>>('/attestation/mes-attestations/');
      return response.data;
    } catch (error: any) {
      console.error('Erreur récupération attestations:', error);
      throw error.response?.data || { erreur: 'Erreur lors de la récupération' } as ErrorResponse;
    }
  },

  // READ - Récupérer toutes les attestations (scolarité)
  async getAllAttestations(): Promise<ApiResponse<Attestation[]>> {
    try {
      const response = await api.get<ApiResponse<Attestation[]>>('/attestation/liste/');
      return response.data;
    } catch (error: any) {
      console.error('Erreur récupération liste:', error);
      throw error.response?.data || { erreur: 'Erreur lors de la récupération' } as ErrorResponse;
    }
  },

  // UPDATE - Mettre à jour le statut (scolarité)
  async updateStatus(id: string | number, statut: string): Promise<ApiResponse> {
    try {
      const response = await api.post<ApiResponse>(`/attestation/${id}/statut/`, { statut });
      return response.data;
    } catch (error: any) {
      console.error('Erreur mise à jour statut:', error);
      throw error.response?.data || { erreur: 'Erreur lors de la mise à jour' } as ErrorResponse;
    }
  },

  // DELETE - Supprimer une attestation (si autorisé)
  async delete(id: string | number): Promise<ApiResponse> {
    try {
      const response = await api.delete<ApiResponse>(`/attestation/${id}/`);
      return response.data;
    } catch (error: any) {
      console.error('Erreur suppression:', error);
      throw error.response?.data || { erreur: 'Erreur lors de la suppression' } as ErrorResponse;
    }
  },

  // GET - Récupérer une attestation par ID
  async getById(id: string | number): Promise<ApiResponse<Attestation>> {
    try {
      const response = await api.get<ApiResponse<Attestation>>(`/attestation/${id}/`);
      return response.data;
    } catch (error: any) {
      console.error('Erreur récupération attestation:', error);
      throw error.response?.data || { erreur: 'Erreur lors de la récupération' } as ErrorResponse;
    }
  }
};