// utils/adminHelpers.ts

import type { StatutDemande, TypeDemande } from '@/app/types/admin.types';

export const getToken = () => {
  const accessToken = localStorage.getItem('access_token');
  if (accessToken) {
    return `Bearer ${accessToken}`;
  }
  
  const token = localStorage.getItem('token');
  if (token) {
    return `Token ${token}`;
  }
  
  return null;
};

export const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStatutBadgeStyles = (statut: StatutDemande): { className: string; label: string } => {
  const styles: Record<StatutDemande, { className: string; label: string }> = {
    'en_attente': { 
      className: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
      label: 'En attente' 
    },
    'en_cours': { 
      className: 'bg-blue-100 text-blue-800 border-blue-200', 
      label: 'En cours' 
    },
    'pret': { 
      className: 'bg-green-100 text-green-800 border-green-200', 
      label: 'Prêt à retirer' 
    },
    'retire': { 
      className: 'bg-purple-100 text-purple-800 border-purple-200', 
      label: 'Retiré' 
    },
    'rejete': { 
      className: 'bg-red-100 text-red-800 border-red-200', 
      label: 'Rejeté' 
    }
  };
  
  return styles[statut] || { className: '', label: statut };
};

export const getTypeBadgeStyles = (type: TypeDemande): { className: string; label: string } => {
  const styles: Record<TypeDemande, { className: string; label: string }> = {
    'releve': { 
      className: 'bg-indigo-100 text-indigo-800 border-indigo-200', 
      label: '📄 Relevé' 
    },
    'certificat': { 
      className: 'bg-cyan-100 text-cyan-800 border-cyan-200', 
      label: '📋 Certificat' 
    },
    'attestation': { 
      className: 'bg-pink-100 text-pink-800 border-pink-200', 
      label: '📜 Attestation' 
    }
  };
  
  return styles[type] || { className: '', label: type };
};