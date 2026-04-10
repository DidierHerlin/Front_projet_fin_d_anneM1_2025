// components/admin/DemandeTable.tsx

import React, { useState, useMemo } from 'react';
import type { DemandeUnifiee, DetailsAttestation, DetailsCertificat } from '@/app/types/admin.types';
import { formatDate, getStatutBadgeStyles, getTypeBadgeStyles } from '@/utils/adminHelpers';

type DemandeTableProps = {
  demandes: DemandeUnifiee[];
  onChangeStatus: (demande: DemandeUnifiee) => void;
  hideCompletedByDefault?: boolean;
  currentStatusFilter?: 'all' | string;
};

type SortField = 'numero' | 'nom' | 'type' | 'statut' | 'date';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

// Fonction format date 2021-2022
const formatAnneeUniversitaire = (annee: string | number | any[] | undefined | null): string => {
  if (!annee || (typeof annee === 'string' && annee.trim() === '') || 
      (typeof annee === 'string' && annee.trim().toLowerCase() === 'null')) {
    return 'Non spécifiée';
  }
  try {
    // Si c'est un tableau, formater chaque année
    if (Array.isArray(annee)) {
      if (annee.length === 0) {
        return 'Non spécifiée';
      }
      const anneesFormatees = annee
        .filter(a => a && !isNaN(Number(a))) 
        .map(a => {
          const anneeNum = Number(a);
          if (anneeNum < 1980 || anneeNum > 2100) {
            return null;
          }
          const anneeDebut = anneeNum - 1;
          return `${anneeDebut}-${anneeNum}`;
        })
        .filter(a => a !== null);
      
      // Si aucune année valide
      if (anneesFormatees.length === 0) {
        return 'Non spécifiée';
      }
      // Retourner avec des sauts de ligne
      return anneesFormatees.join('\n');
    }
    const anneeStr = String(annee).trim();
    if (anneeStr.toLowerCase() === 'n/a' || anneeStr === 'N/A') {
      return 'Non spécifiée';
    }
    const anneeNum = typeof annee === 'string' ? parseInt(annee, 10) : Number(annee);
    if (isNaN(anneeNum) || anneeNum < 1980 || anneeNum > 2100) {
      return 'Non spécifiée';
    }
    const anneeDebut = anneeNum - 1;
    return `${anneeDebut}-${anneeNum}`;
  } catch (error) {
    console.error('Erreur lors du formatage de l\'année universitaire:', error);
    return 'Non spécifiée';
  }
};

// Fonction utilitaire pour formater la date simple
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

