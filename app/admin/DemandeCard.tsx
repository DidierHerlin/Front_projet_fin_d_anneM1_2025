import React from 'react';
import type { DemandeUnifiee, DetailsCertificat } from '@/app/types/admin.types';
import { formatDate, getStatutBadgeStyles, getTypeBadgeStyles } from '@/utils/adminHelpers';
import { DemandeDetails } from './DemandeDetails';

type DemandeCardProps = {
  demande: DemandeUnifiee;
  onChangeStatus: (demande: DemandeUnifiee) => void;
};

// Fonction pour formater la date simple
const formatSimpleDate = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    if (dateString.includes('T')) {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } else {
      const parts = dateString.split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateString;
    }
  } catch (error) {
    console.error('Erreur de formatage de date simple:', error);
    return dateString;
  }
};

const formatNumber = (num: number): string => {
  return num.toLocaleString('fr-FR');
};

const calculateTotalCertificat = (quantite?: number): number => {
  const PRIX_CERTIFICAT = 2000; 
  const qty = quantite || 1;
  return qty * PRIX_CERTIFICAT;
};

const calculateTotalReleve = (totalExemplaires?: number): number => {
  const PRIX_EXEMPLAIRE = 2000;
  const exemplaires = totalExemplaires || 1;
  return exemplaires * PRIX_EXEMPLAIRE;
};

const getPrixUnitaire = (type: string): number => {
  switch (type) {
    case 'certificat':
    case 'releve':
      return 2000;
    default:
      return 0;
  }
};

export const DemandeCard: React.FC<DemandeCardProps> = ({ demande, onChangeStatus }) => {
  const statutStyles = getStatutBadgeStyles(demande.statut);
  const typeStyles = getTypeBadgeStyles(demande.type_demande);
  
  const isActionDisabled = demande.statut === 'pret' || 
                          demande.statut === 'retire' || 
                          demande.statut === 'rejete';

  // Calcul des totaux
  let totalPaye = 0;
  let quantite = 1;
  let prixUnitaire = getPrixUnitaire(demande.type_demande);

  if (demande.type_demande === 'certificat') {
    quantite = (demande.details as DetailsCertificat).quantite || 1;
    totalPaye = calculateTotalCertificat(quantite);
  } else if (demande.type_demande === 'releve') {
    quantite = (demande.details as any).total_exemplaires || 1;
    totalPaye = calculateTotalReleve(quantite);
  }

  return (
    <div className="p-4 md:p-6 hover:bg-gray-50 transition">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          {/* Badges et numéro */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${typeStyles.className}`}>
              {typeStyles.label}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statutStyles.className}`}>
              {statutStyles.label}
            </span>
            <span className="text-sm font-medium text-gray-700">
              N° {demande.numero}
            </span>
          </div>

          {/* Informations étudiant */}
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {demande.etudiant.nom_complet}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600">
              <div>
                <p className="font-medium">Immatriculation</p>
                <p>{demande.etudiant.immatricule}</p>
              </div>
              <div>
                <p className="font-medium">Email</p>
                <p className="truncate">{demande.etudiant.email}</p>
              </div>
              <div>
                <p className="font-medium">Contact</p>
                <p>{demande.etudiant.contact || 'Non renseigné'}</p>
              </div>
            </div>
          </div>

          {/* Informations supplémentaires pour les certificats */}
          {demande.type_demande === 'certificat' && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-md font-semibold text-gray-700 mb-3">Informations de naissance</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Date de naissance</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatSimpleDate((demande.details as DetailsCertificat).date_naissance) || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Lieu de naissance</p>
                  <p className="text-sm font-medium text-gray-900">
                    {(demande.details as DetailsCertificat).lieu_naissance || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Nom du père</p>
                  <p className="text-sm font-medium text-gray-900">
                    {(demande.details as DetailsCertificat).nom_pere || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Nom de la mère</p>
                  <p className="text-sm font-medium text-gray-900">
                    {(demande.details as DetailsCertificat).nom_mere || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Détails spécifiques */}
          <DemandeDetails type={demande.type_demande} details={demande.details} />

          {/* Informations de paiement pour les certificats et relevés */}
          {(demande.type_demande === 'certificat' || demande.type_demande === 'releve') && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="text-md font-semibold text-gray-700 mb-3">Informations de paiement</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">
                    {demande.type_demande === 'certificat' ? 'Quantité' : 'Exemplaires'}
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {quantite}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Prix unitaire</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatNumber(prixUnitaire)} Ar
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Total payé</p>
                  <p className="text-lg font-bold text-green-700">
                    {formatNumber(totalPaye)} Ar
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Dates */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">Date de demande</p>
                <p className="font-medium">{formatDate(demande.date_demande)}</p>
              </div>
              {demande.date_traitement && (
                <div>
                  <p className="text-gray-500">Date de traitement</p>
                  <p className="font-medium">{formatDate(demande.date_traitement)}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section d'action */}
        <div className="md:w-48">
          {demande.statut === 'pret' ? (
            <div className="w-full p-4 bg-green-50 rounded-lg border border-green-200 text-center">
              <div className="text-3xl mb-2">✅</div>
              <p className="text-sm font-medium text-green-700">Validé</p>
              <p className="text-xs text-green-600 mt-1">Prêt à retirer</p>
            </div>
          ) : (
            <button
              onClick={() => onChangeStatus(demande)}
              disabled={isActionDisabled}
              className={`w-full px-4 py-2.5 rounded-lg transition font-medium ${
                isActionDisabled
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              📝 Modifier le statut
            </button>
          )}
        </div>
      </div>
    </div>
  );
};