import React from 'react';
import type { DetailsReleve, DetailsCertificat, DetailsAttestation, TypeDemande } from '@/app/types/admin.types';

type DemandeDetailsProps = {
  type: TypeDemande;
  details: DetailsReleve | DetailsCertificat | DetailsAttestation;
};

const formatSimpleDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      const parts = dateString.split('/');
      if (parts.length === 3) {
        return dateString;
      }
      return dateString;
    }
        return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    console.error('Erreur de formatage de date:', error);
    return dateString;
  }
};

export const DemandeDetails: React.FC<DemandeDetailsProps> = ({ type, details }) => {
  if (type === 'releve') {
    const releveDetails = details as DetailsReleve;
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-gray-500">Année universitaire</p>
            <p className="text-sm font-medium">{releveDetails.annee_universitaire || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Niveaux</p>
            <p className="text-sm font-medium">{releveDetails.niveaux || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Exemplaires</p>
            <p className="text-sm font-medium">{releveDetails.total_exemplaires || 0}</p>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'certificat') {
    const certDetails = details as DetailsCertificat;
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <p className="text-xs text-gray-500">Nom du père</p>
            <p className="text-sm font-medium">{certDetails.nom_pere || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Nom de la mère</p>
            <p className="text-sm font-medium">{certDetails.nom_mere || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Date de naissance</p>
            <p className="text-sm font-medium">
              {formatSimpleDate(certDetails.date_naissance) || 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Lieu de naissance</p>
            <p className="text-sm font-medium">{certDetails.lieu_naissance || 'N/A'}</p>
          </div>
        </div>
        <div className="pt-2 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-gray-500">Quantité</p>
              <p className="text-sm font-medium">{certDetails.quantite || 1}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'attestation') {
    const attestDetails = details as DetailsAttestation;
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-gray-500">Type</p>
            <p className="text-sm font-medium">{attestDetails.type_display || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Année scolaire</p>
            <p className="text-sm font-medium">{attestDetails.annee_scolaire || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Quantité</p>
            <p className="text-sm font-medium">{attestDetails.quantite || 1}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-gray-500">Prix unitaire</p>
            <p className="text-sm font-medium">
              {attestDetails.prix 
                ? `${attestDetails.prix.toLocaleString()} Ar` 
                : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total payé</p>
            <p className="text-sm font-medium text-green-600">
              {attestDetails.total_paye 
                ? `${attestDetails.total_paye.toLocaleString()} Ar` 
                : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};