// Fonction pour formater les niveaux avec quantités
const formatNiveauxQuantite = (niveaux?: string): string => {
  if (!niveaux || niveaux.trim() === '' || niveaux.toLowerCase() === 'n/a') {
    return 'N/A';
  }
  
  try {
    // Format attendu: "1×L1 | 2×L2 | 1×L3 | 1×M1"
    // ou "L1 * 2, L2 * 1, M1 * 2"
    let niveauxArray: string[] = [];
    
    if (niveaux.includes('|')) {
      // Format avec pipes: "1×L1 | 2×L2"
      niveauxArray = niveaux.split('|').map(n => n.trim()).filter(n => n !== '');
    } else if (niveaux.includes(',')) {
      // Format avec virgules: "L1 * 2, L2 * 1"
      niveauxArray = niveaux.split(',').map(n => n.trim()).filter(n => n !== '');
    } else {
      // Si pas de séparateur, retourner tel quel
      return niveaux;
    }
    
    if (niveauxArray.length === 0) {
      return 'N/A';
    }
    
    // Retourner avec des sauts de ligne
    return niveauxArray.join('\n');
  } catch (error) {
    console.error('Erreur lors du formatage des niveaux:', error);
    return niveaux;
  }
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

const formatNumber = (num: number): string => {
  return num.toLocaleString('fr-FR');
};

export const DemandeTable: React.FC<DemandeTableProps> = ({ 
  demandes, 
  onChangeStatus,
  hideCompletedByDefault = true,
  currentStatusFilter = 'all'
}) => {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [showCompleted, setShowCompleted] = useState(!hideCompletedByDefault);

  const getUniqueKey = (demande: DemandeUnifiee): string => {
    return `${demande.type_demande}-${demande.id}`;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const toggleRowExpansion = (uniqueKey: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(uniqueKey)) {
      newExpanded.delete(uniqueKey);
    } else {
      newExpanded.add(uniqueKey);
    }
    setExpandedRows(newExpanded);
  };

  const processedDemandes = useMemo(() => {
    let filtered = demandes;
    
    if (currentStatusFilter !== 'all') {
      filtered = demandes.filter(d => d.statut === currentStatusFilter);
    } else if (!showCompleted) {
      filtered = demandes.filter(d => d.statut !== 'pret' && d.statut !== 'retire');
    }

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'numero':
          comparison = a.numero.localeCompare(b.numero);
          break;
        case 'nom':
          comparison = a.etudiant.nom_complet.localeCompare(b.etudiant.nom_complet);
          break;
        case 'type':
          comparison = a.type_demande.localeCompare(b.type_demande);
          break;
        case 'statut':
          comparison = a.statut.localeCompare(b.statut);
          break;
        case 'date':
          comparison = new Date(a.date_demande).getTime() - new Date(b.date_demande).getTime();
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [demandes, sortField, sortDirection, showCompleted, currentStatusFilter]);

  const totalPages = Math.ceil(processedDemandes.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedDemandes = processedDemandes.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setExpandedRows(new Set());
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <span className="text-gray-400 ml-1">↕</span>;
    }
    return <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>;
  };

  const renderDetailsCell = (demande: DemandeUnifiee) => {
    const totalCertificat = demande.type_demande === 'certificat' 
      ? calculateTotalCertificat((demande.details as DetailsCertificat).quantite)
      : 0;
    
    const totalReleve = demande.type_demande === 'releve'
      ? calculateTotalReleve((demande.details as any).total_exemplaires)
      : 0;

    return (
      <td colSpan={7} className="px-4 py-3 bg-gray-50">
        <div className="space-y-4">
          {/* Informations de contact */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-medium text-gray-500">Email</p>
              <p className="text-sm text-gray-900">{demande.etudiant.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Contact</p>
              <p className="text-sm text-gray-900">{demande.etudiant.contact || 'Non renseigné'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Immatriculation</p>
              <p className="text-sm text-gray-900">{demande.etudiant.immatricule}</p>
            </div>
          </div>

          {/* Détails du relevé */}
          {demande.type_demande === 'releve' && (
            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Détails du relevé</p>
              <div className="grid grid-cols-4 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Année universitaire</p>
                  <div className="text-sm font-medium whitespace-pre-line">
                    {formatAnneeUniversitaire((demande.details as any).annee_universitaire)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Niveaux et Quantité</p>
                  <div className="text-sm font-medium whitespace-pre-line">
                    {formatNiveauxQuantite((demande.details as any).niveaux)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Exemplaires</p>
                  <p className="text-sm font-medium">{(demande.details as any).total_exemplaires || 1}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Prix par exemplaire</p>
                  <p className="text-sm font-medium">
                    {formatNumber(2000)} Ar
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <p className="text-xs text-gray-500">Total payé</p>
                <p className="text-sm font-medium text-green-600">
                  {formatNumber(totalReleve)} Ar
                </p>
              </div>
            </div>
          )}

          {demande.type_demande === 'certificat' && (
            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Détails du certificat</p>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Nom du père</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsCertificat).nom_pere || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Nom de la mère</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsCertificat).nom_mere || 'N/A'}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Date de naissance</p>
                  <p className="text-sm font-medium">
                    {formatSimpleDate((demande.details as DetailsCertificat).date_naissance)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Lieu de naissance</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsCertificat).lieu_naissance || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Quantité</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsCertificat).quantite || 1}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Prix unitaire</p>
                  <p className="text-sm font-medium">
                    {formatNumber(2000)} Ar
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <p className="text-xs text-gray-500">Total payé</p>
                <p className="text-sm font-medium text-green-600">
                  {formatNumber(totalCertificat)} Ar
                </p>
              </div>
            </div>
          )}

          {/* Détails de l'attestation */}
          {demande.type_demande === 'attestation' && (
            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Détails de l'attestation</p>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Type</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsAttestation).type_display || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Année scolaire</p>
                  <div className="text-sm font-medium whitespace-pre-line">
                    {formatAnneeUniversitaire((demande.details as DetailsAttestation).annee_scolaire)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Quantité</p>
                  <p className="text-sm font-medium">{(demande.details as DetailsAttestation).quantite || 1}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Prix unitaire</p>
                  <p className="text-sm font-medium">
                    {(demande.details as DetailsAttestation).prix !== undefined
                      ? `${formatNumber((demande.details as DetailsAttestation).prix !)} Ar` 
                      : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="mt-2">
                <p className="text-xs text-gray-500">Total payé</p>
                <p className="text-sm font-medium text-green-600">
                  {(demande.details as DetailsAttestation).total_paye !== undefined
                    ? `${formatNumber((demande.details as DetailsAttestation).total_paye!)} Ar` 
                    : 'N/A'}
                </p>
              </div>
            </div>
          )}

          {demande.date_traitement && (
            <div className="border-t pt-3">
              <div className="flex gap-6">
                <div>
                  <p className="text-xs text-gray-500">Date de traitement</p>
                  <p className="text-sm font-medium">{formatDate(demande.date_traitement)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </td>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    pages.push(
      <button
        key="prev"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
          currentPage === 1
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
        }`}
      >
        ← Précédent
      </button>
    );

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
        >
          1
        </button>
      );
      if (startPage > 2) {
        pages.push(
          <span key="dots1" className="px-2 text-gray-500">
            ...
          </span>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
            currentPage === i
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          {i}
        </button>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="dots2" className="px-2 text-gray-500">
            ...
          </span>
        );
      }
      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className="px-3 py-2 rounded-lg text-sm font-medium bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
        >
          {totalPages}
        </button>
      );
    }

    pages.push(
      <button
        key="next"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
          currentPage === totalPages
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
        }`}
      >
        Suivant →
      </button>
    );

    return pages;
  };

  return (
    <div className="space-y-4">
      {currentStatusFilter === 'all' && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showCompleted"
                checked={showCompleted}
                onChange={(e) => {
                  setShowCompleted(e.target.checked);
                  setCurrentPage(1);
                }}
                className="w-4 h-4 text-gray-900 rounded focus:ring-2 focus:ring-gray-900"
              />
              <label htmlFor="showCompleted" className="text-sm font-medium text-gray-700 cursor-pointer">
                Afficher les demandes prêtes/retirées
              </label>
            </div>
            <span className="text-sm text-gray-500">
              ({processedDemandes.length} demande{processedDemandes.length > 1 ? 's' : ''})
            </span>
          </div>
          
          {totalPages > 1 && (
            <div className="text-sm text-gray-600">
              Page {currentPage} sur {totalPages}
            </div>
          )}
        </div>
      )}

      {currentStatusFilter !== 'all' && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">
              {processedDemandes.length} demande{processedDemandes.length > 1 ? 's' : ''} avec le statut sélectionné
            </span>
          </div>
          
          {totalPages > 1 && (
            <div className="text-sm text-gray-600">
              Page {currentPage} sur {totalPages}
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 border-b-2 border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-10"></th>
              <th 
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition"
                onClick={() => handleSort('numero')}
              >
                <div className="flex items-center">
                  N° Demande
                  <SortIcon field="numero" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition"
                onClick={() => handleSort('type')}
              >
                <div className="flex items-center">
                  Type
                  <SortIcon field="type" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition"
                onClick={() => handleSort('nom')}
              >
                <div className="flex items-center">
                  Étudiant
                  <SortIcon field="nom" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition"
                onClick={() => handleSort('statut')}
              >
                <div className="flex items-center">
                  Statut
                  <SortIcon field="statut" />
                </div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedDemandes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                  {showCompleted 
                    ? 'Aucune demande trouvée' 
                    : 'Aucune demande en cours. Cochez la case ci-dessus pour voir les demandes terminées.'}
                </td>
              </tr>
            ) : (
              paginatedDemandes.map((demande) => {
                const uniqueKey = getUniqueKey(demande);
                const isExpanded = expandedRows.has(uniqueKey);
                const statutStyles = getStatutBadgeStyles(demande.statut);
                const typeStyles = getTypeBadgeStyles(demande.type_demande);
                
                const isActionDisabled = demande.statut === 'pret' || 
                                        demande.statut === 'retire' || 
                                        demande.statut === 'rejete';

                return (
                  <React.Fragment key={uniqueKey}>
                    <tr className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleRowExpansion(uniqueKey)}
                          className="text-gray-600 hover:text-gray-900 transition"
                          aria-label={isExpanded ? "Réduire les détails" : "Voir les détails"}
                        >
                          {isExpanded ? '▼' : '▶'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {demande.numero}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border inline-block ${typeStyles.className}`}>
                          {typeStyles.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-gray-900">
                          {demande.etudiant.nom_complet}
                        </div>
                        <div className="text-xs text-gray-500">
                          {demande.etudiant.immatricule}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border inline-block ${statutStyles.className}`}>
                          {statutStyles.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {demande.statut === 'pret' ? (
                          <div className="flex items-center justify-center text-green-600">
                            <span className="mr-1">✅</span>
                            <span className="text-xs font-medium">Validé</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => onChangeStatus(demande)}
                            disabled={isActionDisabled}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                              isActionDisabled
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-900 text-white hover:bg-gray-800'
                            }`}
                          >
                            📝 Modifier
                          </button>
                        )}
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${uniqueKey}-details`} className="border-t border-gray-100">
                        {renderDetailsCell(demande)}
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600">
            Affichage de {startIndex + 1} à {Math.min(endIndex, processedDemandes.length)} sur {processedDemandes.length} demandes
          </div>
          <div className="flex gap-2">
            {renderPagination()}
          </div>
        </div>
      )}
    </div>
  );
};