
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

// URL de votre API Django
const API_BASE_URL = 'http://localhost:8000/api';

export type User = {
  id?: string;
  email: string;
  role?: string;
  nom?: string;
  prenoms?: string;
  immatricule?: string;
  contact?: string;
  fonction?: string;
};

export type Profile = {
  id: string;
  email: string;
  nom?: string;
  prenoms?: string;
  nom_complet?: string;
  numero_inscription?: string;
  role: string;
  immatricule?: string;
  contact?: string;
  fonction?: string;
  profile_etudiant?: {
    immatricule?: string;
    contact?: string;
  };
  profile_scolarite?: {
    fonction?: string;
  };
  user?: {
    id?: string;
    email?: string;
    nom?: string;
    prenoms?: string;
    role?: string;
  };
};

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  logout: () => void;
  isAdmin: boolean;
  isEtudiant: boolean;
  fetchUserProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = profile?.role === 'scolarite' || user?.role === 'scolarite';
  const isEtudiant = profile?.role === 'etudiant' || user?.role === 'etudiant';

  // Fonction pour récupérer le profil complet depuis l'API
  const fetchUserProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        console.log('❌ Aucun token pour récupérer le profil');
        return;
      }

      // Déterminer quel endpoint appeler selon le rôle
      let endpoint = `${API_BASE_URL}/etudiant/me/`;
      if (localStorage.getItem('user_role') === 'scolarite') {
        endpoint = `${API_BASE_URL}/profile/`;
      }

      console.log('🌐 Requête API vers:', endpoint);

      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important pour les cookies de session
      });

      if (response.ok) {
        const data = await response.json();
        console.log('📦 Données reçues de l\'API:', data);
        
        if (data.success) {
          // Normaliser les données selon la réponse
          let normalizedProfile: Profile;
          
          if (data.data) {
            // Format pour les étudiants
            normalizedProfile = {
              id: data.data.id || data.data.user?.id || '',
              email: data.data.email || data.data.user?.email || '',
              nom: data.data.nom || data.data.user?.nom || '',
              prenoms: data.data.prenoms || data.data.user?.prenoms || '',
              nom_complet: `${data.data.user?.nom || ''} ${data.data.user?.prenoms || ''}`.trim(),
              numero_inscription: data.data.immatricule || '',
              role: data.data.user?.role || 'etudiant',
              immatricule: data.data.immatricule || '',
              contact: data.data.contact || '',
              profile_etudiant: {
                immatricule: data.data.immatricule,
                contact: data.data.contact
              },
              user: data.data.user
            };
          } else if (data.user) {
            // Format pour la scolarité
            normalizedProfile = {
              id: data.user.id || '',
              email: data.user.email || '',
              nom: data.user.nom || '',
              prenoms: data.user.prenoms || '',
              nom_complet: `${data.user.prenoms || ''} ${data.user.nom || ''}`.trim(),
              role: data.user.role || 'scolarite',
              user: data.user
            };
          } else {
            console.error('❌ Format de réponse inconnu:', data);
            return;
          }

          updateProfile(normalizedProfile);
          console.log('✅ Profil récupéré et normalisé:', normalizedProfile);
        } else {
          console.error('❌ Réponse API non réussie:', data);
        }
      } else {
        console.error('❌ Erreur HTTP:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('❌ Détails erreur:', errorText);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la récupération du profil:', error);
    }
  }, []);

  // Initialiser l'état depuis localStorage au chargement
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log('🔄 Initialisation de l\'authentification...');
        
        const token = localStorage.getItem('access_token');
        const userEmail = localStorage.getItem('user_email');
        const userRole = localStorage.getItem('user_role');
        const savedProfile = localStorage.getItem('user_profile');
        
        // Si pas de token, pas d'authentification
        if (!token) {
          console.log('❌ Aucun token trouvé');
          setLoading(false);
          return;
        }

        console.log('✅ Token trouvé:', token.substring(0, 20) + '...');
        
        // Si on a un profil sauvegardé, l'utiliser
        if (savedProfile) {
          try {
            const parsedProfile = JSON.parse(savedProfile);
            console.log('📋 Profil sauvegardé trouvé dans localStorage');
            
            // Normaliser le format du profil
            const normalizedProfile: Profile = {
              id: parsedProfile.id || parsedProfile.user?.id || '',
              email: parsedProfile.email || parsedProfile.user?.email || userEmail || '',
              nom: parsedProfile.nom || parsedProfile.user?.nom || '',
              prenoms: parsedProfile.prenoms || parsedProfile.user?.prenoms || '',
              nom_complet: parsedProfile.nom_complet || `${parsedProfile.nom || ''} ${parsedProfile.prenoms || ''}`.trim(),
              numero_inscription: parsedProfile.numero_inscription || parsedProfile.immatricule || '',
              role: parsedProfile.role || parsedProfile.user?.role || userRole || 'etudiant',
              immatricule: parsedProfile.immatricule || parsedProfile.numero_inscription || '',
              contact: parsedProfile.contact || '',
              fonction: parsedProfile.fonction || '',
              profile_etudiant: parsedProfile.profile_etudiant,
              profile_scolarite: parsedProfile.profile_scolarite,
              user: parsedProfile.user
            };
            
            updateProfile(normalizedProfile);
            console.log('✅ Profil chargé depuis localStorage:', normalizedProfile);
            
            // Récupérer les données fraîches si possible (en arrière-plan)
            try {
              await fetchUserProfile();
            } catch (fetchError) {
              console.log('⚠️ Impossible de rafraîchir le profil, utilisation du cache');
            }
            
          } catch (e) {
            console.error('❌ Erreur parsing profile:', e);
            // Essayer de récupérer depuis l'API
            try {
              await fetchUserProfile();
            } catch (fetchError) {
              console.error('❌ Impossible de récupérer le profil depuis l\'API');
            }
          }
        } else if (userEmail) {
          // Si on a juste l'email, créer un user minimal et récupérer le profil
          setUser({ 
            email: userEmail,
            role: userRole || undefined
          });
          
          // Récupérer le profil depuis l'API
          try {
            await fetchUserProfile();
          } catch (fetchError) {
            console.error('❌ Impossible de récupérer le profil depuis l\'API');
          }
        }
        
      } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation de l\'auth:', error);
      } finally {
        setLoading(false);
        console.log('✅ Initialisation terminée');
      }
    };

    initializeAuth();
  }, [fetchUserProfile]);

  // Synchroniser localStorage avec l'état
  const updateUser = (newUser: User | null) => {
    console.log('🔄 Mise à jour user:', newUser);
    setUser(newUser);
    
    if (newUser) {
      localStorage.setItem('user_email', newUser.email);
      if (newUser.role) {
        localStorage.setItem('user_role', newUser.role);
      }
      if (newUser.id) {
        localStorage.setItem('user_id', newUser.id);
      }
    } else {
      localStorage.removeItem('user_email');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_id');
    }
  };

  const updateProfile = (newProfile: Profile | null) => {
    console.log('🔄 Mise à jour profile:', newProfile);
    setProfile(newProfile);
    
    if (newProfile) {
      // Normaliser avant sauvegarde
      const normalizedProfile = {
        ...newProfile,
        nom_complet: newProfile.nom_complet || `${newProfile.nom || ''} ${newProfile.prenoms || ''}`.trim(),
        numero_inscription: newProfile.numero_inscription || newProfile.immatricule || ''
      };
      
      localStorage.setItem('user_profile', JSON.stringify(normalizedProfile));
      localStorage.setItem('user_role', normalizedProfile.role);
      localStorage.setItem('user_email', normalizedProfile.email);
      
      // Mettre à jour aussi le user
      updateUser({
        id: normalizedProfile.id,
        email: normalizedProfile.email,
        role: normalizedProfile.role,
        nom: normalizedProfile.nom,
        prenoms: normalizedProfile.prenoms,
        immatricule: normalizedProfile.immatricule,
        contact: normalizedProfile.contact,
        fonction: normalizedProfile.fonction
      });
    } else {
      localStorage.removeItem('user_profile');
    }
  };

  const logout = () => {
    console.log('🚪 Déconnexion...');
    
    // Nettoyer localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_id');
    
    // Réinitialiser les états
    setUser(null);
    setProfile(null);
    
    // Rediriger vers la page de login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        setUser: updateUser,
        setProfile: updateProfile,
        logout,
        isAdmin,
        isEtudiant,
        fetchUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};